// End-to-end encryption core (Node, Electron, phone page, service worker): libsodium high-level calls only; docs/architecture.md "End-to-end encryption".
(function (root, factory) {
  const node = typeof module === "object" && module.exports;
  const api = factory(node ? require("libsodium-wrappers") : root.sodium, node ? require : null);
  if (node) module.exports = api;
  else root.GolemworksE2E = api;
})(typeof self !== "undefined" ? self : this, (sodium, nodeRequire) => {
  const VERSION = 1;
  const PAD_STEP = 1024;
  const FILE_CHUNK = 64 * 1024;
  const SAFETY_CODE_LENGTH = 12;
  const LOOK_STUCK_MS = 30000;
  // Crockford base32: no I, L, O or U, so a code read aloud or typed has no look-alikes.
  const SAFETY_ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
  const FILE_PREFIX = 1 + 4;
  let ready = false;

  class E2EError extends Error {
    constructor(code, message) {
      super(message);
      this.name = "E2EError";
      this.code = code;
    }
  }

  /** Resolves once libsodium's WASM is loaded; every other call needs it first. */
  async function init() {
    if (!sodium) throw new E2EError("no-sodium", "libsodium-wrappers is not loaded (the page loads libsodium.js and libsodium-wrappers.js before e2e.js)");
    await sodium.ready;
    ready = true;
    return api;
  }

  function need() {
    if (!ready) throw new E2EError("not-ready", "call init() and wait for it before using e2e");
  }

  function bytes(value, length, what) {
    if (!(value instanceof Uint8Array) || (length != null && value.length !== length)) throw new E2EError("bad-key", `${what} must be a Uint8Array${length != null ? ` of ${length} bytes` : ""}`);
    return value;
  }

  function text(value, what) {
    if (typeof value !== "string" || !value) throw new E2EError("malformed", `${what} must be a non-empty string`);
    return value;
  }

  function epochOf(value) {
    if (!Number.isInteger(value) || value < 0 || value > 0xffffffff) throw new E2EError("malformed", "epoch must be an integer from 0 to 2^32-1");
    return value;
  }

  const fromBase64 = (value, what) => {
    try {
      return sodium.from_base64(text(value, what));
    } catch (error) {
      if (error instanceof E2EError) throw error;
      throw new E2EError("malformed", `${what} is not base64`);
    }
  };

  /** A new 256-bit account data key (ADK). */
  function newAccountKey() {
    need();
    return sodium.crypto_aead_xchacha20poly1305_ietf_keygen();
  }

  /** A new X25519 key pair for this device: { publicKey, privateKey }. */
  function newDeviceKeyPair() {
    need();
    const { publicKey, privateKey } = sodium.crypto_box_keypair();
    return { publicKey, privateKey };
  }

  // A boxed or sealed account key carries its epoch inside (4 bytes, big-endian, then the key): a relay cannot relabel an old key as a newer epoch.
  function keyWithEpoch(accountKey, epoch) {
    bytes(accountKey, sodium.crypto_aead_xchacha20poly1305_ietf_KEYBYTES, "account key");
    const out = new Uint8Array(4 + accountKey.length);
    new DataView(out.buffer).setUint32(0, epochOf(epoch));
    out.set(accountKey, 4);
    return out;
  }

  function keyOfEpoch(inside, epoch, what) {
    if (inside.length !== 4 + sodium.crypto_aead_xchacha20poly1305_ietf_KEYBYTES) throw new E2EError("forged", `the ${what} has the wrong length`);
    const held = new DataView(inside.buffer, inside.byteOffset, 4).getUint32(0);
    if (held !== epochOf(epoch)) throw new E2EError("forged", `the ${what} is for epoch ${held}, not ${epoch}`);
    return inside.slice(4);
  }

  /** The ADK for epoch, sealed to a device's public key (crypto_box_seal): only that device's private key opens it. */
  function sealAccountKey(accountKey, devicePublicKey, { epoch } = {}) {
    need();
    return sodium.crypto_box_seal(keyWithEpoch(accountKey, epoch), bytes(devicePublicKey, sodium.crypto_box_PUBLICKEYBYTES, "device public key"));
  }

  /** Opens a sealed ADK with this device's key pair; throws forged if it was not sealed to this device, was changed, or is for another epoch. */
  function openAccountKey(sealed, deviceKeyPair, { epoch } = {}) {
    need();
    bytes(sealed, null, "sealed account key");
    const { publicKey, privateKey } = checkKeyPair(deviceKeyPair);
    let inside;
    try {
      inside = sodium.crypto_box_seal_open(sealed, publicKey, privateKey);
    } catch {
      throw new E2EError("forged", "the sealed account key does not open with this device's key");
    }
    return keyOfEpoch(inside, epoch, "sealed account key");
  }

  function checkKeyPair(pair) {
    const publicKey = bytes(pair?.publicKey, sodium.crypto_box_PUBLICKEYBYTES, "device public key");
    const privateKey = bytes(pair?.privateKey, sodium.crypto_box_SECRETKEYBYTES, "device private key");
    if (!sodium.memcmp(sodium.crypto_scalarmult_base(privateKey), publicKey)) throw new E2EError("bad-key", "the device public key does not belong to its private key");
    return { publicKey, privateKey };
  }

  /** The 12-character code both screens show when a device joins: BLAKE2b over the account id and both public keys, in either order. */
  function safetyCode(publicKeyA, publicKeyB, accountId) {
    need();
    const keys = [bytes(publicKeyA, sodium.crypto_box_PUBLICKEYBYTES, "public key"), bytes(publicKeyB, sodium.crypto_box_PUBLICKEYBYTES, "public key")];
    keys.sort((a, b) => sodium.compare(a, b));
    const id = sodium.from_string(text(accountId, "account id"));
    const label = sodium.from_string("golemworks-safety-code-v1\0");
    const length = new Uint8Array(4);
    new DataView(length.buffer).setUint32(0, id.length);
    const digest = sodium.crypto_generichash(8, concat([label, length, id, keys[0], keys[1]]));
    let bits = 0n;
    for (const byte of digest) bits = (bits << 8n) | BigInt(byte);
    let code = "";
    for (let i = 0; i < SAFETY_CODE_LENGTH; i++) code += SAFETY_ALPHABET[Number((bits >> BigInt(59 - i * 5)) & 31n)];
    return code;
  }

  function concat(parts) {
    const out = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
    let at = 0;
    for (const part of parts) {
      out.set(part, at);
      at += part.length;
    }
    return out;
  }

  /** The associated data a ciphertext is bound to: version, epoch and its place (account, workshop, kind, id). */
  function associatedData(label, epoch, context) {
    const place = [text(context?.accountId, "accountId"), text(context?.workshopId, "workshopId"), text(context?.kind, "kind"), text(context?.id, "id")];
    return sodium.from_string(JSON.stringify([label, VERSION, epoch, ...place]));
  }

  function keyFor(keyring, epoch) {
    const key = keyring instanceof Uint8Array ? keyring : typeof keyring === "function" ? keyring(epoch) : keyring instanceof Map ? keyring.get(epoch) : keyring?.[epoch];
    if (!key) throw new E2EError("unknown-epoch", `no account key for epoch ${epoch}`);
    return bytes(key, sodium.crypto_aead_xchacha20poly1305_ietf_KEYBYTES, "account key");
  }

  /** Encrypts body (any JSON value) for its place: { v, epoch, nonce, ciphertext }, with seq (the workshop's counter) inside and the plaintext padded to 1 KB steps. */
  function encryptRecord(accountKey, context, body, { epoch, seq }) {
    need();
    epochOf(epoch);
    if (!Number.isSafeInteger(seq) || seq < 1) throw new E2EError("malformed", "seq must be a positive integer");
    bytes(accountKey, sodium.crypto_aead_xchacha20poly1305_ietf_KEYBYTES, "account key");
    const plain = sodium.pad(sodium.from_string(JSON.stringify({ seq, body })), PAD_STEP);
    const nonce = sodium.randombytes_buf(sodium.crypto_aead_xchacha20poly1305_ietf_NPUBBYTES);
    const ciphertext = sodium.crypto_aead_xchacha20poly1305_ietf_encrypt(plain, associatedData("golemworks-record", epoch, context), null, nonce, accountKey);
    return { v: VERSION, epoch, nonce: sodium.to_base64(nonce), ciphertext: sodium.to_base64(ciphertext) };
  }

  /** Decrypts an envelope for its place: { body, seq, epoch }. Throws forged when changed or moved; with a guard, replayed or rolled-back when its seq is not newer. */
  function decryptRecord(keyring, context, envelope, { guard } = {}) {
    need();
    if (!envelope || typeof envelope !== "object") throw new E2EError("malformed", "the record is not an envelope");
    if (envelope.v !== VERSION) throw new E2EError("unsupported-version", `the envelope version is not ${VERSION}`);
    const epoch = epochOf(envelope.epoch);
    const nonce = fromBase64(envelope.nonce, "nonce");
    const ciphertext = fromBase64(envelope.ciphertext, "ciphertext");
    if (nonce.length !== sodium.crypto_aead_xchacha20poly1305_ietf_NPUBBYTES) throw new E2EError("malformed", "the nonce has the wrong length");
    const key = keyFor(keyring, epoch);
    let padded;
    try {
      padded = sodium.crypto_aead_xchacha20poly1305_ietf_decrypt(null, ciphertext, associatedData("golemworks-record", epoch, context), nonce, key);
    } catch {
      throw new E2EError("forged", "the record was changed, moved or made with another key");
    }
    let inside;
    try {
      inside = JSON.parse(sodium.to_string(sodium.unpad(padded, PAD_STEP)));
    } catch {
      throw new E2EError("malformed", "the record decrypted but its contents are not a padded record");
    }
    const { seq, body } = inside || {};
    if (!Number.isSafeInteger(seq) || seq < 1) throw new E2EError("malformed", "the record has no valid seq");
    if (guard) guard.check(context, seq, epoch);
    return { body, seq, epoch };
  }

  /** Refuses a seq not newer than its record's last (per: "workshop": the workshop's) and an epoch older than the workshop's newest; a re-fetch counts as replayed. */
  function createSequenceGuard({ per = "record", seen = {} } = {}) {
    if (per !== "workshop" && per !== "record") throw new E2EError("malformed", 'per must be "workshop" or "record"');
    const seqs = new Map(Object.entries(seen.seq || {}));
    const epochs = new Map(Object.entries(seen.epoch || {}));
    const workshop = (context) => JSON.stringify([context.accountId, context.workshopId]);
    const scope = (context) => (per === "workshop" ? workshop(context) : JSON.stringify([context.accountId, context.workshopId, context.kind, context.id]));
    return {
      check(context, seq, epoch = 0) {
        const key = scope(context);
        const before = seqs.get(key);
        const newestEpoch = epochs.get(workshop(context));
        if (newestEpoch > epoch) throw new E2EError("rolled-back", `epoch ${epoch} is older than ${newestEpoch}`);
        if (before === seq) throw new E2EError("replayed", `seq ${seq} was already accepted`);
        if (before > seq) throw new E2EError("rolled-back", `seq ${seq} is older than ${before}`);
        seqs.set(key, seq);
        if (!(newestEpoch >= epoch)) epochs.set(workshop(context), epoch);
      },
      toJSON: () => ({ seq: Object.fromEntries(seqs), epoch: Object.fromEntries(epochs) }),
    };
  }

  /** A hash of a device's public key, sent before the key itself so a relay cannot pick its keys after seeing the other side's (commit, then reveal). */
  function keyCommitment(publicKey, accountId) {
    need();
    const key = bytes(publicKey, sodium.crypto_box_PUBLICKEYBYTES, "public key");
    return sodium.to_base64(sodium.crypto_generichash(32, concat([sodium.from_string(`golemworks-key-commitment-v1\0${text(accountId, "account id")}\0`), key])));
  }

  /** True when publicKey is the one keyCommitment promised. */
  function checkKeyCommitment(commitment, publicKey, accountId) {
    const expected = sodium.from_base64(keyCommitment(publicKey, accountId));
    const given = fromBase64(commitment, "commitment");
    return given.length === expected.length && sodium.memcmp(given, expected);
  }

  /** The ADK for a new device from a sender whose key the safety code verified (crypto_box): unlike a sealed box, the receiver knows who sent it. */
  function boxAccountKey(accountKey, recipientPublicKey, senderKeyPair, { epoch } = {}) {
    need();
    const inside = keyWithEpoch(accountKey, epoch);
    const recipient = bytes(recipientPublicKey, sodium.crypto_box_PUBLICKEYBYTES, "recipient public key");
    const { privateKey } = checkKeyPair(senderKeyPair);
    const nonce = sodium.randombytes_buf(sodium.crypto_box_NONCEBYTES);
    return concat([nonce, sodium.crypto_box_easy(inside, nonce, recipient, privateKey)]);
  }

  /** Opens boxAccountKey's output; throws forged unless it came from senderPublicKey to this device unchanged, for epoch. */
  function openBoxedAccountKey(boxed, senderPublicKey, deviceKeyPair, { epoch } = {}) {
    need();
    bytes(boxed, null, "boxed account key");
    const sender = bytes(senderPublicKey, sodium.crypto_box_PUBLICKEYBYTES, "sender public key");
    const { privateKey } = checkKeyPair(deviceKeyPair);
    const size = sodium.crypto_box_NONCEBYTES;
    let inside;
    try {
      inside = sodium.crypto_box_open_easy(boxed.subarray(size), boxed.subarray(0, size), sender, privateKey);
    } catch {
      throw new E2EError("forged", "the account key did not come from that sender or was changed");
    }
    return keyOfEpoch(inside, epoch, "boxed account key");
  }

  // Rotation (slice E6): the proof names the sender of the next epoch's key, under a key the recipient already holds.
  const rotationPlace = (accountId, epoch) => ({ accountId: text(accountId, "account id"), workshopId: "*", kind: "rotation", id: String(epochOf(epoch)) });

  /** The proof for a rotation to epoch, from the sender's public key, under an account key the recipient holds (heldKey for heldEpoch). */
  function rotationProof(heldKey, { accountId, heldEpoch, epoch, from }) {
    if (!(epochOf(epoch) > epochOf(heldEpoch))) throw new E2EError("malformed", "a rotation goes to a newer epoch");
    return encryptRecord(heldKey, rotationPlace(accountId, epoch), { from: sodium.to_base64(bytes(from, sodium.crypto_box_PUBLICKEYBYTES, "sender public key")) }, { epoch: heldEpoch, seq: epoch });
  }

  /** Checks a rotation proof against this device's keyring: the sender's public key, when the proof is under this device's newest epoch for a newer one. */
  function checkRotationProof(keyring, proof, { accountId, epoch }) {
    const held = Object.keys(keyring || {}).map(Number);
    const newest = held.length ? Math.max(...held) : null;
    if (newest === null) throw new E2EError("unknown-epoch", "this device holds no account key to check a rotation with");
    if (!(epochOf(epoch) > newest)) throw new E2EError("rolled-back", `epoch ${epoch} is not newer than ${newest}`);
    if (proof?.epoch !== newest) throw new E2EError("forged", `the rotation proof is not under this device's newest epoch (${newest})`);
    const { body, seq } = decryptRecord(keyring, rotationPlace(accountId, epoch), proof);
    if (seq !== epoch) throw new E2EError("forged", "the rotation proof is for another epoch");
    return fromBase64(body?.from, "sender public key");
  }

  const holderPlace = (accountId, publicKey) => {
    const id = sodium.to_base64(bytes(publicKey, sodium.crypto_box_PUBLICKEYBYTES, "device public key"));
    return { accountId: text(accountId, "account id"), workshopId: "*", kind: "key-holder", id };
  };

  /** The proof that the device with publicKey holds this account's key for epoch: only a holder of that key can make one. */
  function holderProof(accountKey, { accountId, epoch, publicKey }) {
    return encryptRecord(accountKey, holderPlace(accountId, publicKey), {}, { epoch, seq: 1 });
  }

  /** Whether proof was made with this account key, for this account, epoch and public key. */
  function isHolderProof(accountKey, proof, { accountId, epoch, publicKey }) {
    const keyring = { [epochOf(epoch)]: bytes(accountKey, sodium.crypto_aead_xchacha20poly1305_ietf_KEYBYTES, "account key") };
    const place = holderPlace(accountId, publicKey);
    try {
      decryptRecord(keyring, place, proof);
      return true;
    } catch (error) {
      if (error instanceof E2EError) return false;
      throw error;
    }
  }

  /** Encrypts a file with crypto_secretstream in 64 KiB chunks, the last padded to 1 KB steps: version byte, epoch (4 bytes), header, chunks. */
  function encryptFile(accountKey, context, data, { epoch }) {
    need();
    epochOf(epoch);
    bytes(accountKey, sodium.crypto_secretstream_xchacha20poly1305_KEYBYTES, "account key");
    bytes(data, null, "file");
    const ad = associatedData("golemworks-file", epoch, context);
    const { state, header } = sodium.crypto_secretstream_xchacha20poly1305_init_push(accountKey);
    const prefix = new Uint8Array(FILE_PREFIX);
    prefix[0] = VERSION;
    new DataView(prefix.buffer).setUint32(1, epoch);
    const parts = [prefix, header];
    let at = 0;
    for (;;) {
      // Strictly under a chunk, so the padded last chunk never outgrows FILE_CHUNK and decryptFile can split by size.
      const last = data.length - at < FILE_CHUNK;
      const chunk = last ? sodium.pad(data.subarray(at), PAD_STEP) : data.subarray(at, at + FILE_CHUNK);
      const tag = last ? sodium.crypto_secretstream_xchacha20poly1305_TAG_FINAL : sodium.crypto_secretstream_xchacha20poly1305_TAG_MESSAGE;
      parts.push(sodium.crypto_secretstream_xchacha20poly1305_push(state, chunk, ad, tag));
      if (last) break;
      at += FILE_CHUNK;
    }
    return concat(parts);
  }

  /** Decrypts encryptFile's output for its place; throws forged when changed, moved, reordered, cut short or extended. */
  function decryptFile(keyring, context, blob) {
    need();
    bytes(blob, null, "encrypted file");
    const headerBytes = sodium.crypto_secretstream_xchacha20poly1305_HEADERBYTES;
    const extra = sodium.crypto_secretstream_xchacha20poly1305_ABYTES;
    if (blob.length < FILE_PREFIX + headerBytes + extra) throw new E2EError("malformed", "the encrypted file is too short");
    if (blob[0] !== VERSION) throw new E2EError("unsupported-version", `file version ${blob[0]} is not ${VERSION}`);
    const epoch = new DataView(blob.buffer, blob.byteOffset).getUint32(1);
    const key = keyFor(keyring, epoch);
    const ad = associatedData("golemworks-file", epoch, context);
    let state;
    try {
      state = sodium.crypto_secretstream_xchacha20poly1305_init_pull(blob.subarray(FILE_PREFIX, FILE_PREFIX + headerBytes), key);
    } catch {
      throw new E2EError("forged", "the file header is not valid");
    }
    const parts = [];
    let at = FILE_PREFIX + headerBytes;
    for (;;) {
      const size = Math.min(FILE_CHUNK + extra, blob.length - at);
      if (size < extra) throw new E2EError("forged", "the file was cut short");
      let out;
      try {
        out = sodium.crypto_secretstream_xchacha20poly1305_pull(state, blob.subarray(at, at + size), ad);
      } catch {
        out = null;
      }
      if (!out) throw new E2EError("forged", "the file was changed, moved or made with another key");
      at += size;
      if (out.tag === sodium.crypto_secretstream_xchacha20poly1305_TAG_FINAL) {
        if (at !== blob.length) throw new E2EError("forged", "the file has data after its end");
        parts.push(sodium.unpad(out.message, PAD_STEP));
        return concat(parts);
      }
      if (at >= blob.length) throw new E2EError("forged", "the file was cut short");
      parts.push(out.message);
    }
  }

  // Key storage: { device: { publicKey, privateKey }, accountKeys: { [epoch]: key } }.

  function checkKeys(keys) {
    const device = checkKeyPair(keys?.device);
    const accountKeys = {};
    for (const [epoch, key] of Object.entries(keys?.accountKeys || {})) accountKeys[epochOf(Number(epoch))] = bytes(key, sodium.crypto_aead_xchacha20poly1305_ietf_KEYBYTES, "account key");
    return { device, accountKeys };
  }

  function keysToJSON(keys) {
    const { device, accountKeys } = checkKeys(keys);
    const encoded = Object.fromEntries(Object.entries(accountKeys).map(([epoch, key]) => [epoch, sodium.to_base64(key)]));
    return { v: VERSION, device: { publicKey: sodium.to_base64(device.publicKey), privateKey: sodium.to_base64(device.privateKey) }, accountKeys: encoded };
  }

  function keysFromJSON(saved) {
    if (saved?.v !== VERSION) throw new E2EError("unsupported-version", `key file version ${saved?.v} is not ${VERSION}`);
    const accountKeys = Object.fromEntries(Object.entries(saved.accountKeys || {}).map(([epoch, key]) => [epoch, fromBase64(key, "account key")]));
    return checkKeys({ device: { publicKey: fromBase64(saved.device?.publicKey, "public key"), privateKey: fromBase64(saved.device?.privateKey, "private key") }, accountKeys });
  }

  /** Desktop: the keys in one file only this OS user can read (0600; on Windows an ACL for the user alone). protect/unprotect: optional Buffer wrappers such as Electron's safeStorage. */
  function desktopKeyStore(file, { protect = null, unprotect = null } = {}) {
    if (!nodeRequire) throw new E2EError("not-node", "desktopKeyStore runs in Node or Electron only");
    const fs = nodeRequire("node:fs");
    const path = nodeRequire("node:path");
    // golemd asks for the keys several times per request: the file is read and decoded again only when its size or time moved.
    let kept = null;
    let lookSince = null; // when the look under way began
    const copy = (keys) => keys && { ...keys, device: { ...keys.device }, accountKeys: { ...keys.accountKeys } };
    // Fixed words: what a parser or decoder says can quote the file, and these messages reach the hub.
    const damaged = (error) => new E2EError(error instanceof E2EError ? error.code : "malformed", `this computer's key file (${path.basename(file)}) is damaged or from another version; nothing is sent or opened with it until it is put right`);
    const unreadable = (error) => new E2EError(error.code || "unreadable", `this computer's key file (${path.basename(file)}) could not be read (${error.code || "error"})`);
    const stampOf = () => {
      try {
        const st = fs.statSync(file);
        return `${st.size}:${st.mtimeMs}`;
      } catch (error) {
        if (error.code === "ENOENT") return "none";
        throw unreadable(error);
      }
    };
    return {
      file,
      /** The keys last read, with no look at the disk, only while they hold an account key; null otherwise, and once a look has been stuck for LOOK_STUCK_MS. For a caller that has look() run on a timer. */
      held() {
        if (lookSince !== null && performance.now() - lookSince > LOOK_STUCK_MS) return null;
        return Object.keys(kept?.keys?.accountKeys || {}).length ? copy(kept.keys) : null;
      },
      /** Checks the file off the thread: changed, gone or not readable, the kept keys are dropped and the next load reads it. */
      async look() {
        if (lookSince !== null || !kept) return;
        lookSince = performance.now();
        const was = kept;
        const stamp = await fs.promises.stat(file).then((st) => `${st.size}:${st.mtimeMs}`, () => null);
        lookSince = null;
        if (kept === was && stamp !== was.stamp) kept = null;
      },
      load() {
        need();
        // Dropped first, so a file this load refuses leaves no older keys in use.
        const was = kept;
        kept = null;
        const stamp = stampOf();
        if (was?.stamp === stamp) return copy((kept = was).keys);
        let raw;
        try {
          raw = fs.readFileSync(file);
        } catch (error) {
          if (error.code === "ENOENT") return (kept = { stamp: "none", keys: null }), null;
          throw unreadable(error);
        }
        let keys;
        try {
          keys = keysFromJSON(JSON.parse((unprotect ? unprotect(raw) : raw).toString("utf8")));
        } catch (error) {
          throw damaged(error);
        }
        kept = { stamp, keys };
        return copy(keys);
      },
      save(keys) {
        need();
        const plain = Buffer.from(`${JSON.stringify(keysToJSON(keys))}\n`, "utf8");
        fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 });
        const temp = `${file}.${process.pid}.tmp`;
        // A crash can leave one behind under this process number.
        fs.rmSync(temp, { force: true });
        // Made empty and locked down first, so the key is never on disk under the folder's wider access.
        const fd = openAlone(fs, temp);
        let open = true;
        try {
          // A refusal here comes before the key is written: the old file stays as it was.
          ownerOnly(temp, file);
          fs.writeSync(fd, protect ? protect(plain) : plain);
          fs.fsyncSync(fd);
          open = false;
          fs.closeSync(fd);
          kept = null;
          fs.renameSync(temp, file);
          // The file stays if this refuses: it holds every account key this computer has.
          needOwnerOnly(file);
        } catch (error) {
          try {
            if (open) fs.closeSync(fd);
          } catch {}
          try {
            fs.rmSync(temp, { force: true });
          } catch {}
          throw error;
        }
      },
    };
  }

  // libuv's UV_FS_O_EXLOCK, which node does not name: on Windows, nobody else can read, write, move or replace the file while it is open.
  const NO_SHARING = 0x10000000;

  /** Makes a new, empty file. On Windows nobody else can read, write or swap it until it is closed: its folder may let others in before the lock. */
  function openAlone(fs, file) {
    if (process.platform !== "win32") return fs.openSync(file, "wx", 0o600);
    const { O_RDWR, O_CREAT, O_EXCL } = fs.constants;
    return fs.openSync(file, O_RDWR | O_CREAT | O_EXCL | NO_SHARING, 0o600);
  }

  /**
   * Leaves file readable by the current OS user alone: chmod 0600, or on Windows an ACL with only that user's SID.
   * Throws needOwnerOnly's refusal when others keep access (shown: the name to give the file).
   */
  function ownerOnly(file, shown) {
    if (process.platform !== "win32") {
      nodeRequire("node:fs").chmodSync(file, 0o600);
      // Some drives ignore chmod.
      return needOwnerOnly(file, shown);
    }
    const lock = () => icacls([file, "/inheritance:r", "/grant:r", `*${currentSid()}:F`]);
    lock();
    if (!othersOn(file).length) return;
    // /inheritance:r takes off inherited entries only. In a folder that passes none down,
    // Windows puts SYSTEM and Administrators on the file itself: /reset takes those off (G-2111).
    icacls([file, "/reset"]);
    lock();
    needOwnerOnly(file, shown);
  }

  /**
   * Throws "not-private", naming who else has access, unless only this OS user can open the file (shown: the name to give it).
   * These words can reach the hub: no path, SID or account name.
   */
  function needOwnerOnly(file, shown = file) {
    const others = othersOn(file);
    if (!others.length) return;
    const name = nodeRequire("node:path").basename(shown);
    throw new E2EError("not-private", `this computer's key file (${name}) is not private to this user. Found: ${others.join(", ")}`);
  }

  /** What keeps file from being this user's alone, in words; empty when nothing does. */
  function othersOn(file) {
    if (process.platform !== "win32") {
      const mode = nodeRequire("node:fs").statSync(file).mode & 0o777;
      return mode & 0o077 ? [`access for other users (mode ${mode.toString(8)})`] : [];
    }
    return othersInAcl(savedAcl(file), currentSid(), () => namesThisUser(file));
  }

  /** The file's access as icacls /save writes it, by way of a new temp folder nobody else can have prepared. */
  function savedAcl(file) {
    const fs = nodeRequire("node:fs");
    const path = nodeRequire("node:path");
    const folder = fs.mkdtempSync(path.join(nodeRequire("node:os").tmpdir(), "gw-e2e-acl-"));
    const saved = path.join(folder, "acl.txt");
    try {
      icacls([file, "/save", saved]);
      return fs.readFileSync(saved, "utf16le");
    } finally {
      // It holds no key: a folder that cannot be removed now refuses no save.
      try {
        fs.rmSync(saved, { force: true });
        fs.rmdirSync(folder);
      } catch {}
    }
  }

  /**
   * Whether an entry on file holds exactly this user's SID: only then does /findsid print the file's name, never for one of the user's groups.
   * Asked by bare name: a folder's accents come back in another code page.
   */
  function namesThisUser(file) {
    const path = nodeRequire("node:path");
    const name = path.basename(file);
    return icacls([name, "/findsid", `*${currentSid()}`], path.dirname(file)).includes(name);
  }

  /** Runs icacls and gives what it prints. Its own failure names the path and the SID, so only its exit code is passed on. */
  function icacls(args, cwd) {
    const { execFileSync } = nodeRequire("node:child_process");
    try {
      return execFileSync(system32("icacls.exe"), args, { cwd, encoding: "latin1", stdio: ["ignore", "pipe", "ignore"], windowsHide: true });
    } catch (error) {
      const why = error.status ?? error.code;
      throw new E2EError("access-unknown", `Windows could not set or read who can open this computer's key file (icacls: ${why})`);
    }
  }

  // Two-letter names Windows writes for some accounts.
  const ACCOUNTS = new Map([
    ["SY", "SYSTEM"],
    ["BA", "the Administrators group"],
    ["BU", "the Users group"],
    ["AU", "all signed-in users"],
    ["IU", "all signed-in users"],
    ["WD", "Everyone"],
    ["LA", "the built-in Administrator account"],
    ["LG", "the Guest account"],
    ["CO", "the file's creator"],
    ["OW", "the file's owner"],
  ]);

  /** A refusal's words without the built-in administrator when this user is one: what to look for is the other account. Never empty. */
  function withoutOwnAlias(others) {
    const rest = others.filter((words) => words !== `access for ${ACCOUNTS.get("LA")}`);
    return rest.length ? rest : others;
  }

  /**
   * What an ACL saved by icacls /save (the file's name, then its SDDL) holds besides one allow entry for sid, in words;
   * empty when that entry is all. SDDL writes some accounts as two letters (the built-in administrator is LA):
   * such an entry counts as the user's only alone on the file and when namesUser() has Windows confirm it.
   */
  function othersInAcl(saved, sid, namesUser) {
    const sddl = saved.trim().split(/\r?\n/)[1] || "";
    const acl = /^D:([A-Z_]*)((?:\([^()]*\))*)(?:S:.*)?$/.exec(sddl);
    if (!acl || acl[1].includes("NO_ACCESS_CONTROL")) return ["access rules Golemworks cannot read"];
    const others = acl[1].startsWith("P") ? [] : ["access passed down from its folder"];
    const entries = [...acl[2].matchAll(/\(([^()]*)\)/g)].map((match) => match[1].split(";"));
    if (!entries.length) return [...others, "no access for this user"];
    for (const entry of entries) {
      const type = entry[0];
      const account = entry[5];
      const allow = entry.length === 6 && type === "A";
      if (allow && account === sid) continue;
      if (allow && entries.length === 1 && /^[A-Z]{2}$/.test(account) && namesUser()) continue;
      const who = account === sid ? "this user" : ACCOUNTS.get(account) || "another account";
      const denied = type === "D" ? "a deny rule" : "a special rule";
      others.push(`${allow ? "access" : denied} for ${who}`);
    }
    const found = [...new Set(others)];
    const writtenOut = entries.some((entry) => entry[5] === sid);
    return sid.endsWith("-500") && !writtenOut ? withoutOwnAlias(found) : found;
  }

  // By full path: a Git or MSYS whoami earlier on PATH takes no /user.
  const system32 = (exe) => nodeRequire("node:path").win32.join(process.env.SystemRoot || "C:\\Windows", "System32", exe);

  let sidCache = null;
  function currentSid() {
    if (sidCache) return sidCache;
    const { execFileSync } = nodeRequire("node:child_process");
    const line = execFileSync(system32("whoami.exe"), ["/user", "/fo", "csv", "/nh"], { encoding: "utf8", windowsHide: true });
    const sid = /"(S-1-[0-9-]+)"/.exec(line)?.[1];
    if (!sid) throw new E2EError("no-user", "could not read this user's SID from whoami");
    sidCache = sid;
    return sid;
  }

  const isWord = (value) => typeof value === "string" && value !== "";
  const isSameKey = (one, other) => one instanceof Uint8Array && other instanceof Uint8Array && one.length === other.length && sodium.memcmp(one, other);

  /** The saved account ids that hold for these keys: a word, saved beside this same key. Anything else counts as not known. */
  function idsOfSameKeys(saved, accountKeys) {
    const ids = typeof saved?.accountIds === "object" && saved.accountIds ? saved.accountIds : {};
    const known = Object.keys(accountKeys).filter((epoch) => isWord(ids[epoch]) && isSameKey(saved.accountKeys?.[epoch], accountKeys[epoch]));
    return Object.fromEntries(known.map((epoch) => [epoch, ids[epoch]]));
  }

  function checkNewIds(newIds, accountKeys) {
    for (const [epoch, accountId] of Object.entries(newIds)) {
      text(accountId, "account id");
      if (!Object.hasOwn(accountKeys, epoch)) throw new E2EError("unknown-epoch", `no account key for epoch ${epoch} to go with its account id`);
    }
  }

  /** The saved ids that still hold, with the new ones added. A key belongs to one account, so another id for the same key is refused. */
  function withNewIds(saved, accountKeys, newIds) {
    const known = idsOfSameKeys(saved, accountKeys);
    const moved = Object.keys(newIds).find((epoch) => known[epoch] && known[epoch] !== newIds[epoch]);
    if (moved) throw new E2EError("other-account", `the account key for epoch ${moved} is saved as another account's`);
    return { ...known, ...newIds };
  }

  /** Phone: the keys in IndexedDB on the app's origin, as raw bytes (never sent anywhere). */
  function phoneKeyStore({ indexedDB = globalThis.indexedDB, name = "golemworks-e2e" } = {}) {
    if (!indexedDB) throw new E2EError("no-indexeddb", "IndexedDB is not available here");
    const STORE = "keys";
    const open = () => new Promise((resolve, reject) => {
      const request = indexedDB.open(name, 1);
      request.onupgradeneeded = () => request.result.createObjectStore(STORE);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const run = async (mode, act) => {
      const db = await open();
      try {
        return await new Promise((resolve, reject) => {
          const tx = db.transaction(STORE, mode);
          const request = act(tx.objectStore(STORE));
          tx.oncomplete = () => resolve(request.result);
          // tx.error is still null when the error event fires; the failed request's error is the one to report.
          tx.onerror = (event) => reject(event.target.error);
          tx.onabort = () => reject(tx.error || new E2EError("aborted", "the key store transaction was aborted"));
        });
      } finally {
        db.close();
      }
    };
    // Read and written in one transaction, so no other tab saves in between; next() returns nothing to leave the record as it is.
    const change = async (next) => {
      let refusal = null;
      await run("readwrite", (store) => {
        const reading = store.get("current");
        reading.onsuccess = () => {
          try {
            const record = next(reading.result);
            if (record) store.put(record, "current");
          } catch (error) {
            refusal = error;
          }
        };
        return reading;
      });
      if (refusal) throw refusal;
    };
    return {
      /** The keys, with accountIds: { [epoch]: the account that key belongs to }, where known. */
      async load() {
        need();
        const saved = await run("readonly", (store) => store.get("current"));
        if (!saved) return null;
        const keys = checkKeys(saved);
        return { ...keys, accountIds: idsOfSameKeys(saved, keys.accountKeys) };
      },
      /** newIds: { [epoch]: account id } for keys this save adds or names. A key already saved keeps its id; keys.accountIds is not read. */
      async save(keys, newIds = {}) {
        need();
        const { device, accountKeys } = checkKeys(keys);
        checkNewIds(newIds, accountKeys);
        await change((saved) => ({ v: VERSION, device, accountKeys, accountIds: withNewIds(saved, accountKeys, newIds) }));
      },
      /** Names the account of a key already saved, and touches no other key; false when this exact key is no longer the one saved. */
      async nameKey(epoch, key, accountId) {
        need();
        text(accountId, "account id");
        let named = false;
        await change((saved) => {
          named = isSameKey(saved?.accountKeys?.[epoch], key);
          return named && { ...saved, accountIds: withNewIds(saved, saved.accountKeys, { [epoch]: accountId }) };
        });
        return named;
      },
    };
  }

  // ---------- sealed service filings (docs/architecture.md "Encrypted service filings") ----------

  const SERVICE_SECRET = "gwsk1.";

  /** A service's two key pairs, derived from one epoch's account key and its name: it sends with one, every account key holder opens with the other. */
  function serviceKeys(accountKey, name) {
    need();
    bytes(accountKey, sodium.crypto_aead_xchacha20poly1305_ietf_KEYBYTES, "account key");
    const label = (role) => sodium.from_string(`golemworks-service-${role}:${text(name, "service name").toLowerCase()}`);
    const pair = (role) => sodium.crypto_box_seed_keypair(sodium.crypto_generichash(sodium.crypto_box_SEEDBYTES, label(role), accountKey));
    return { send: pair("send"), drop: pair("drop") };
  }

  /** What a service keeps (a secret, like its token): its sending key and the drop box's public key, for one epoch. */
  function serviceSecret(accountKey, epoch, name) {
    const { send, drop } = serviceKeys(accountKey, name);
    const inside = { service: name, epoch: epochOf(epoch), sendKey: sodium.to_base64(send.privateKey), dropBox: sodium.to_base64(drop.publicKey) };
    return SERVICE_SECRET + sodium.to_base64(sodium.from_string(JSON.stringify(inside)));
  }

  function readServiceSecret(secret) {
    if (typeof secret !== "string" || !secret.startsWith(SERVICE_SECRET)) throw new E2EError("malformed", `a service secret starts with ${SERVICE_SECRET}`);
    let inside;
    try {
      inside = JSON.parse(sodium.to_string(fromBase64(secret.slice(SERVICE_SECRET.length), "service secret")));
    } catch (error) {
      if (error instanceof E2EError) throw error;
      throw new E2EError("malformed", "the service secret does not read");
    }
    return { epoch: epochOf(inside.epoch), sendKey: bytes(fromBase64(inside.sendKey, "send key"), sodium.crypto_box_SECRETKEYBYTES, "send key"), dropBox: bytes(fromBase64(inside.dropBox, "drop box"), sodium.crypto_box_PUBLICKEYBYTES, "drop box") };
  }

  /** A service's filing, sealed from its sending key to its drop box and padded: { v, epoch, nonce, box }. The hub can neither read nor forge one. */
  function sealServiceFiling(secret, body) {
    need();
    const { epoch, sendKey, dropBox } = readServiceSecret(secret);
    const nonce = sodium.randombytes_buf(sodium.crypto_box_NONCEBYTES);
    const box = sodium.crypto_box_easy(sodium.pad(sodium.from_string(JSON.stringify(body)), PAD_STEP), nonce, dropBox, sendKey);
    return { v: VERSION, epoch, nonce: sodium.to_base64(nonce), box: sodium.to_base64(box) };
  }

  /** Opens a filing for the service the hub names, with that epoch's account key; throws forged when it was not sealed by that service's key. */
  function openServiceFiling(keyring, name, sealed) {
    need();
    if (!sealed || sealed.v !== VERSION) throw new E2EError("malformed", "not a sealed filing");
    const { send, drop } = serviceKeys(keyFor(keyring, epochOf(sealed.epoch)), name);
    const nonce = bytes(fromBase64(sealed.nonce, "nonce"), sodium.crypto_box_NONCEBYTES, "nonce");
    let plain;
    try {
      plain = sodium.unpad(sodium.crypto_box_open_easy(fromBase64(sealed.box, "box"), nonce, send.publicKey, drop.privateKey), PAD_STEP);
    } catch {
      throw new E2EError("forged", `the filing was not sealed by ${name}'s key`);
    }
    try {
      return JSON.parse(sodium.to_string(plain));
    } catch {
      throw new E2EError("malformed", "the filing does not read");
    }
  }

  const api = {
    VERSION,
    PAD_STEP,
    FILE_CHUNK,
    SAFETY_CODE_LENGTH,
    E2EError,
    init,
    newAccountKey,
    newDeviceKeyPair,
    sealAccountKey,
    openAccountKey,
    safetyCode,
    encryptRecord,
    decryptRecord,
    createSequenceGuard,
    keyCommitment,
    checkKeyCommitment,
    boxAccountKey,
    openBoxedAccountKey,
    rotationProof,
    checkRotationProof,
    holderProof,
    isHolderProof,
    encryptFile,
    decryptFile,
    desktopKeyStore,
    othersInAcl,
    serviceKeys,
    serviceSecret,
    sealServiceFiling,
    openServiceFiling,
    phoneKeyStore,
  };
  return api;
});
