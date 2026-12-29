// Encryption devices on the phone (README "Encryption devices"): this phone's key pair, the account key, confirming devices by safety code.
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.Enroll = api;
})(typeof self !== "undefined" ? self : this, () => {
  const KeyAccount = typeof require === "function" ? require("./key-account.js") : self.KeyAccount;
  const PENDING = ["committed", "approving", "revealed", "keyed"];
  const MEMO = "golemworks-enroll";

  /** Groups a 12-character safety code in fours, as both screens show it. */
  const showCode = (code) => (code ? code.match(/.{1,4}/g).join(" ") : "");

  const WAIT_FOR_TAB_MS = 15000;
  // Shorter than the wait for a tab, so one request that hangs does not make the other tabs go on beside it.
  const ANSWER_MS = 10000;
  // The memo entry for keys this device made and the hub has not confirmed yet: { [epoch]: { accountId, from: this device's public key, to: { [device id]: public key } once it was sent } }.
  const NEW_KEYS = "newKeys";
  const OLDER_HUB = "this hub is older than this page and can't take a new key: it is made once the hub is updated";
  const NO_NEW_KEY = "the hub names a different account than this device's key belongs to; no new key was made";

  /** Runs one step at a time in this page, in the order asked. */
  function inTurn() {
    let last = Promise.resolve();
    return (step) => {
      const run = last.then(step);
      last = run.catch(() => {});
      return run;
    };
  }

  /** The same across this browser's tabs. A tab that stopped mid-step (its phone slept) is waited for only so long, then the step goes on without it, this page's own steps still one at a time. */
  function inTurnAcrossTabs(locks = globalThis.navigator?.locks, waitMs = WAIT_FOR_TAB_MS) {
    const inPage = inTurn();
    if (!locks) return inPage;
    const acrossTabs = async (step) => {
      const wait = new AbortController();
      const timer = setTimeout(() => wait.abort(), waitMs);
      let started = false;
      const begin = () => {
        started = true;
        clearTimeout(timer);
        return step();
      };
      try {
        return await locks.request("golemworks-device-keys", { signal: wait.signal }, begin);
      } catch (error) {
        if (started) throw error;
        return begin();
      }
    };
    return (step) => inPage(() => acrossTabs(step));
  }

  /** The page's fetch, for a step others wait behind: an answer that does not come in time, or is no device list, is an error with no status. */
  function answeredInTime(api, limitMs) {
    return async (...request) => {
      const stop = new AbortController();
      let timer = null;
      const late = new Promise((_, reject) => {
        timer = setTimeout(() => {
          reject(new Error("the hub did not answer in time. Try again"));
          stop.abort();
        }, limitMs);
      });
      const [method, url, body] = request;
      try {
        const list = await Promise.race([api(method, url, body, { signal: stop.signal }), late]);
        if (typeof list?.on !== "boolean") throw new Error("the hub's answer could not be read. Try again");
        return list;
      } finally {
        clearTimeout(timer);
      }
    };
  }

  /** One phone's enrollment without the page: api is the page's fetch, E GolemworksE2E after init(), store E.phoneKeyStore(), memo what this phone saw and said, turn what keeps two steps from changing the keys at once. */
  function create({ api: request, E, sodium, store, memo = memoryMemo(), turn = inTurn(), answerMs = ANSWER_MS }) {
    const api = answeredInTime(request, answerMs);
    const b64 = (bytes) => sodium.to_base64(bytes);
    const raw = (text) => sodium.from_base64(text);
    let keys = null;
    let state = null;

    async function ownKeys() {
      keys ||= await store.load();
      if (!keys) {
        keys = { device: E.newDeviceKeyPair(), accountKeys: {} };
        await store.save(keys);
      }
      return keys;
    }

    /** Reads the saved keys again: another tab, or a summary opened since, may have changed them. The ones in memory stay in use until then. */
    async function readAgain() {
      const saved = await store.load();
      if (saved) keys = saved;
      return ownKeys();
    }

    /** The saved keys, for a step that uses or gives away this account's key; refused where every key here is another account's. */
    async function ownAccountKeys() {
      await readAgain();
      if (forOtherAccount()) throw KeyAccount.otherAccount();
    }

    const madeHere = () => memo.get(NEW_KEYS) || {};
    const noteMade = (epoch, to = null) => memo.set(NEW_KEYS, { ...madeHere(), [epoch]: { accountId: state.accountId, from: b64(keys.device.publicKey), to } });
    function dropNote(epoch) {
      const { [epoch]: dropped, ...otherNotes } = madeHere();
      if (!dropped) return;
      if (Object.keys(otherNotes).length) memo.set(NEW_KEYS, otherNotes);
      else memo.delete(NEW_KEYS);
    }

    /** Saves the keys with a new one for this epoch, as this account's unless named is false, and reads them back with the account each belongs to. made: this device made it, so it is noted first and set apart (inUse) until the hub took it; any other key ends the note of the one it replaces. */
    async function keep(epoch, key, { named = true, made = false } = {}) {
      if (made) noteMade(epoch);
      keys.accountKeys = { ...keys.accountKeys, [epoch]: key };
      await store.save(keys, named ? { [epoch]: state.accountId } : {});
      if (!made) dropNote(epoch);
      keys = await store.load();
    }

    /** Forgets a key this device made that the hub's list says it never stored. */
    async function letGo(epoch) {
      const { [epoch]: untaken, ...otherKeys } = keys.accountKeys;
      keys.accountKeys = otherKeys;
      await store.save(keys);
      dropNote(epoch);
      keys = await store.load();
    }

    /** Forgets the keys this account made above this epoch and the hub never took. It named a higher epoch when they were made, and a device removed since may have been sent one. */
    async function letGoAbove(epoch) {
      for (const [n, note] of Object.entries(madeHere())) {
        if (Number(n) > epoch && note.accountId === state.accountId) await letGo(n);
      }
    }

    const mine = () => state?.devices.find((d) => d.mine) || null;
    const others = () => (state?.devices || []).filter((d) => !d.mine);
    // The hub's record for this passkey is this page only while it carries this page's key: Safari and its Home Screen app share the passkey but not their keys.
    const isThisPage = (own) => Boolean(own && keys && (!own.publicKey || own.publicKey === b64(keys.device.publicKey)));
    // This page holds the key while its passkey's other page (the Home Screen app) asks for it: this page approves that request.
    const handsOver = (own) => Boolean(own && own.kind === "phone" && PENDING.includes(own.state) && newestKey() && !ours(own));
    // The waiting devices this page may act on: others' when it holds the key, or its own passkey's request when it hands the key over.
    const actable = () => {
      const own = mine();
      if (own?.state === "active" && isThisPage(own) && newestKey()) return others();
      return handsOver(own) ? [own] : [];
    };
    const inUse = () => KeyAccount.withoutUntaken(keys, madeHere(), state);
    const newestKey = () => KeyAccount.newestFor(inUse(), state?.accountId);
    const forOtherAccount = () => KeyAccount.holdsOnlyOthers(inUse(), state?.accountId);
    /** Once the hub's list shows this device stored a key it made, that key is in use for good, whatever a later list says. */
    const noteTaken = () => {
      for (const [epoch, note] of Object.entries(madeHere())) if (KeyAccount.isTaken(epoch, note, state)) dropNote(epoch);
    };
    // The approver this phone revealed its key to, pinned at that moment: the key may come from it alone.
    const pinned = (own) => (own ? memo.get(`approver:${own.id}`) : null);
    // This attempt's key (new at each ask), the one request it is revealed for, and its account id: a hub that saw the key, or changes the id later, cannot search for a matching code.
    const ours = (own) => {
      const attempt = memo.get("attempt");
      return Boolean(attempt && keys && attempt.key === b64(keys.device.publicKey) && attempt.accountId === state.accountId && (!attempt.deviceId || attempt.deviceId === own.id));
    };
    const changed = (own) => Boolean(own && ((own.approver && pinned(own) && own.approver.publicKey !== pinned(own)) || (own.state !== "committed" && own.state !== "active" && !ours(own))));

    /** Brings this phone one step on; it never asks to join on its own (ask() is a tap), so a dropped request is not repeated. */
    const sync = () => turn(syncStep);

    async function syncStep() {
      state = await api("GET", "/api/devices");
      if (!state.on) return view();
      noteTaken();
      await readAgain();
      if (forOtherAccount()) return view();
      const publicKey = b64(keys.device.publicKey);
      let own = mine();
      if (!own && !state.devices.some((d) => d.state === "active")) {
        // A key this phone already holds is never replaced: a hub that hides or lost its devices gets this one back, sealed. After Reset encryption (a floor), the new key starts above every older epoch.
        const newest = newestKey();
        const heldBefore = newest && !(state.floor > newest.epoch);
        const held = heldBefore ? newest : { epoch: state.floor || 1, key: E.newAccountKey() };
        // A key from before is not named here: the hub's word does not say whose it is.
        if (!heldBefore) await keep(held.epoch, held.key);
        state = await api("POST", "/api/devices/first", { publicKey, sealed: b64(E.sealAccountKey(held.key, keys.device.publicKey, { epoch: held.epoch })), epoch: held.epoch });
      }
      own = mine();
      if (own?.state === "approving" && !changed(own)) {
        if (!pinned(own)) memo.set(`approver:${own.id}`, own.approver.publicKey);
        memo.set("attempt", { ...memo.get("attempt"), deviceId: own.id });
        state = await api("POST", "/api/devices/reveal", { publicKey });
      }
      own = mine();
      if (own?.state === "keyed" && !changed(own) && memo.get(`confirmed:${own.id}`) === pinned(own)) await open(own);
      own = mine();
      if (own?.state === "active" && isThisPage(own) && own.rotation) await takeRotation(own.rotation);
      // A device left and no phone has made the next epoch yet: this one does (any phone that holds the key).
      if (mine()?.state === "active" && isThisPage(mine()) && state.rotationDue && newestKey() && hubKeepsProofs()) await rotate();
      await proveSelf();
      return view();
    }

    /** A rotation for this phone: the proof under the newest key held before it names the sender, the new key opens only from it (checked again if the epoch is held: a different key is refused), and it is stored sealed back on the hub. */
    async function takeRotation({ epoch, boxed, proofs }) {
      const before = Object.fromEntries(Object.entries(KeyAccount.keysFor(inUse(), state.accountId)).filter(([n]) => Number(n) < epoch));
      const newest = Math.max(...Object.keys(before).map(Number));
      const from = E.checkRotationProof(before, proofs?.[newest], { accountId: state.accountId, epoch });
      const adk = E.openBoxedAccountKey(raw(boxed), from, keys.device, { epoch });
      const held = inUse().accountKeys[epoch];
      if (held && b64(held) !== b64(adk)) throw new Error(`two different account keys arrived for epoch ${epoch}: a removed device may be acting through the hub; use Settings > Account > Lost all your devices?`);
      if (!held) await keep(epoch, adk, { named: KeyAccount.isNamedFor(keys, newest, state.accountId) });
      state = await api("POST", "/api/devices/rotated", { sealed: b64(E.sealAccountKey(adk, keys.device.publicKey, { epoch })), epoch });
    }

    /** A proof under this key that a public key belongs to a device holding it. The hub has no key, so it can make none. */
    const holderProof = ({ epoch, key }, publicKey) => E.holderProof(key, { accountId: state.accountId, epoch, publicKey });

    /** Whether the hub's list proves that a device holds this phone's newest key: only then does it get the next one. */
    function isProven(device) {
      const newest = newestKey();
      if (!newest) return false;
      try {
        return E.isHolderProof(newest.key, device.holder, { accountId: state.accountId, epoch: newest.epoch, publicKey: raw(device.publicKey) });
      } catch {
        // A public key that is none cannot be proven.
        return false;
      }
    }

    /** Whether the hub keeps proofs: one from before them lists none, not even an empty one. */
    const hubKeepsProofs = () => Boolean(mine() && "holder" in mine());

    /** Proves this phone to the account's other phones, once per key: one approved before proofs were kept has none. */
    async function proveSelf() {
      const own = mine();
      const newest = newestKey();
      const holdsIt = own?.state === "active" && isThisPage(own) && newest && own.sealed?.epoch === newest.epoch;
      if (!holdsIt || !hubKeepsProofs() || isProven(own)) return;
      state = await api("POST", "/api/devices/holder", { proof: holderProof(newest, keys.device.publicKey) });
    }

    /** Makes the next account key and sends it, boxed, to every listed device that proved it holds the one before. The others lose their approval: the hub could have added them itself. isFirstNamed: the key is new for this account, so it names it. */
    async function rotate({ isFirstNamed = false } = {}) {
      const previous = newestKey();
      if (!previous) throw new Error(NO_NEW_KEY);
      // Without proofs every device would be left out, and that hub takes no such key.
      if (!hubKeepsProofs()) throw new Error(OLDER_HUB);
      // The new key is only as sure of its account as the one before it: the hub's word alone names none.
      const named = isFirstNamed || KeyAccount.isNamedFor(keys, previous.epoch, state.accountId);
      const epoch = (state.epoch || 0) + 1;
      refuseEpochInUse(epoch);
      await letGoAbove(epoch);

      const listed = approvedOthers();
      refuseNewerHolder(listed, previous.epoch);
      const remaining = listed.filter(isProven);
      const leftOut = listed.filter((d) => !remaining.includes(d)).map((d) => d.id);
      const unansweredKey = keyToSendAgain(epoch, remaining);
      const newKey = unansweredKey || E.newAccountKey();
      const boxes = boxesFor(remaining, newKey, epoch);
      if (!unansweredKey) await keep(epoch, newKey, { named, made: true });
      noteMade(epoch, publicKeysById(remaining));

      try {
        const holder = holderProof({ epoch, key: newKey }, keys.device.publicKey);
        state = await api("POST", "/api/devices/rotate", { epoch, sealed: b64(E.sealAccountKey(newKey, keys.device.publicKey, { epoch })), holder, boxes, leftOut });
        dropNote(epoch);
      } catch (error) {
        const holdsNextKey = await settleNextKey(epoch);
        if (!holdsNextKey || state.rotationDue) throw error;
      }
    }

    /** A hub that names a lower epoch than the real one must not make this phone overwrite a key it uses. A key the hub never took is not in use. */
    function refuseEpochInUse(epoch) {
      const isInUse = Object.keys(inUse().accountKeys).some((heldEpoch) => Number(heldEpoch) >= epoch);
      if (isInUse) throw new Error(`the hub says the account key is epoch ${state.epoch}, but this device holds a newer one; use Settings > Account > Lost all your devices?`);
    }

    /** A device the hub lists with a newer key than this phone's: this phone is behind, and must not make the next one. */
    function refuseNewerHolder(devices, newestEpoch) {
      const device = devices.find((d) => (d.epoch || 0) > newestEpoch);
      if (device) throw new Error(`"${device.name}" holds an account key this device does not have (epoch ${device.epoch}); open Mobile on another of your devices to finish, or use Settings > Account > Lost all your devices?`);
    }

    const publicKeysById = (devices) => Object.fromEntries(devices.map((d) => [d.id, d.publicKey]));

    /** The key of this account's last try at this epoch, when the hub may have taken it and only its answer was lost; else null. Never one that was sent to a device that has left since, as that device could read under it. */
    function keyToSendAgain(epoch, remaining) {
      const lastTry = madeHere()[epoch];
      if (lastTry?.accountId !== state.accountId || !lastTry.to) return null;
      const stillListed = publicKeysById(remaining);
      const wasSentToOneThatLeft = Object.entries(lastTry.to).some(([id, publicKey]) => stillListed[id] !== publicKey);
      return wasSentToOneThatLeft ? null : keys.accountKeys[epoch] || null;
    }

    /** The new key boxed for each device, with a proof of who sends it under every older key the device may hold: the one the hub recorded, and any newer one it opened that the hub has not recorded. */
    function boxesFor(devices, newKey, epoch) {
      const accountKeys = KeyAccount.keysFor(inUse(), state.accountId);
      const boxes = {};
      for (const device of devices) {
        const sharedEpochs = Object.keys(accountKeys).map(Number).filter((n) => n >= (device.epoch || 0) && n < epoch);
        const proofUnder = (heldEpoch) => E.rotationProof(accountKeys[heldEpoch], { accountId: state.accountId, heldEpoch, epoch, from: keys.device.publicKey });
        boxes[device.id] = {
          boxed: b64(E.boxAccountKey(newKey, raw(device.publicKey), keys.device, { epoch })),
          proofs: Object.fromEntries(sharedEpochs.map((heldEpoch) => [heldEpoch, proofUnder(heldEpoch)])),
          holder: holderProof({ epoch, key: newKey }, raw(device.publicKey)),
        };
      }
      return boxes;
    }

    /** After the hub refused the new key, or its answer was lost: asks the hub's list whether it took the key, or another device made this epoch first. True when this phone now holds the account's key for this epoch. */
    async function settleNextKey(epoch) {
      const list = await api("GET", "/api/devices").catch(() => null);
      if (list) {
        state = list;
        noteTaken();
      }
      const wasTaken = !madeHere()[epoch];
      // Storage that refuses writes loses the note with this page, and the key would then look like one in use.
      if (!wasTaken && memo.isLasting?.() === false) await letGo(epoch);
      const offered = list ? mine()?.rotation : null;
      // The hub may offer an older key again: that is not the one this removal needs.
      const isOtherDevicesKey = offered?.epoch >= epoch;
      if (isOtherDevicesKey) await takeRotation(offered);
      return wasTaken || isOtherDevicesKey;
    }

    /** The id Remove takes for a device that is approved: its own, or while it asks again the record it keeps; else null. */
    const approvedId = (d) => (d.state === "active" ? d.id : d.replaces || null);

    /** The other approved devices' records, with the one a phone keeps while it asks again: its other page still holds the key. */
    const approvedOthers = () => others().map((d) => (d.state === "active" ? d : d.held && { ...d.held, name: d.name })).filter(Boolean);

    /** Remove a lost device (Face ID through send), then make the next epoch so it cannot read anything written after. passkey: the one it signs in with goes in the same request; the view's passkeyRemoved says whether it did. */
    async function remove(id, send = (request) => request(), { passkey = false } = {}) {
      const listed = () => others().some((d) => d.id === id || d.replaces === id);
      if (!listed()) throw new Error("that device is no longer listed");
      let passkeyRemoved = false;
      await send(() => turn(async () => {
        await ownAccountKeys();
        state = await api("POST", `/api/devices/${encodeURIComponent(id)}/remove`, passkey ? { passkey: "remove" } : undefined);
        passkeyRemoved = state.passkeyRemoved === true;
      }));
      if (listed()) throw new Error("it was not removed: the hub still lists it. Try again.");
      try {
        const after = await sync();
        if (after.otherAccount) throw new Error(NO_NEW_KEY);
        if (state.rotationDue && !hubKeepsProofs()) throw new Error(OLDER_HUB);
        return { ...after, passkeyRemoved };
      } catch (error) {
        throw new Error(`The device was removed, but the new key that keeps it from reading what comes next is not made yet: ${error.message}`);
      }
    }

    /** Everything lost: the hub drops every device and stored ciphertext (Face ID through send); this phone forgets its keys and makes a new one, and every other device enrolls again. */
    async function reset(send = (request) => request()) {
      await send(() => turn(async () => {
        state = await api("POST", "/api/devices/reset");
        keys = { device: E.newDeviceKeyPair(), accountKeys: {} };
        await store.save(keys);
        memo.delete("attempt");
        memo.delete(NEW_KEYS);
      }));
      return sync();
    }

    async function open(own) {
      if (!Number.isInteger(own.boxed?.epoch) || own.boxed.epoch < 1) throw new Error("the key came with no valid epoch");
      const adk = E.openBoxedAccountKey(raw(own.boxed.boxed), raw(pinned(own)), keys.device, { epoch: own.boxed.epoch });
      await keep(own.boxed.epoch, adk);
      state = await api("POST", "/api/devices/finish", { sealed: b64(E.sealAccountKey(adk, keys.device.publicKey, { epoch: own.boxed.epoch })), epoch: own.boxed.epoch });
      memo.delete(`approver:${own.id}`);
      memo.delete(`confirmed:${own.id}`);
      memo.delete("attempt");
    }

    /** What the page shows: this phone's own step and code, and the one device this phone should act on. */
    function view() {
      if (!state?.on) return { on: false };
      const own = mine();
      const holdsKey = own?.state === "active" && isThisPage(own) && Boolean(newestKey());
      const handing = handsOver(own);
      const tookOn = (d) => (d.approver?.self ? d.approver.publicKey === b64(keys.device.publicKey) : d.approver?.deviceId === own.id);
      const waiting = actable().filter((d) => PENDING.includes(d.state)).map((d) => ({ ...d, mineToConfirm: tookOn(d), check: d.state !== "committed" && d.publicKey ? check(d) : null }));
      const pending = own && PENDING.includes(own.state) && !handing;
      const otherAccount = forOtherAccount();
      return {
        on: true,
        accountId: state.accountId,
        mine: own,
        holdsKey,
        handsOver: handing,
        otherAccount,
        canAsk: !own && !holdsKey && !otherAccount,
        // The hub knows this passkey's device, but the key is not on this page (a Home Screen app keeps its own storage): it asks again, approved by another phone.
        rekey: own?.state === "active" && own.kind === "phone" && !newestKey() && !otherAccount && others().some((d) => d.state === "active" && d.kind === "phone"),
        approverChanged: !handing && changed(own),
        confirmed: Boolean(pending && memo.get(`confirmed:${own.id}`)),
        // A new phone's code: the approver it pinned and its own key.
        code: pending && pinned(own) && memo.get("attempt")?.accountId ? E.safetyCode(raw(pinned(own)), keys.device.publicKey, memo.get("attempt").accountId) : null,
        waiting,
        // The approved devices the next key would leave out, by name: they must be approved again after it.
        unproven: holdsKey ? approvedOthers().filter((d) => !isProven(d)).map(({ id, name }) => ({ id, name })) : [],
        startRenewsKey: needsNamedKey() && waiting.some((d) => d.state === "committed" && !d.mine),
        // The device to act on: one this phone took on first, else the first still waiting for a Start.
        next: waiting.find((d) => d.mineToConfirm) || waiting.find((d) => d.state === "committed") || null,
        // Settings' list: every device with the key, one asking again included; a phone that holds it may remove any other.
        devices: state.devices.filter(approvedId).map((d) => ({ id: approvedId(d), asking: d.state !== "active", kind: d.kind, name: d.name, mine: d.mine, passkey: d.passkey || null, epoch: d.epoch, lastSeenAt: d.lastSeenAt || null, signedInAt: d.signedInAt || null, removable: holdsKey && !d.mine })),
        epoch: state.epoch,
      };
    }

    /** A revealed device's code, if its key is the one it committed to before this phone approved it; else mismatch. */
    function check(device) {
      const seen = memo.get(`commitment:${device.id}`);
      if (!seen || !E.checkKeyCommitment(seen, raw(device.publicKey), state.accountId)) return { mismatch: true };
      return { code: E.safetyCode(keys.device.publicKey, raw(device.publicKey), state.accountId) };
    }

    /** This phone asks a phone that has the key: a new key pair for this attempt, and its hash goes first. */
    const ask = ({ rekey = false } = {}) => {
      // What this page knew at the tap, not after the wait: a step before it may read what another tab got.
      const atTap = { epoch: newestKey()?.epoch, publicKey: keys && b64(keys.device.publicKey) };
      return turn(() => askStep(atTap, rekey));
    };

    async function askStep(atTap, rekey) {
      await ownAccountKeys();
      const accountKey = newestKey();
      const changedSinceTap = accountKey?.epoch !== atTap.epoch || b64(keys.device.publicKey) !== atTap.publicKey;
      // Another tab got this account's key meanwhile: a new request would replace the key pair it was given to.
      if (accountKey && changedSinceTap) return syncStep();
      keys = { ...keys, device: E.newDeviceKeyPair() };
      await store.save(keys);
      memo.set("attempt", { key: b64(keys.device.publicKey), deviceId: null, accountId: state.accountId });
      state = await api("POST", "/api/devices/commit", { commitment: E.keyCommitment(keys.device.publicKey, state.accountId), ...(rekey ? { rekey: true } : {}) });
      return view();
    }

    /** The new phone's own They match, for the request and code its screen showed: the key is opened only after this, and only from the pinned approver. */
    const confirmOwn = (id, code) => turn(async () => {
      await ownAccountKeys();
      const own = mine();
      if (!own || !pinned(own) || changed(own)) throw new Error("there is no code to confirm");
      if (own.id !== id || view().code !== code) throw new Error("the safety code changed since it was shown: compare the new one");
      memo.set(`confirmed:${own.id}`, pinned(own));
      if (own.state === "keyed") await open(own);
      return view();
    });

    /** Whether this phone's key is not proven to be this account's: it goes to no device then, on the hub's word alone. */
    const needsNamedKey = () => !KeyAccount.isNamedFor(keys, newestKey()?.epoch, state.accountId);

    /** Makes a key named for this account, for the device that waits. The passkey's own other page cannot: the hub does not list it as approved. */
    async function renewForStart(device) {
      if (device.mine) throw new Error("this page can't hand its key over yet: open Golemworks on your computer, wait until your golems show here, then tap Start again");
      await rotate({ isFirstNamed: true });
      if (needsNamedKey()) throw new Error("another key was made for this account just now: tap Start again");
    }

    /** Takes a committed device on: remembers its commitment first, so a key it reveals later must match it. send wraps the request (Face ID), for a Start that ends an approval. */
    const take = (id, send = (request) => request()) => send(() => turn(async () => {
      await ownAccountKeys();
      const waiting = () => actable().find((d) => d.id === id && d.state === "committed");
      if (!waiting()) throw new Error("that device is no longer waiting");
      if (needsNamedKey()) await renewForStart(waiting());
      const device = waiting();
      if (!device) throw new Error("that device must ask again: its request ended when this account's key was renewed");
      memo.set(`commitment:${id}`, device.commitment);
      // Its own passkey's request: the hub has no record of this page's key, so this page names it.
      state = await api("POST", `/api/devices/${encodeURIComponent(id)}/approve`, device.mine ? { publicKey: b64(keys.device.publicKey) } : undefined);
      return view();
    }));

    /** The approver's They match: the account key, boxed from this phone's key to the device's. send wraps the request (Face ID). */
    async function confirm(id, send = (request) => request()) {
      const ready = () => {
        const device = actable().find((d) => d.id === id && d.state === "revealed");
        if (!device) throw new Error("that device is not ready for the key");
        const { code, mismatch } = check(device);
        if (mismatch) throw new Error("its key does not match what it promised: tap They don't match");
        // Started by a page from before, or the key changed since.
        if (needsNamedKey()) throw new Error("this request can't get the key: tap They don't match, then ask again on the new device");
        return { device, code };
      };
      const compared = ready().code;
      await send(() => turn(async () => {
        await ownAccountKeys();
        const { device, code } = ready();
        // The code belongs to the two keys compared: either one changing since means nobody compared these.
        if (code !== compared) throw new Error("the safety code changed since it was shown: compare the new one");
        const { epoch, key } = newestKey();
        const publicKey = raw(device.publicKey);
        const boxed = b64(E.boxAccountKey(key, publicKey, keys.device, { epoch }));
        state = await api("POST", `/api/devices/${encodeURIComponent(id)}/key`, { boxed, epoch, holder: holderProof({ epoch, key }, publicKey) });
      }));
      memo.delete(`commitment:${id}`);
      return view();
    }

    /** They don't match, Not mine, or a new phone giving up: the waiting device is dropped. Through send (Face ID) where the list says confirmCancel. */
    const reject = (id, send = (request) => request()) => send(() => turn(async () => {
      const isOwn = mine()?.id === id;
      state = await api("DELETE", `/api/devices/${encodeURIComponent(id)}`);
      if (isOwn) memo.delete("attempt");
      memo.delete(`commitment:${id}`);
      memo.delete(`approver:${id}`);
      memo.delete(`confirmed:${id}`);
      return view();
    }));

    return { sync, view, ask, confirmOwn, take, confirm, reject, remove, reset, keys: () => keys };
  }

  function memoryMemo() {
    const map = new Map();
    return { get: (id) => map.get(id), set: (id, value) => map.set(id, value), delete: (id) => map.delete(id) };
  }

  // What a storage refused to write, one copy for every memo of it in this page.
  const heldInPage = new Map();

  /** What this phone saw and said while enrolling, kept across a reload: public keys, their hashes, and its own confirms. Storage that refuses a write (private mode) leaves it in memory for this page. */
  function localMemo(storage) {
    const read = () => {
      if (heldInPage.has(storage)) return { ...heldInPage.get(storage) };
      try {
        return JSON.parse(storage.getItem(MEMO) || "{}");
      } catch {
        return {};
      }
    };
    const write = (all) => {
      if (!heldInPage.has(storage)) {
        try {
          return void storage.setItem(MEMO, JSON.stringify(all));
        } catch {}
      }
      heldInPage.set(storage, all);
    };
    return {
      isLasting: () => !heldInPage.has(storage),
      get: (id) => read()[id],
      set: (id, value) => write({ ...read(), [id]: value }),
      delete: (id) => {
        const all = read();
        delete all[id];
        write(all);
      },
    };
  }

  /** The page's part: runs sync on each account change and shows one sheet for whatever needs this phone. */
  function mount({ api, h, showSheet, closeSheet, withFaceId, toast, skip = () => false, onReset = () => {}, homeScreen = () => true, sheetOpen = () => !document.getElementById("sheet")?.hidden, ownSheet = () => Boolean(document.querySelector("#sheet:not([hidden]) [data-enroll]")), sheetTitle = () => document.querySelector("#sheet:not([hidden]) #sheet-title")?.textContent ?? null, enrollment: given = null, onView = () => {} }) {
    // given: a ready enrollment (tests); the page makes its own from the phone's keys.
    let enrollment = given;
    let shown = "";
    let running = false;
    let again = false;
    let lastError = "";
    let acting = 0;
    let lostOpen = false; // the lost-device steps, open across the page's redraws
    // Devices this phone sent the key to: each says Approved once the hub lists it as holding the key, not before.
    const sentKey = new Map();

    async function ready() {
      if (enrollment) return enrollment;
      if (typeof GolemworksE2E === "undefined" || typeof sodium === "undefined") return null;
      const E = await GolemworksE2E.init();
      enrollment = create({ api, E, sodium, store: E.phoneKeyStore(), memo: localMemo(localStorage), turn: inTurnAcrossTabs() });
      return enrollment;
    }

    /** One sync at a time; an account change during one runs another after it, so no step is missed. */
    async function refresh() {
      // A computer's browser signs in strict and is no phone: it neither enrolls nor confirms.
      if (skip()) return;
      if (running) return void (again = true);
      running = true;
      try {
        do {
          again = false;
          const e = await ready();
          if (!e) return;
          const view = await e.sync();
          // A tap's request is still out: this read may predate it, so it must not reopen the sheet just closed (act() renders after).
          if (!acting) render(view);
          // The Fleet's approval line reads this view: the page redraws it once the phone's own state is known.
          onView(view);
          lastError = "";
        } while (again);
      } catch (error) {
        // The same failure on every account change shows once.
        if (error.message !== lastError) toast?.(`Device approval: ${error.message}`, true);
        lastError = error.message;
      } finally {
        running = false;
        replaces = null;
      }
    }

    // The title of the sheet Show the request was pressed in. A title, because a golem's chat draws its sheet anew on each change.
    let replaces = null;

    // A step's sheet, once closed, stays closed until the step changes, and it covers no other sheet but the one its button was pressed in.
    function once(key, children) {
      if (shown === key) return;
      if (sheetOpen() && !ownSheet()) {
        const pressedInThisSheet = replaces !== null && replaces === sheetTitle();
        if (!pressedInThisSheet) return;
        closeSheet();
      }
      shown = key;
      showSheet(children);
    }

    function quiet() {
      if (ownSheet()) closeSheet();
      shown = "";
    }

    const row = (...buttons) => h("div", { class: "row" }, buttons);
    const button = (text, run, { primary = false, danger = false, done } = {}) => h("button", { type: "button", class: [primary && "primary", danger && "danger-fill"].filter(Boolean).join(" "), onclick: () => act(run, done) }, text);
    const title = (text) => h("h2", { id: "sheet-title", "data-enroll": true }, text);

    /** Whether it takes Face ID is read at the tap: the sheet may be from before the request was sent the key. */
    async function drop({ id }) {
      const { mine, waiting = [] } = enrollment.view();
      const isSentKey = [mine, ...waiting].some((d) => d?.id === id && d.confirmCancel);
      return enrollment.reject(id, isSentKey ? withFaceId : undefined);
    }

    function render(view) {
      if (!view.on) return quiet();
      const own = view.mine;
      if (view.otherAccount) return once("other-account", [title(KeyAccount.OTHER_ACCOUNT.title), h("p", {}, KeyAccount.OTHER_ACCOUNT.text), row(h("button", { type: "button", class: "primary", onclick: closeSheet }, "OK"))]);
      if (view.rekey) {
        return once("rekey", [title("Approve this device again"), h("p", {}, "Mobile here is signed in, but this device's key isn't here: an app on the Home Screen keeps its own storage, apart from Safari. Ask, then approve it in Mobile on another device."), row(h("button", { type: "button", onclick: closeSheet }, "Not now"), button("Ask for approval", () => enrollment.ask({ rekey: true }), { primary: true }))]);
      }
      if (view.canAsk) {
        return once("ask", [title("Approve this device"), h("p", {}, "Mobile here needs approval from another device where you already use Mobile. Ask, then open Mobile there."), homeScreen() ? null : h("p", { class: "note" }, HOME_SCREEN), row(h("button", { type: "button", onclick: closeSheet }, "Not now"), button("Ask for approval", () => enrollment.ask(), { primary: true }))].filter(Boolean));
      }
      if (own && PENDING.includes(own.state) && !view.handsOver) {
        if (view.approverChanged) return once(`changed-${own.id}`, [title("Another device answered"), h("p", {}, "The answer came from a different device than the one you compared codes with. Nothing was taken."), row(button("Start over", () => drop(own).then(() => enrollment.ask()), { danger: true }))]);
        if (!view.code) return once(`wait-${own.id}`, [title("Waiting for your other device"), h("p", {}, "Open Mobile on another device you already use and tap Start there.")]);
        if (view.confirmed) return once(`sent-${own.id}`, [title("Waiting for your other device"), h("p", { class: "safety-code" }, showCode(view.code)), h("p", {}, "Tap They match in Mobile on your other device too.")]);
        return once(`code-${own.id}`, [
          title("Approve your new device"),
          h("p", {}, "Check the code matches on both screens."),
          h("p", { class: "safety-code" }, showCode(view.code)),
          h("p", {}, "Does Mobile on your other device show this same code?"),
          row(button("They don't match", () => drop(own), { danger: true }), button("They match", () => enrollment.confirmOwn(own.id, view.code), { primary: true })),
        ]);
      }
      if (own?.state === "active" && /^(code|sent)-/.test(shown)) {
        quiet();
        return void toast?.("Mobile here is approved");
      }
      for (const [id, name] of sentKey) {
        if ((view.devices || []).some((d) => d.id === id)) toast?.(`"${name}" is approved`);
        if (!(view.waiting || []).some((d) => d.id === id)) sentKey.delete(id);
      }
      const device = view.next;
      if (!device) return quiet();
      const what = device.kind === "workshop" ? `the computer "${device.name}"` : device.mine ? "Mobile on this device's Home Screen" : `a new device in Mobile ("${device.name}")`;
      if (device.state === "committed" && device.mine) {
        return once(`take-${device.id}`, [title("Your Home Screen app asks for the key"), h("p", {}, "Mobile on this device's Home Screen asks for the key this Safari page holds. Start only if you just tapped Ask for approval there; it takes over from this page."), row(button("Not mine", () => drop(device)), button("Start", () => enrollment.take(device.id), { primary: true }))]);
      }
      if (device.state === "committed") {
        return once(`take-${device.id}`, [title("A new device asks to join"), h("p", {}, `${cap(what)} asks to join your account. Start only if you just added it.`), ...(view.startRenewsKey ? approveAgainWords(view.unproven).map((words) => h("p", {}, words)) : []), row(button("Not mine", () => drop(device)), button("Start", () => enrollment.take(device.id, view.startRenewsKey ? withFaceId : undefined), { primary: true }))]);
      }
      if (device.state === "revealed" && device.check?.mismatch) {
        return once(`bad-${device.id}`, [title("This request changed: nothing was shared"), h("p", {}, "The device's code is not the one it promised, so nothing was sent. Start again from that device."), row(button("Drop it", () => drop(device), { danger: true }))]);
      }
      if (device.state === "revealed") {
        const where = device.kind === "workshop" ? `Golemworks on "${device.name}"` : "Mobile on the new device";
        return once(`confirm-${device.id}`, [
          title("Approve your new device"),
          h("p", {}, "Check the code matches on both screens."),
          h("p", { class: "safety-code" }, showCode(device.check.code)),
          h("p", {}, `Does ${where} show this same code? Then click They match there too: both screens must say so.`),
          row(button("They don't match", () => drop(device), { danger: true }), button("They match", () => enrollment.confirm(device.id, withFaceId).then((after) => (sentKey.set(device.id, device.name), after)), { primary: true })),
        ]);
      }
      // A computer waits for a click on the computer itself: send the person there, or the Fleet's empty board reads as a failed pairing.
      if (device.state === "keyed" && device.kind === "workshop") {
        return once(`keyed-${device.id}`, [title("Now finish on your computer"), h("p", {}, `In Golemworks on "${device.name}", click They match. Its overlord and golems show here once you do.`), row(button("Cancel", () => drop(device)), h("button", { type: "button", class: "primary", onclick: closeSheet }, "OK"))]);
      }
      const doing = device.state === "keyed" ? `Waiting for ${what} to confirm the code too.` : `Waiting for ${what} to answer.`;
      return once(`${device.state}-${device.id}`, [title("Waiting for the device"), h("p", {}, doing), row(button("Cancel", () => drop(device)))]);
    }

    /** What Remove costs the devices that stay: a sentence in a list, or none. */
    const lostApprovals = (removed) => approveAgainWords(enrollment.view().unproven.filter((d) => d.id !== removed.id));

    // Close first, then run: the tap's Face ID (withFaceId) starts before any await.
    function act(run, done) {
      shown = "";
      closeSheet();
      acting += 1;
      return run()
        .then((view) => (render(view || enrollment.view()), done && toast?.(done)))
        .catch((error) => toast?.(error.message, true))
        .finally(() => ((acting -= 1), refresh()));
    }

    const cap = (text) => text.charAt(0).toUpperCase() + text.slice(1);

    /** Settings' Your devices: the devices that hold the account key with when each was last seen, Remove for a lost one (the key changes after), and Lost all your devices? (Reset) when everything is lost. after() redraws the page; label: false when the group heading already says Your devices. */
    function panel(after = () => {}, { label = true } = {}) {
      const view = enrollment?.view();
      if (!view?.on) return null;
      const done = (text) => (toast?.(text), after());
      const fail = (error) => (toast?.(error.message, true), after());
      const removeOne = (d) => {
        if (d.kind !== "workshop") return removeSheet(d, { done, fail });
        if (!confirm(`Remove the computer "${d.name}" (it is unpaired and must be paired again)? It keeps what it already saw, but can't read anything new.${lostApprovals(d).map((words) => `\n\n${words}`).join("")}`)) return;
        return enrollment.remove(d.id, withFaceId).then(() => done(`Removed "${d.name}"`), fail);
      };
      const resetAll = () => {
        if (!confirm(view.otherAccount ? `${START_OVER} ${OTHER_KEY_LOST}` : START_OVER)) return;
        return enrollment.reset(withFaceId).then(() => (onReset(), done("Started over: approve each computer and Mobile device as it asks, checking the code matches on both screens")), fail);
      };
      return h("div", { class: "stack", "data-devices": true }, [
        label ? h("span", { class: "rank-name" }, "Your devices") : null,
        h("ul", { class: "list" }, view.devices.map((d) => h("li", {}, [
          h("div", { class: "grow" }, [h("span", { class: "rank-name" }, d.name), h("span", { class: "note" }, [d.kind === "workshop" ? "Computer" : "Mobile", d.mine ? "this device" : null, d.asking ? "asking for approval again" : null, d.lastSeenAt ? `last seen ${seen(d.lastSeenAt)}` : d.signedInAt ? `signed in ${seen(d.signedInAt)}` : null].filter(Boolean).join(" · "))]),
          d.removable ? h("button", { type: "button", class: "small danger", busy: { label: "Removing…", key: `device:${d.id}` }, onclick: () => removeOne(d) }, "Remove") : null,
        ]))),
        h("div", { class: "row" }, [h("span", { class: "note grow" }, "Lost all your devices?"), h("button", { type: "button", class: "small danger", busy: { label: "Starting over…", key: "devices-reset" }, onclick: resetAll }, "Start over")]),
        h("details", { class: "lost-steps", open: lostOpen, ontoggle: (event) => (lostOpen = event.target.open) }, [
          h("summary", {}, "Lost your only approved device?"),
          h("ol", {}, LOST_STEPS.map((step) => h("li", {}, step))),
          h("p", { class: "note" }, "No passkey on any device you still have? Contact Golemworks."),
        ]),
      ]);
    }

    /** Remove for a phone: its passkey goes too unless the person keeps it, and the note says what each choice leaves the phone able to do. One that must stay (the asker's own, or the last) says how to end it: never by adding one here, where the password manager holds it already and refuses. */
    function removeSheet(d, { done, fail }) {
      const words = removeWords(d);
      const box = words.choice ? h("input", { type: "checkbox", checked: true, "data-remove-passkey": true, onchange: () => (note.textContent = box.checked ? words.gone : words.kept) }) : null;
      const note = h("p", { class: "note" }, words.choice ? words.gone : words.kept);
      const removeNow = () => {
        const passkey = Boolean(box?.checked);
        const over = (then) => (value) => (closeSheet(), then(value));
        return enrollment.remove(d.id, withFaceId, { passkey }).then(
          over((after) => (passkey && !after.passkeyRemoved ? fail(new Error(`Removed "${d.name}", but not its passkey: remove that under Passkeys`)) : done(`Removed "${d.name}"${passkey ? " and its passkey" : ""}`))),
          over(fail),
        );
      };
      showSheet([
        h("h2", { id: "sheet-title" }, `Remove "${d.name}"?`),
        h("p", {}, "It keeps what it already saw, but can't read anything new."),
        ...lostApprovals(d).map((words) => h("p", {}, words)),
        box ? h("label", { class: "check-row" }, [box, h("span", {}, "Also remove the passkey it signs in with")]) : null,
        words.kept ? note : null,
        row(h("button", { type: "button", onclick: closeSheet }, "Cancel"), h("button", { type: "button", class: "danger", busy: { label: "Removing…", key: `device:${d.id}` }, onclick: removeNow }, "Remove")),
      ].filter(Boolean));
    }
    /** The Fleet's Ask for approval. Pressed late, once this device was approved or has asked, it shows where that stands: another ask would replace the key it holds. */
    function ask() {
      const { canAsk, rekey } = enrollment?.view() || {};
      if (!canAsk && !rekey) return reopen();
      return act(() => enrollment.ask(rekey ? { rekey: true } : {}));
    }
    function reopen() {
      shown = "";
      replaces = sheetTitle();
      return refresh();
    }

    // view: Settings' steps and the banner read where enrollment stands; reopen: the banner's Continue, or Show the request in another sheet, shows the current step's sheet again.
    return { refresh, panel, view: () => enrollment?.view() || null, reopen, ask };
  }

  /** When a device was last seen, in a few words: just now, minutes, hours, then the date. */
  function seen(iso, now = Date.now()) {
    const minutes = Math.round((now - Date.parse(iso)) / 60000);
    if (!(minutes >= 0)) return "just now";
    if (minutes < 2) return "just now";
    if (minutes < 60) return `${minutes} minutes ago`;
    if (minutes < 48 * 60) return `${Math.round(minutes / 60)} hour${Math.round(minutes / 60) === 1 ? "" : "s"} ago`;
    return new Date(iso).toLocaleDateString([], { month: "short", day: "numeric" });
  }

  /** Names the approved devices a new account key leaves out, as one sentence in a list, or none. */
  function approveAgainWords(devices) {
    if (!devices.length) return [];
    const names = devices.map((d) => `"${d.name}"`);
    const all = names.length === 1 ? names[0] : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
    const why = names.length === 1 ? "it runs an older Golemworks" : "they run an older Golemworks";
    return [`${all} must be approved again after this, because ${why}.`];
  }

  /** Remove's words for a phone's passkey (its `passkey` in the hub's list): choice, whether it may go; gone and kept, what the phone can do after each. No words when it has none left, or a hub that does not say. */
  function removeWords({ name, passkey }) {
    const can = `"${name}" can still sign in. From there it can start your account over, which ends every approval and clears what the hub keeps, and it can remove your passkeys.`;
    if (passkey === "yes") return { choice: true, gone: "It is signed out and can't sign in with that passkey again. If another of your devices uses the same passkey, it is signed out too: sign in there with another passkey, or if it has none, use Invite a device.", kept: `The passkey stays: ${can}` };
    if (passkey === "here" || passkey === "last") return { choice: false, gone: "", kept: `Its passkey stays, because ${passkey === "here" ? "you signed in here with the same one" : "it is the only one on your account"}: ${can}${passkey === "here" ? " To remove it too, sign in with another passkey and remove it there. No other passkey?" : ""} Take "${name}" off your password manager, then contact Golemworks.` };
    return { choice: false, gone: "", kept: "" };
  }

  // The order that gets an account back from one new phone (the guide's "Lost phone" has the same steps).
  const LOST_STEPS = [
    "Sign in to Mobile on your new device with a passkey the lost device doesn't have. If your only one came along through your password manager, stop here: take the lost device off that password manager, then contact Golemworks.",
    "Under Passkeys, remove the lost device's passkey. The lost device is signed out.",
    "Press Start over. What the hub keeps is cleared, and a task made only on Mobile is lost. Your computers keep theirs.",
    "Approve each computer again, checking that both codes match.",
  ];

  // Shown on a browser page that is not approved: the Home Screen app keeps its own key.
  const HOME_SCREEN = "Is Golemworks on your Home Screen already? Open it there instead: it is separate from this browser page, and may be approved.";

  // What Start over loses, plainly: only what this account's devices could read goes; tasks come back from a computer.
  const START_OVER = "Start over? Your hub forgets every device and what only they could read: the feed, history and messages it holds. Tasks come back from your computers once one is approved again; a task made only on Mobile is lost. Then approve each computer and Mobile device again, checking the code matches on both screens.";

  const OTHER_KEY_LOST = "This browser also forgets the other account's key: that account must approve this browser again.";

  const longDay = (iso) => new Date(iso).toLocaleDateString([], { year: "numeric", month: "short", day: "numeric" });

  const SET_UP = "Encryption is off. Set it up to lock everything the hub keeps; Mobile makes the key on this device, then each workshop confirms by safety code.";

  /** Settings' plain words for the account's encryption (GET /api/feed encryption) and which buttons it offers; phone: Set up, Stop requiring and Delete are the phone's (the hub refuses a desktop). Null from a hub that does not say. */
  function status(enc, { day = longDay, phone = false } = {}) {
    if (!enc || typeof enc !== "object") return null;
    const required = enc.state === "required";
    const ready = enc.ready?.ok === true;
    const missing = (Array.isArray(enc.ready?.missing) ? enc.ready.missing : []).filter((m) => m && typeof m.name === "string");
    const off = !required && enc.state !== "on";
    let line = off && phone ? SET_UP : "Encryption is off.";
    if (required) line = "Encryption is required: the hub refuses anything unencrypted.";
    else if (enc.state === "on") {
      line = "Encryption is on; the hub still accepts unencrypted writes until you require it.";
      if (!ready) line += missing.length ? ` Not ready to require yet: ${missing.map((m) => (m.why ? `${m.name} ${m.why}` : m.name)).join("; ")}.` : " Not ready to require yet.";
    }
    let held = null;
    // Off: nothing is held for deletion to act on, so no line and no button.
    if (!off && enc.held && typeof enc.held === "object") {
      const items = Number.isInteger(enc.held.items) && enc.held.items > 0 ? enc.held.items : 0;
      const since = typeof enc.held.since === "string" && !Number.isNaN(Date.parse(enc.held.since)) ? ` since ${day(enc.held.since)}` : "";
      const copies = `${items} unencrypted ${items === 1 ? "copy is" : "copies are"} held for deletion${since}`;
      // The hub's older single-account backup file (hub.json) also holds plaintext until this deletes it.
      if (items && enc.held.backup) held = `${copies}, with an older unencrypted backup file of the hub.`;
      else if (items) held = `${copies}.`;
      else if (enc.held.backup) held = "An older unencrypted backup file of the hub is held for deletion.";
    }
    return { state: required ? "required" : off ? "off" : "on", line, canRequire: enc.state === "on" && ready, canStop: required && phone, canSetUp: off && phone, held, canDelete: Boolean(held) && phone };
  }

  /** A required account's held plaintext (enc.held), in plain words: how many older copies the hub still holds and since when; null when none. */
  function older(enc, { day = longDay } = {}) {
    const held = enc && typeof enc.held === "object" ? enc.held : null;
    if (!held) return null;
    const items = Number.isInteger(held.items) && held.items > 0 ? held.items : 0;
    const since = typeof held.since === "string" && !Number.isNaN(Date.parse(held.since)) ? ` from before ${day(held.since)}` : "";
    const copies = items ? `${items} older ${items === 1 ? "copy" : "copies"}${since}` : "";
    if (copies && held.backup) return `The hub still holds ${copies}, and an older backup file.`;
    if (copies) return `The hub still holds ${copies}.`;
    return held.backup ? "The hub still holds an older backup file." : null;
  }

  /** What this device itself still needs before anything can show, for the Fleet: a title, the words and its button (ask: asks for approval; else shows the request again). Null once it holds the key. */
  function ownNote(view) {
    if (!view?.on || view.holdsKey || view.handsOver) return null;
    if (view.otherAccount) return { own: true, otherAccount: true, ...KeyAccount.OTHER_ACCOUNT };
    if (view.rekey) {
      const text = "You are signed in, but your golems stay hidden: the key that opens them isn't on this page. Ask, then open Golemworks on another device you use and tap Start.";
      return { own: true, ask: true, title: "This device needs approving again", text };
    }
    if (view.canAsk) {
      // With no approved device there is none to ask: this one is about to be the first.
      if (!view.devices?.length) return null;
      const text = "You are signed in, but your golems stay hidden until a device you already use approves this one. Ask, then open Golemworks there and tap Start.";
      return { own: true, ask: true, title: "This device is not approved yet", text };
    }
    if (!PENDING.includes(view.mine?.state)) return null;
    if (view.approverChanged) {
      const text = "The answer came from a different device than the one you compared codes with. Nothing was taken. Show the request to start over.";
      return { own: true, ask: false, title: "Another device answered", text };
    }
    return { own: true, ask: false, title: "This device is waiting for approval", text: `${nextStep(view)} Your golems show here once it is approved.` };
  }

  /** Where a request this device has made stands, as what to do next. */
  function nextStep(view) {
    if (view.confirmed) return "Tap They match in Mobile on your other device too.";
    if (view.code) return "Check that this device and the other one show the same code.";
    return "Open Golemworks on a device you already use and tap Start.";
  }

  /** The Fleet's note in a computer's browser, which never gets the key: "is starting" would never come true there. desktopMode: a phone or tablet that asks for desktop sites. */
  function browserNote(desktopMode) {
    const text = desktopMode
      ? "It asks for desktop sites. Turn off Request Desktop Website (in Safari, the aA menu), then sign out in Settings > Account and sign in again."
      : "They show in Mobile on a device you approved, and in the Golemworks app on your computer.";
    return { own: true, browser: true, setUp: !desktopMode, title: "This browser can't show your golems", text };
  }

  /** Why a computer's browser sends nothing in an encrypted account, and where it can be sent from. */
  function cannotSend(desktopMode) {
    if (desktopMode) return "This browser asks for desktop sites, so it can't send. Turn off Request Desktop Website (in Safari, the aA menu), then sign out in Settings > Account and sign in again.";
    return "This browser can't send to an encrypted account. Use Mobile on a device you approved, or the Golemworks app on your computer.";
  }

  /** The Fleet's line when no overlord shows because a computer is not approved yet (a required account takes nothing from it): what is left and where, so a tester does not read it as a failed pairing. feed: GET /api/feed; view: this phone's enrollment view, or null on the desktop. strict: a computer's browser; desktopMode: a tablet's or phone's that asks for desktop sites. What this device itself still needs comes first (ownNote). Null when nothing waits. */
  function fleetNote(feed, view = null, { strict = false, desktopMode = false } = {}) {
    if (feed?.encryption?.state !== "required") return null;
    const own = ownNote(view);
    if (own) return own;
    const keyless = (feed.workshops || []).filter((w) => w.holdsKey === false);
    // Devices carry no workshop id, only its name: the computer mid-request first, then one that is online.
    const requested = (w) => (view?.waiting || []).find((d) => d.kind === "workshop" && d.name === w.name);
    const shop = keyless.find(requested) || keyless.find((w) => w.online) || keyless[0];
    if (!shop) return strict ? browserNote(desktopMode) : null;
    const name = `"${shop.name}"`;
    const device = requested(shop);
    if (device?.state === "keyed") return { text: `${device.mineToConfirm ? "You tapped They match here. " : ""}To finish, click They match in Golemworks on ${name}: its overlord and golems show here after that.`, phone: false };
    if (device && device.id === view.next?.id) return { text: `${name} asks to join your account: approve it here to see its overlord and golems.`, phone: true };
    if (device) return { text: `${name} is being approved from your other device. Finish there, then click They match in Golemworks on ${name}.`, phone: false };
    return { text: `${name} isn't approved yet, so nothing from it shows here. Open Golemworks on that computer and approve it there (Settings > Account); Mobile then asks you to check the code.`, phone: false };
  }

  return { create, inTurnAcrossTabs, NEW_KEYS, mount, showCode, localMemo, status, seen, older, ownNote, cannotSend, fleetNote, START_OVER, OTHER_KEY_LOST, HOME_SCREEN };
});
