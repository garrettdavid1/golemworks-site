// Encryption devices on the phone (README "Encryption devices"): this phone's key pair, the account key, confirming devices by safety code.
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.Enroll = api;
})(typeof self !== "undefined" ? self : this, () => {
  const KeyAccount = typeof require === "function" ? require("./key-account.js") : self.KeyAccount;
  const DeviceList = typeof require === "function" ? require("./device-list.js") : self.DeviceList;
  const Removals = typeof require === "function" ? require("./removals.js") : self.Removals;
  const RemoveDevice = typeof require === "function" ? require("./remove-device.js") : self.RemoveDevice;
  // Read these names now, so that this page stops here if a script did not load. Without the removals it could send messages under a key that a removed device has.
  const { isDeviceList } = DeviceList;
  const { create: createRemovals } = Removals;
  const { inWords } = RemoveDevice;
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
  const TAKEN_OVER_ERROR = "another page of this device took over its approval, so this one can't make the new key: ask for approval again here";
  const TOO_MANY_KEYS = "the hub listed too many keys for what was removed, so a new key can't end it. Press Start over under Settings > Account";
  const NOT_LISTED = "the hub does not list this device as approved, so it can't make the new key";
  // Another device may make the next key first. This phone then tries again, up to this many times in all.
  const MAX_TRIES = 3;
  const BEHIND_GIVES_NO_KEY = "this device doesn't have your account's newest key, so it can't approve another one. Approve it from another device you use";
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
        if (!isDeviceList(list)) throw new Error("the hub's answer could not be read. Try again");
        // A computer is never this phone, even if the hub's list says so.
        for (const device of list.devices || []) if (device.kind === "workshop") device.mine = false;
        return list;
      } finally {
        clearTimeout(timer);
      }
    };
  }

  /** The enrollment of one phone, without anything that the page draws. */
  function create({
    // The page's fetch.
    api: request,
    // GolemworksE2E after init().
    E,
    sodium,
    // E.phoneKeyStore().
    store,
    // What this phone saved about earlier steps.
    memo = memoryMemo(),
    // Runs one step at a time, so that two can't change the keys at once.
    turn = inTurn(),
    answerMs = ANSWER_MS,
    // Returns the account the page shows. The page shows Your devices only for that account.
    pageAccount = null,
  }) {
    const api = answeredInTime(request, answerMs);
    const b64 = (bytes) => sodium.to_base64(bytes);
    const raw = (text) => sodium.from_base64(text);
    let keys = null;
    let state = null;
    // Whether the first sync is running or over. While it runs, the page can't know which devices are listed, so it does not repeat a removal that the person was already told about.
    const firstSync = { isRunning: false, isOver: false };
    const removals = createRemovals({
      memo,
      removableDevices: () => ({
        accountId: state?.accountId,
        devices: state?.on && holdsKeyNow() ? approvedOthers() : [],
        isOnPage: !pageAccount || pageAccount() === state?.accountId,
      }),
      isAwaitingFirstList: () => firstSync.isRunning,
    });
    // Every approved device this page has shown, with every public key the hub listed for it. A tap on Remove covers all of those public keys.
    const shownDevices = new Map();
    const shownDeviceKey = (id) => JSON.stringify([state?.accountId, id]);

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

    /** Saves a key for this epoch, then reads all keys back with the account each belongs to. This browser holds one key for each epoch, so this throws instead of replacing a key that may belong to another account. */
    async function keep(epoch, key, {
      // Whether the key surely belongs to this account. The account is then saved with it.
      named = true,
      // Whether this device made the key. The key is then written down under NEW_KEYS first, and is not used until the hub takes it. Any other key deletes that note for this epoch.
      made = false,
    } = {}) {
      const heldKey = inUse().accountKeys[epoch];
      const isReplaced = heldKey && b64(heldKey) !== b64(key);
      if (isReplaced && !KeyAccount.isNamedFor(keys, epoch, state.accountId)) throw KeyAccount.otherAccount();
      if (made) noteMade(epoch);
      // A key that could not be saved is not held: what this page sends reads the saved ones.
      const withKey = { ...keys, accountKeys: { ...keys.accountKeys, [epoch]: key } };
      await store.save(withKey, named ? { [epoch]: state.accountId } : {});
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

    const mine = () => state?.devices?.find((d) => d.mine) || null;
    const others = () => (state?.devices || []).filter((d) => !d.mine);
    // The hub's record for this passkey is this page only while it carries this page's key: Safari and its Home Screen app share the passkey but not their keys.
    const isThisPage = (own) => Boolean(own && keys && (!own.publicKey || own.publicKey === b64(keys.device.publicKey)));
    // Whether another page of the same passkey, such as the Home Screen app, was approved later and took over this device's entry in the list.
    const isTakenOver = () => mine()?.state === "active" && !isThisPage(mine());
    // This page holds the key while its passkey's other page (the Home Screen app) asks for it: this page approves that request.
    const handsOver = (own) => Boolean(own && own.kind === "phone" && PENDING.includes(own.state) && newestKey() && !ours(own));
    // Whether this page is the one that compares codes with a waiting device.
    const comparesCodesWith = (d) => (d.approver?.self ? d.approver.publicKey === b64(keys.device.publicKey) : d.approver?.deviceId === mine()?.id);
    // The waiting devices this page may act on: others' when it holds the key, or its own passkey's request when it hands the key over.
    const actable = () => {
      const own = mine();
      if (own?.state === "active" && isThisPage(own) && newestKey()) return others();
      return handsOver(own) ? [own] : [];
    };
    const inUse = () => KeyAccount.withoutUntaken(keys, madeHere(), state);
    const newestKey = () => KeyAccount.newestFor(inUse(), state?.accountId);
    const forOtherAccount = () => KeyAccount.holdsOnlyOthers(inUse(), state?.accountId);
    /** Whether the account's newest key is missing here, by the list and the keys in memory. Another tab may have saved that key since: sure only once the saved keys were read after the list. */
    const lacksNewestKey = () => KeyAccount.isBehind(inUse(), state, state?.accountId);
    /** The same, with no Start over that lets this phone make a new key. Its old key must then not become the account's again. */
    const holdsOnlyAnOldKey = () => lacksNewestKey() && !(state.floor > newestKey().epoch);
    // What the last sync found, once it had read the saved keys after the list. The page goes by this, so that it never says "can't send" while a sync is still about to take the newer key.
    const lastSync = { lackedNewestKey: false, epochNotTaken: null };
    /** The epoch of the newer key that waits on the hub for this phone, or null. */
    const waitingKeyEpoch = () => (state?.on && KeyAccount.isNewerKeyWaiting(inUse(), state, state.accountId) ? KeyAccount.approvedRecord(state).rotation.epoch : null);
    /** Whether a newer key still waits that the last sync could not take. */
    const couldNotTakeNewerKey = () => lastSync.epochNotTaken !== null && waitingKeyEpoch() === lastSync.epochNotTaken;
    /** Whether the page says that this phone can't send: the newest key is missing here, or waits and could not be taken. */
    const isBehind = () => (lastSync.lackedNewestKey && lacksNewestKey()) || couldNotTakeNewerKey();
    /** For approving another device. This goes by the list as it is now, also before a sync has ended. */
    function refuseWhileBehind() {
      if (lacksNewestKey() || couldNotTakeNewerKey()) throw new Error(BEHIND_GIVES_NO_KEY);
    }
    /** Once the hub's list shows this device stored a key it made, that key is in use for good, whatever a later list says. */
    const noteTaken = () => {
      for (const [epoch, note] of Object.entries(madeHere())) {
        if (!KeyAccount.isTaken(epoch, note, state)) continue;
        dropNote(epoch);
        if (note.to) removals.finishWithNewKey(Object.values(note.to), note.accountId);
      }
    };
    /** Forgets who was sent the keys made so far. A key made before a removal can't finish it, because the removed device may have been given that key. */
    const forgetRecipients = () => {
      const notes = Object.entries(madeHere()).map(([epoch, note]) => [epoch, { ...note, to: null }]);
      if (notes.length) memo.set(NEW_KEYS, Object.fromEntries(notes));
    };
    // The approver this phone revealed its key to, pinned at that moment: the key may come from it alone.
    const pinned = (own) => (own ? memo.get(`approver:${own.id}`) : null);
    /** Whether the person tapped They match for exactly this request. The id alone is not enough, because the hub chooses the ids. The tap stops counting when the device that approved was removed here. */
    function isConfirmed(own) {
      const match = memo.get(`confirmed:${own.id}`);
      const isForThisRequest = Boolean(match) && match.approver === pinned(own) && match.publicKey === b64(keys.device.publicKey);
      return isForThisRequest && !removals.isRemoved(match.approver);
    }
    /** Forgets this phone's last request, so that a later request can't use what was saved for it. */
    function forgetRequest() {
      const attempt = memo.get("attempt");
      if (!attempt) return;
      memo.delete(`approver:${attempt.deviceId}`);
      memo.delete(`confirmed:${attempt.deviceId}`);
      memo.delete("attempt");
    }
    // This attempt's key (new at each ask), the one request it is revealed for, and its account id: a hub that saw the key, or changes the id later, cannot search for a matching code.
    const ours = (own) => {
      const attempt = memo.get("attempt");
      return Boolean(attempt && keys && attempt.key === b64(keys.device.publicKey) && attempt.accountId === state.accountId && (!attempt.deviceId || attempt.deviceId === own.id));
    };
    const changed = (own) => Boolean(own && ((own.approver && pinned(own) && own.approver.publicKey !== pinned(own)) || (own.state !== "committed" && own.state !== "active" && !ours(own))));

    /** Brings this phone one step on; it never asks to join on its own (ask() is a tap), so a dropped request is not repeated. */
    async function sync() {
      firstSync.isRunning = !firstSync.isOver;
      try {
        return await turn(syncStep);
      } finally {
        Object.assign(firstSync, { isRunning: false, isOver: true });
      }
    }

    async function syncStep() {
      try {
        await bringOn();
      } finally {
        lastSync.epochNotTaken = waitingKeyEpoch();
      }
      return view();
    }

    async function bringOn() {
      state = await api("GET", "/api/devices");
      if (state.on) {
        noteTaken();
        await readAgain();
      }
      lastSync.lackedNewestKey = state.on && lacksNewestKey();
      compareRemovals({ isNewList: true });
      if (!state.on || forOtherAccount()) return;
      const publicKey = b64(keys.device.publicKey);
      let own = mine();
      if (!own && !state.devices.some((d) => d.state === "active") && !holdsOnlyAnOldKey()) {
        // A key this phone already holds is never replaced: a hub that hides or lost its devices gets this one back, sealed. After Reset encryption (a floor), the new key starts above every older epoch.
        const newest = newestKey();
        const { accountId } = state;
        const heldBefore = newest && !(state.floor > newest.epoch);
        const held = heldBefore ? newest : { epoch: state.floor || 1, key: E.newAccountKey() };
        // A key from before is not named here: the hub's word does not say whose it is.
        if (!heldBefore) {
          if (isEpochOrNewerInUse(held.epoch)) throw KeyAccount.otherAccount();
          await keep(held.epoch, held.key);
        }
        state = await api("POST", "/api/devices/first", { publicKey, sealed: b64(E.sealAccountKey(held.key, keys.device.publicKey, { epoch: held.epoch })), epoch: held.epoch });
        if (!heldBefore) removals.clearAccount(accountId);
      }
      own = mine();
      if (own?.state === "approving" && !changed(own)) {
        if (!pinned(own)) memo.set(`approver:${own.id}`, own.approver.publicKey);
        memo.set("attempt", { ...memo.get("attempt"), deviceId: own.id });
        state = await api("POST", "/api/devices/reveal", { publicKey });
      }
      own = mine();
      if (own?.state === "keyed" && !changed(own) && isConfirmed(own)) await open(own);
      // This phone is approved now, so its request is over, even if the answer to the last step was lost.
      if (holdsKeyNow()) forgetRequest();
      own = mine();
      if (own?.state === "active" && isThisPage(own) && own.rotation) await takeRotation(own.rotation);
      // A device left and no phone has made the next epoch yet: this one does (any phone that holds the key).
      // This phone waits while the list has devices that were approved after a removal, because a new key would end their approval. The sheet for the unfinished removal names them, and the person makes the key there.
      const isThisPageApproved = mine()?.state === "active" && isThisPage(mine());
      const cannotCatchUp = lacksNewestKey() && hasNewerHolder();
      const canMakeNextKey = isThisPageApproved && newestKey() && hubKeepsProofs() && !cannotCatchUp;
      if (state.rotationDue && canMakeNextKey && !approvedSinceRemoval().length) await rotate();
      await proveSelf();
    }

    /** Opens a new key that another phone made. The sender proves who it is with the newest key that this phone held before. If this phone already holds a different key for the epoch, the new one is refused. */
    function openRotation({ epoch, boxed, proofs }) {
      const before = Object.fromEntries(Object.entries(KeyAccount.keysFor(inUse(), state.accountId)).filter(([n]) => Number(n) < epoch));
      const newest = Math.max(...Object.keys(before).map(Number));
      const from = E.checkRotationProof(before, proofs?.[newest], { accountId: state.accountId, epoch });
      if (removals.isRemoved(b64(from))) throw new Error("the new key came from a device that was removed");
      const adk = E.openBoxedAccountKey(raw(boxed), from, keys.device, { epoch });
      const held = inUse().accountKeys[epoch];
      if (held && b64(held) !== b64(adk)) throw Object.assign(new Error(`two different account keys arrived for epoch ${epoch}: a removed device may be acting through the hub; use Settings > Account > Lost all your devices?`), { code: "two-keys" });
      return { adk, isAlreadyHeld: Boolean(held), named: KeyAccount.isNamedFor(keys, newest, state.accountId) };
    }

    /** Opens a new key that another phone made, or returns null to skip it. While this phone must make its own key after a removal, it skips a key that does not open or that a removed device sent. Otherwise the hub could block the removal by offering such a key. A phone that is behind skips it too: the sender's proof is under the key this phone lost. */
    function openOrSkip(rotation) {
      try {
        return openRotation(rotation);
      } catch (error) {
        const isSenderUnknown = lacksNewestKey() && error.code !== "two-keys";
        if (removals.neededKeyFor(state.accountId) || isSenderUnknown) return null;
        throw error;
      }
    }

    /** Takes a new key that another phone made, and stores it sealed on the hub. Returns false when the key was skipped. */
    async function takeRotation(rotation) {
      const opened = openOrSkip(rotation);
      if (!opened) return false;
      const { epoch } = rotation;
      const { adk, isAlreadyHeld, named } = opened;
      if (!isAlreadyHeld) await keep(epoch, adk, { named });
      state = await api("POST", "/api/devices/rotated", { sealed: b64(E.sealAccountKey(adk, keys.device.publicKey, { epoch })), epoch });
      return true;
    }

    /** A proof under this key that a public key belongs to a device holding it. The hub has no key, so it can make none. */
    const holderProof = ({ epoch, key }, publicKey) => E.holderProof(key, { accountId: state.accountId, epoch, publicKey });

    /** The proof that this phone makes for a device when it sends it the key. given: true says that the sender made the proof, so it does not show that the device received the key. */
    const sentKeyProof = ({ epoch, key }, publicKey) => E.encryptRecord(key, proofAddress(publicKey), { given: true }, { epoch, seq: 1 });
    const proofAddress = (publicKey) => ({ accountId: state.accountId, workshopId: "*", kind: "key-holder", id: b64(publicKey) });

    /** Reads the proof that the hub lists for a device. Returns null when there is none that this phone's newest key opens. */
    function proofBody(device) {
      const newest = newestKey();
      if (!newest || !device.publicKey) return null;
      try {
        return E.decryptRecord({ [newest.epoch]: newest.key }, proofAddress(raw(device.publicKey)), device.holder).body || {};
      } catch {
        // There is no proof, it is under another key, or the public key is not valid.
        return null;
      }
    }

    /** Whether a device holds this phone's newest key or was sent it. */
    const hasKeyProof = (device) => proofBody(device) !== null;
    /** Whether the device made its proof itself, which shows that it has the key. */
    const hasProvenItself = (device) => hasKeyProof(device) && proofBody(device).given !== true;

    /** Whether the hub keeps proofs: one from before them lists none, not even an empty one. */
    const hubKeepsProofs = () => Boolean(mine() && "holder" in mine());

    /** Proves to the account's other phones, once for each key, that this phone holds it. A phone approved before proofs existed has none, and a phone that was sent the key has only the sender's proof. */
    async function proveSelf() {
      const own = mine();
      const newest = newestKey();
      const holdsIt = own?.state === "active" && isThisPage(own) && newest && own.sealed?.epoch === newest.epoch;
      if (!holdsIt || !hubKeepsProofs() || hasProvenItself(own)) return;
      state = await api("POST", "/api/devices/holder", { proof: holderProof(newest, keys.device.publicKey) });
    }

    /** Makes the next account key and sends it to every device that may get it (getsNextKey). The other devices lose their approval, because the hub could have added them itself. */
    async function rotate({
      // Whether this is the first key that surely belongs to this account, so that it names the account.
      isFirstNamed = false,
    } = {}) {
      const { accountId } = state;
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
      // If another phone's key is still offered here, this phone skipped it (openOrSkip). The devices that took it then hold a newer key, but that must not stop the removal. They must ask for approval again.
      if (!isOfferSkipped()) refuseNewerHolder(listed, previous.epoch);
      const remaining = listed.filter(getsNextKey);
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
        removals.finishWithNewKey(remaining.map((d) => d.publicKey), accountId);
      } catch (error) {
        const holdsNextKey = await settleNextKey(epoch);
        if (!holdsNextKey || state.rotationDue) throw error;
      }
    }

    const isOfferSkipped = () => Boolean(removals.neededKeyFor(state.accountId) && mine()?.rotation);

    /** Whether a device gets the next key. It must hold the newest key or have been sent it, and no removal may rule it out (removals.js). */
    const getsNextKey = (device) => hasKeyProof(device) && removals.mayGetNextKey(device.publicKey, state.accountId);

    /** The devices that were approved elsewhere after the tap on Remove. The person was not told that they stay, so the new key leaves them out. */
    const approvedSinceRemoval = () => approvedOthers().filter((d) => hasKeyProof(d) && !getsNextKey(d) && !removals.isRemoved(d.publicKey));

    /** Throws when the hub does not list this device, when another page of it took over its approval, or when the list or every key here is for another account. */
    async function checkThisPageMayMakeKey(accountId) {
      // A sync after the removal may have brought the list of another account.
      if (state.accountId !== accountId) throw new Error(NO_NEW_KEY);
      // Another tab may have made a key meanwhile, so read the keys again.
      await ownAccountKeys();
      if (!mine()) throw new Error(NOT_LISTED);
      if (isTakenOver()) throw new Error(TAKEN_OVER_ERROR);
    }

    /** Makes the new key that this account needs after a removal. A key from another phone is not enough, because this phone can't tell which devices got it. */
    async function makeNeededKey(accountId) {
      const neededKey = () => removals.neededKeyFor(accountId);
      for (let tries = 1; neededKey(); tries += 1) {
        await checkThisPageMayMakeKey(accountId);
        // An earlier try already made the new key, but this removal has too many public keys to finish. Another key would not help, and a computer that is off could miss one of the two.
        if (neededKey()?.isNewKeyMade) throw new Error(TOO_MANY_KEYS);
        try {
          await rotate();
        } catch (error) {
          const hasAnotherMadeItFirst = error.status === 409;
          if (!hasAnotherMadeItFirst || tries >= MAX_TRIES) throw error;
        }
        // This try made the key, but a removal with too many public keys can't finish.
        if (neededKey()?.isNewKeyMade) throw new Error(TOO_MANY_KEYS);
        if (neededKey() && tries >= MAX_TRIES) throw new Error("another device keeps making a new key first. Try again");
      }
    }

    /** A hub that names a lower epoch than the real one must not make this phone overwrite a key it uses. A key the hub never took is not in use. */
    function refuseEpochInUse(epoch) {
      if (isEpochOrNewerInUse(epoch)) throw new Error(`the hub says the account key is epoch ${state.epoch}, but this device holds a newer one; use Settings > Account > Lost all your devices?`);
    }

    const isEpochOrNewerInUse = (epoch) => Object.keys(inUse().accountKeys).some((heldEpoch) => Number(heldEpoch) >= epoch);

    /** Throws when the hub lists a device with a newer key than this phone has. This phone is then behind and must not make the next key. The message leaves out the device's name, because the hub chooses it and could write there that a removal is done. */
    function refuseNewerHolder(devices, newestEpoch) {
      const device = newerHolder(devices, newestEpoch);
      if (device) throw new Error(`another of your devices holds an account key this one does not have (epoch ${Number(device.epoch)}); open Mobile on another of your devices to finish, or use Settings > Account > Lost all your devices?`);
    }

    const newerHolder = (devices, newestEpoch) => devices.find((d) => (d.epoch || 0) > newestEpoch);
    /** Whether a newer key on another device keeps this phone from making the next one. */
    const hasNewerHolder = () => !isOfferSkipped() && Boolean(newerHolder(approvedOthers(), newestKey().epoch));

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
          holder: sentKeyProof({ epoch, key: newKey }, raw(device.publicKey)),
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
      const hasTakenIt = isOtherDevicesKey && (await takeRotation(offered));
      return wasTaken || hasTakenIt;
    }

    /** The id Remove takes for a device that is approved: its own, or while it asks again the record it keeps; else null. */
    const approvedId = (d) => (d.state === "active" ? d.id : d.replaces || null);

    /** The other approved devices' records, with the one a phone keeps while it asks again: its other page still holds the key. */
    const approvedOthers = () => others().map((d) => (d.state === "active" ? d : d.replaces && d.held && { ...d.held, name: d.name })).filter(Boolean);

    /** The devices that stay and get the new key when this one is removed. The Remove sheet lists them, so that the person can see one that is not theirs. */
    function devicesThatStay(id) {
      const removedPublicKeys = deviceAsShown(id)?.publicKeys || [];
      // A device that was sent the key but has not stored it yet counts too, because it will be approved before the next key goes out.
      const sentKey = others().filter((d) => d.state === "keyed" && !d.held && comparesCodesWith(d));
      const isStaying = (d) => getsNextKey(d) && !removedPublicKeys.includes(d.publicKey) && !removals.isRemovalPending(d.publicKey);
      const devices = [...approvedOthers(), ...sentKey].filter(isStaying);
      return devices.map(({ name, publicKey }) => ({ name, publicKey }));
    }

    /** A device's name and public keys, from what this page showed and from what the hub lists now. Null when it was never shown or listed. */
    function deviceAsShown(id) {
      const listed = others().filter((d) => d.id === id || d.replaces === id);
      const before = shownDevices.get(shownDeviceKey(id));
      if (!before && !listed.length) return null;
      const publicKeys = [...(before?.publicKeys || []), ...listed.flatMap(publicKeysIn)];
      return { id, name: before?.name || listed[0].name, publicKeys: [...new Set(publicKeys)] };
    }
    /** Remembers how this page shows each approved device, for a later tap on Remove. */
    function rememberShownDevices() {
      const ids = new Set(others().map(approvedId).filter(Boolean));
      for (const id of ids) shownDevices.set(shownDeviceKey(id), deviceAsShown(id));
    }
    const publicKeysIn = (d) => [d.publicKey, d.held?.publicKey].filter(Boolean);

    /** Whether this page is approved and has the key. Your devices shows Remove only then. */
    const holdsKeyNow = () => mine()?.state === "active" && isThisPage(mine()) && Boolean(newestKey());

    /** Checks the removals against this page's list, and forgets who was sent earlier keys when a device is newly gone. */
    function compareRemovals(options) {
      const hasNewlyGone = removals.compareWithList(options);
      if (hasNewlyGone) forgetRecipients();
    }

    /** Reads the hub's list. Returns false when none came. */
    async function readList() {
      const list = await api("GET", "/api/devices").catch(() => null);
      if (list) state = list;
      return Boolean(list);
    }

    /** Throws when the hub names another account than the device was removed from (accountId), or is too old to take a new key. */
    function checkHubTakesNewKey({ otherAccount }, accountId) {
      if (otherAccount || state.accountId !== accountId) throw new Error(NO_NEW_KEY);
      if (state.rotationDue && !hubKeepsProofs()) throw new Error(OLDER_HUB);
    }

    const { remove, finishRemoval } = RemoveDevice.create({
      api, turn, memo, removals,
      list: () => state,
      takeList: (list) => (state = list),
      readList, compareRemovals, deviceAsShown, devicesThatStay, approvedOthers,
      ownAccountKeys, noteTaken, checkHubTakesNewKey, makeNeededKey,
      sync, syncStep, view,
    });

    /** Everything lost: the hub drops every device and stored ciphertext (Face ID through send); this phone forgets its keys and makes a new one, and every other device enrolls again. */
    async function reset(send = (request) => request()) {
      await send(() => turn(async () => {
        state = await api("POST", "/api/devices/reset");
        keys = { device: E.newDeviceKeyPair(), accountKeys: {} };
        await store.save(keys);
        forgetRequest();
        memo.delete(NEW_KEYS);
        // Unfinished removals stay saved, because the hub may say that it started over and still list the devices.
      }));
      return sync();
    }

    /** Opens the key that came for this phone's request, after the person tapped They match. The hub may send the same key again, because an answer can be lost. A different key needs a new tap on They match. */
    async function open(own) {
      if (!Number.isInteger(own.boxed?.epoch) || own.boxed.epoch < 1) throw new Error("the key came with no valid epoch");
      const adk = E.openBoxedAccountKey(raw(own.boxed.boxed), raw(pinned(own)), keys.device, { epoch: own.boxed.epoch });
      const match = memo.get(`confirmed:${own.id}`);
      const heldKey = keys.accountKeys[own.boxed.epoch];
      const isSameKey = Boolean(heldKey) && b64(heldKey) === b64(adk);
      const needsNewMatch = match.isUsed && !isSameKey;
      if (needsNewMatch) {
        memo.delete(`confirmed:${own.id}`);
        return;
      }
      await keep(own.boxed.epoch, adk);
      memo.set(`confirmed:${own.id}`, { ...match, isUsed: true });
      state = await api("POST", "/api/devices/finish", { sealed: b64(E.sealAccountKey(adk, keys.device.publicKey, { epoch: own.boxed.epoch })), epoch: own.boxed.epoch });
      forgetRequest();
    }

    /** What Mobile must show about unfinished removals, or null. This needs no list, so a hub that sends a bad list or none can't hide them. */
    const unfinishedRemoval = () => removals.unfinishedToShow();

    /** The computers that took no key from this phone, for a reason this page has words for. */
    const refusalsHere = () => (state.refusals || []).filter((r) => r.approver === b64(keys.device.publicKey) && Object.hasOwn(REFUSED_WORDS, r.reason));

    /** The person read this one: the next shows, and this one not again. */
    function refusalRead(id) {
      memo.set(READ_REFUSALS, [...(memo.get(READ_REFUSALS) || []), id].slice(-READ_REFUSALS_MAX));
    }

    const otherPhones = () => others().filter((d) => d.kind === "phone");
    const hasOtherPhone = () => otherPhones().some((d) => d.state === "active");
    const hasOtherPhoneThatAsks = () => otherPhones().some((d) => d.state !== "active" && d.held);

    /** The one thing to do on a phone that is behind, by its name in BEHIND_STEPS, or null. A phone with no approved record that another phone can approve asks as any new one does (canAsk). */
    function behindStep() {
      if (!isBehind()) return null;
      if (mine() && mine().state !== "active") return ours(mine()) ? "asked" : "otherAsks";
      if (!mine()) return hasOtherPhone() ? null : withoutOtherPhone();
      const canTryAgain = Boolean(removals.neededKeyFor(state.accountId)) && isThisPage(mine()) && !hasNewerHolder();
      if (canTryAgain) return "tryAgain";
      if (hasOtherPhone()) return "ask";
      return withoutOtherPhone();
    }

    /** The same where no other phone is approved right now. */
    function withoutOtherPhone() {
      if (hasOtherPhoneThatAsks()) return "otherWaits";
      return isTakenOver() ? "otherPage" : "startOver";
    }

    /** What the page shows: this phone's own step and code, and the one device this phone should act on. */
    function view() {
      const unfinished = unfinishedRemoval();
      if (!state?.on) return { on: false, ...(unfinished ? { unfinished } : {}) };
      const own = mine();
      const holdsKey = holdsKeyNow();
      const behind = behindStep();
      const handing = handsOver(own) && !isBehind();
      // A phone that is behind takes on no device: it has no key that it may give.
      const waiting = (isBehind() ? [] : actable()).filter((d) => PENDING.includes(d.state)).map((d) => ({ ...d, mineToConfirm: comparesCodesWith(d), check: d.state !== "committed" && d.publicKey ? check(d) : null }));
      const pending = own && PENDING.includes(own.state) && !handing;
      const otherAccount = forOtherAccount();
      rememberShownDevices();
      return {
        on: true,
        accountId: state.accountId,
        mine: own,
        holdsKey,
        handsOver: handing,
        otherAccount,
        holdsOtherKey: KeyAccount.holdsOthers(keys, state.accountId),
        unfinished,
        behind,
        isTakenOver: isTakenOver(),
        canAsk: !own && !holdsKey && !otherAccount && !behind,
        // The hub knows this passkey's device, but the key is not on this page (a Home Screen app keeps its own storage): it asks again, approved by another phone.
        rekey: ASKS_FROM_HERE.includes(behind) || (own?.state === "active" && own.kind === "phone" && !newestKey() && !otherAccount && hasOtherPhone()),
        approverChanged: !handing && changed(own),
        confirmed: Boolean(pending && isConfirmed(own)),
        // A new phone's code: the approver it pinned and its own key.
        code: pending && pinned(own) && memo.get("attempt")?.accountId ? E.safetyCode(raw(pinned(own)), keys.device.publicKey, memo.get("attempt").accountId) : null,
        waiting,
        // The approved devices the next key would leave out, by name: they must be approved again after it.
        unproven: holdsKey ? approvedOthers().filter((d) => !hasKeyProof(d)).map(({ id, name }) => ({ id, name })) : [],
        approvedSinceRemoval: holdsKey ? approvedSinceRemoval().map(({ id, name }) => ({ id, name })) : [],
        startRenewsKey: needsNamedKey() && waiting.some((d) => d.state === "committed" && !d.mine),
        // The device to act on: one this phone took on first, else the first still waiting for a Start.
        next: waiting.find((d) => d.mineToConfirm) || waiting.find((d) => d.state === "committed") || null,
        // A computer that took no key from this phone's approval, and why, until it asks again or the person pressed OK.
        refused: holdsKey ? refusalsHere().find((r) => !(memo.get(READ_REFUSALS) || []).includes(r.id)) || null : null,
        // Settings' list: every device with the key, one asking again included; a phone that holds it may remove any other.
        devices: state.devices.filter(approvedId).map((d) => ({
          id: approvedId(d),
          accountId: state.accountId,
          asking: d.state !== "active",
          kind: d.kind,
          workshopId: d.workshopId || null,
          name: d.name,
          mine: d.mine,
          passkey: d.passkey || null,
          epoch: d.epoch,
          lastSeenAt: d.lastSeenAt || null,
          signedInAt: d.signedInAt || null,
          awaited: hasNotConfirmedKey(d),
          removable: holdsKey && !d.mine,
        })),
        epoch: state.epoch,
      };
    }

    /** Whether a device has not shown yet that it holds the newest key. This is always false before a removal was finished in this account. */
    function hasNotConfirmedKey(device) {
      if (!removals.hasFinishedRemoval(state.accountId) || !newestKey() || device.mine) return false;
      // A device that asks again is judged by its record from before it asked.
      const record = (device.state !== "active" && device.held) || device;
      return !hasProvenItself(record);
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
      forgetRequest();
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
      memo.set(`confirmed:${own.id}`, { approver: pinned(own), publicKey: b64(keys.device.publicKey) });
      removals.noteApproved(pinned(own), state.accountId);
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
      refuseWhileBehind();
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
        refuseWhileBehind();
        const { device, code } = ready();
        // The code belongs to the two keys compared: either one changing since means nobody compared these.
        if (code !== compared) throw new Error("the safety code changed since it was shown: compare the new one");
        const { epoch, key } = newestKey();
        const publicKey = raw(device.publicKey);
        const boxed = b64(E.boxAccountKey(key, publicKey, keys.device, { epoch }));
        // Note this before the request, because its answer may be lost. The person compared the codes either way.
        removals.noteApproved(device.publicKey, state.accountId);
        state = await api("POST", `/api/devices/${encodeURIComponent(id)}/key`, { boxed, epoch, holder: sentKeyProof({ epoch, key }, publicKey) });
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

    return {
      sync, view, ask, confirmOwn, take, confirm, reject, devicesThatStay, remove, finishRemoval, unfinishedRemoval, refusalRead, reset,
      isRemovalUnsaved: removals.isUnsaved,
      keys: () => keys,
    };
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
  function mount({
    api, h, showSheet, closeSheet, withFaceId, toast,
    skip = () => false,
    onReset = () => {},
    homeScreen = () => true,
    sheetOpen = () => !document.getElementById("sheet")?.hidden,
    ownSheet = () => Boolean(document.querySelector("#sheet:not([hidden]) [data-enroll]")),
    sheetTitle = () => document.querySelector("#sheet:not([hidden]) #sheet-title")?.textContent ?? null,
    enrollment: given = null,
    onView = () => {},
    // Returns the account the page shows.
    pageAccount = null,
    // Whether an error message is on the screen. A message that the person did not ask for must not replace it.
    isErrorShown = () => false,
  }) {
    // given: a ready enrollment (tests); the page makes its own from the phone's keys.
    let enrollment = given;
    let shown = "";
    let running = null; // the sync under way, as a promise
    let again = false;
    let lastError = "";
    let acting = 0;
    let hasToldUnfinished = false; // whether this page already showed the removals that are not finished now
    let lostOpen = false; // the lost-device steps, open across the page's redraws
    // Devices this phone sent the key to: each says Approved once the hub lists it as holding the key, not before.
    const sentKey = new Map();

    async function ready() {
      if (enrollment) return enrollment;
      if (typeof GolemworksE2E === "undefined" || typeof sodium === "undefined") return null;
      const E = await GolemworksE2E.init();
      enrollment = create({
        api, E, sodium, pageAccount,
        store: E.phoneKeyStore(),
        memo: localMemo(localStorage),
        turn: inTurnAcrossTabs(),
      });
      return enrollment;
    }

    /** One sync at a time; an account change during one runs another after it, so no step is missed. Ends once no sync is left to run. */
    async function refresh() {
      // A computer's browser signs in strict and is no phone: it neither enrolls nor confirms.
      if (skip()) return showUnfinishedWithoutSync();
      if (running) again = true;
      else running = syncUntilDone();
      return running;
    }

    async function syncUntilDone() {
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
        // The person did not ask for this message, so it repeats none of the hub's own words.
        const why = error.status ? `the hub answered with an error (${error.status})` : error.message;
        // The same error shows only once. It waits while another error is on the screen, because that one may say that a device was not removed.
        const mustWait = isErrorShown();
        if (!mustWait && error.message !== lastError) toast?.(`Device approval: ${why}`, true);
        if (!mustWait) lastError = error.message;
        showUnfinished();
        showRefused();
      } finally {
        running = null;
        replaces = null;
      }
    }

    /** Shows an unfinished removal in a computer's browser, which reads no list. The hub decides whether a browser counts as a computer's. A dishonest hub could say so on a phone to hide a removal, so a saved removal shows here too. */
    async function showUnfinishedWithoutSync() {
      if (typeof localStorage === "undefined") return;
      const savedRemovals = createRemovals({ memo: localMemo(localStorage) });
      if (!savedRemovals.unfinishedToShow()) return;
      await ready();
      showUnfinished();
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

    /** Shows a removal that is still not finished after a step failed. */
    function showUnfinished() {
      const view = unfinishedView();
      if (!view) return;
      if (!acting) render(view);
      onView(view);
    }

    /** A phone that is behind another device can't finish its sync, and that is when it needs to read why a computer took no key. */
    function showRefused() {
      if (acting || !enrollment || unfinishedView()) return;
      try {
        const { refused, next } = enrollment.view();
        if (refused && !next) refusedSheet(refused);
      } catch {
        // The hub's list can't be read, so it says nothing about a refusal either.
      }
    }

    /** The view to show while a removal is not finished, or null when there is nothing to show. When the hub's list can't be read, the view has only the removal. */
    function unfinishedView() {
      const unfinished = enrollment?.unfinishedRemoval?.();
      if (!unfinished) return null;
      try {
        return enrollment.view();
      } catch {
        return { on: false, unfinished };
      }
    }

    const tryAgainButton = () => button("Try again", () => enrollment.finishRemoval(withFaceId), { primary: true, done: "The removal is finished" });
    const askApprovalButton = () => button("Ask for approval", () => enrollment.ask({ rekey: true }), { primary: true });

    const TAKEN_OVER_HELP = "Another page of this device, such as the app on its Home Screen, took over its approval. This page must be approved again before it can make the key, and the other page must then ask again too, under Settings > Account.";

    /** The sheet for a removal whose new key is not made yet. It comes back each time Mobile opens until the key is made. */
    function unfinishedSheet(view) {
      if (cannotTryAgain(view)) return behindSheet(view);
      const { unfinished, isTakenOver } = view;
      const leftOut = view.behind ? leftOutByTryAgain(view) : leftOutWords(view);
      const notNow = closeButton("Not now");
      return once("unfinished", [
        title("The removal is not finished"),
        h("p", {}, `${inWords(unfinished.names)} may still read what you send. Mobile has not made the new key that stops it yet.`),
        ...leftOut.map((words) => h("p", {}, words)),
        unfinished.isSaved ? null : h("p", {}, "This browser can't save this. Keep Mobile open until the removal is finished."),
        isTakenOver ? h("p", {}, TAKEN_OVER_HELP) : null,
        h("p", { class: "note" }, "Still not finished after a few tries? Press Start over under Settings > Account."),
        row(notNow, isTakenOver ? askApprovalButton() : tryAgainButton()),
      ].filter(Boolean));
    }

    const closeButton = (label, options = {}) => h("button", { type: "button", ...options, onclick: closeSheet }, label);
    const cannotTryAgain = ({ behind }) => Boolean(behind) && behind !== "tryAgain";

    /** The sheet of a phone that is behind, with the removal that is not finished, if there is one: Try again can't finish it from here. */
    function behindSheet(view) {
      const { behind, unfinished } = view;
      const button = behindSheetButton(behind);
      const buttons = button ? [closeButton("Not now"), button] : [closeButton("OK", { class: "primary" })];
      return once(`behind-${behind}`, [
        title(BEHIND_TITLE),
        unfinished ? h("p", {}, `${inWords(unfinished.names)} may still read what your other devices send: the removal is not finished.`) : null,
        h("p", {}, BEHIND_WHY),
        h("p", {}, behindWords(view)),
        row(...buttons),
      ].filter(Boolean));
    }

    /** The button for a step, or null where the person can only wait. */
    function behindSheetButton(step) {
      if (ASKS_FROM_HERE.includes(step)) return askApprovalButton();
      if (step === "asked") return h("button", { type: "button", class: "primary", onclick: reopen }, "Show the request");
      if (step === "otherWaits") return null;
      const openSettings = () => {
        closeSheet();
        location.hash = "#settings/account";
      };
      return h("button", { type: "button", class: "primary", onclick: openSettings }, "Open Settings");
    }

    /** Opens that sheet when the person taps a button in another sheet. */
    function openUnfinished() {
      const view = unfinishedView();
      if (!view) return;
      closeSheet();
      shown = "";
      unfinishedSheet(view);
    }

    function render(view) {
      if (!view.unfinished) hasToldUnfinished = false;
      if (!view.on) return view.unfinished ? unfinishedSheet(view) : quiet();
      const own = view.mine;
      // This sheet comes once before any other step, because the hub could make up a step to hide it. It is drawn again while it is open.
      const isReadingUnfinished = shown === "unfinished" && ownSheet();
      if (view.unfinished && (isReadingUnfinished || !hasToldUnfinished)) {
        unfinishedSheet(view);
        hasToldUnfinished = /^(unfinished|behind-)/.test(shown);
        return;
      }
      if (view.otherAccount) return once("other-account", [title(KeyAccount.OTHER_ACCOUNT.title), h("p", {}, KeyAccount.OTHER_ACCOUNT.text), row(h("button", { type: "button", class: "primary", onclick: closeSheet }, "OK"))]);
      // The sheets below have the button for tryAgain (the unfinished removal) and for asked (the request).
      if (view.behind && !["tryAgain", "asked"].includes(view.behind)) return behindSheet(view);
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
      // The person did not ask for this message, so it waits while an error is on the screen.
      for (const [id, name] of isErrorShown() ? [] : sentKey) {
        if ((view.devices || []).some((d) => d.id === id)) toast?.(`"${name}" is approved`);
        if (!(view.waiting || []).some((d) => d.id === id)) sentKey.delete(id);
      }
      const device = view.next;
      if (!device && !view.unfinished && view.refused) return refusedSheet(view.refused);
      if (!device) return view.unfinished ? unfinishedSheet(view) : quiet();
      const what = device.kind === "workshop" ? `the computer "${device.name}"` : device.mine ? "Mobile on this device's Home Screen" : `a new device in Mobile ("${device.name}")`;
      if (device.state === "committed" && device.mine) {
        return once(`take-${device.id}`, [title("Your Home Screen app asks for the key"), h("p", {}, "Mobile on this device's Home Screen asks for the key this Safari page holds. Start only if you just tapped Ask for approval there; it takes over from this page."), row(button("Not mine", () => drop(device)), button("Start", () => enrollment.take(device.id), { primary: true }))]);
      }
      if (device.state === "committed") {
        // Start asks for Face ID only when it makes a new key, because a new key ends the approval of the devices left out.
        const startButton = button("Start", () => enrollment.take(device.id, view.startRenewsKey ? withFaceId : undefined), { primary: true });
        const leftOut = view.startRenewsKey ? leftOutWords(view) : [];
        return once(`take-${device.id}`, [
          title("A new device asks to join"),
          h("p", {}, `${cap(what)} asks to join your account. Start only if you just added it.`),
          ...leftOut.map((words) => h("p", {}, words)),
          row(button("Not mine", () => drop(device)), startButton),
        ]);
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

    /** The hub gives one of two reasons, and the words are the page's own. */
    function refusedSheet({ id, name, reason }) {
      const readIt = () => {
        closeSheet();
        enrollment.refusalRead(id);
        return refresh();
      };
      const ok = h("button", { type: "button", class: "primary", onclick: readIt }, "OK");
      const words = REFUSED_WORDS[reason].map((text) => h("p", {}, text));
      return once(`refused-${id}`, [title(`"${name}" was not approved`), ...words, row(ok)]);
    }

    /** The sentences about the other devices that must be approved again after this removal. */
    function lostApprovals(removed) {
      const { unproven, approvedSinceRemoval = [] } = enrollment.view();
      const isOther = (d) => d.id !== removed.id;
      return leftOutWords({ unproven: unproven.filter(isOther), approvedSinceRemoval: approvedSinceRemoval.filter(isOther) });
    }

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
      const fail = (error) => (toast?.(error.message, true), showUnfinished(), after());
      const removeOne = (d) => (d.kind === "workshop" ? removeComputer(d, { done, fail }) : removeSheet(d, { done, fail }));
      const resetAll = () => {
        if (!confirm(view.holdsOtherKey ? `${START_OVER} ${OTHER_KEY_LOST}` : START_OVER)) return;
        return enrollment.reset(withFaceId).then(({ accountId }) => (onReset(accountId), done("Started over: approve each computer and Mobile device as it asks, checking the code matches on both screens")), fail);
      };
      return h("div", { class: "stack", "data-devices": true }, [
        label ? h("span", { class: "rank-name" }, "Your devices") : null,
        view.unfinished ? unfinishedRow(view) : null,
        view.behind ? behindRow(view) : null,
        view.isTakenOver && !view.behind ? takenOverRow() : null,
        h("ul", { class: "list" }, view.devices.map((d) => deviceRow(d, () => removeOne(d)))),
        h("div", { class: "row" }, [h("span", { class: "note grow" }, "Lost all your devices?"), h("button", { type: "button", class: "small danger", busy: { label: "Starting over…", key: "devices-reset" }, onclick: resetAll }, "Start over")]),
        h("details", { class: "lost-steps", open: lostOpen, ontoggle: (event) => (lostOpen = event.target.open) }, [
          h("summary", {}, "Lost your only approved device?"),
          h("ol", {}, LOST_STEPS.map((step) => h("li", {}, step))),
          h("p", { class: "note" }, "No passkey on any device you still have? Contact Golemworks."),
        ]),
      ]);
    }

    function unfinishedRow(view) {
      return h("div", { class: "row" }, [
        h("span", { class: "note grow" }, `The removal of ${inWords(view.unfinished.names)} is not finished: it may still read what you send.`),
        cannotTryAgain(view) ? null : h("button", { type: "button", class: "small primary", onclick: openUnfinished }, "Finish"),
      ]);
    }

    const askAgain = () => act(() => enrollment.ask({ rekey: true }), "Asked: approve it in Mobile on another device");

    /** For tryAgain the row above it, of the unfinished removal, has the button. */
    function behindRow(view) {
      const buttons = { ask: ["Ask for approval", askAgain], otherAsks: ["Ask for approval", askAgain], asked: ["Show the request", reopen] };
      const [label, onclick] = buttons[view.behind] || [];
      return h("div", { class: "stack", "data-behind": view.behind }, [
        h("strong", {}, BEHIND_TITLE),
        h("span", { class: "note" }, ownNote(view).text),
        label ? h("div", { class: "row" }, [h("button", { type: "button", class: "small primary", onclick }, label)]) : null,
      ]);
    }

    function takenOverRow() {
      return h("div", { class: "row" }, [
        h("span", { class: "note grow" }, "Another page of this device took over its approval. This one must be approved again to get the next key."),
        h("button", { type: "button", class: "small", onclick: askAgain }, "Ask for approval"),
      ]);
    }

    function deviceRow(device, onRemove) {
      const facts = [
        device.kind === "workshop" ? "Computer" : "Mobile",
        device.mine ? "this device" : null,
        device.asking ? "asking for approval again" : null,
        lastUse(device),
      ];
      const removing = { label: "Removing…", key: `device:${device.id}` };
      return h("li", {}, [
        h("div", { class: "grow" }, [
          h("span", { class: "rank-name" }, device.name),
          h("span", { class: "note" }, facts.filter(Boolean).join(" · ")),
          device.awaited ? h("span", { class: "note" }, NOT_CONFIRMED) : null,
        ]),
        device.removable ? h("button", { type: "button", class: "small danger", busy: removing, onclick: onRemove }, "Remove") : null,
      ]);
    }

    function lastUse({ lastSeenAt, signedInAt }) {
      if (lastSeenAt) return `last seen ${seen(lastSeenAt)}`;
      if (signedInAt) return `signed in ${seen(signedInAt)}`;
      return null;
    }

    /** Removes a computer, which also unpairs it. */
    async function removeComputer(d, { done, fail }) {
      const staying = enrollment.devicesThatStay(d.id);
      const question = `Remove the computer "${d.name}" (it is unpaired and must be paired again)? It keeps what it already saw, but can't read anything new.`;
      const paragraphs = [question, stayingWords(staying), ...lostApprovals(d)];
      if (!confirm(paragraphs.join("\n\n"))) return;
      const removal = enrollment.remove(d.id, withFaceId, { accountId: d.accountId, stayingPublicKeys: publicKeysOf(staying) });
      return removal.then(() => done(`Removed "${d.name}"`), fail);
    }

    /** Runs when the person presses Revoke under Computers. A computer that holds the key is removed as in Your devices, so that a new key is made. Returns null when Your devices has no Remove for the computer, or when the hub's list is for another account than the page shows. */
    function revokeComputer(workshopId) {
      const view = enrollment?.view();
      const isOnPage = !pageAccount || pageAccount() === view?.accountId;
      const computer = isOnPage && view?.holdsKey && view.devices.find((d) => d.workshopId === workshopId && d.removable);
      if (!computer) return null;
      const done = (text) => toast?.(text);
      const fail = (error) => (toast?.(error.message, true), showUnfinished());
      return removeComputer(computer, { done, fail });
    }

    /** Remove for a phone: its passkey goes too unless the person keeps it, and the note says what each choice leaves the phone able to do. One that must stay (the asker's own, or the last) says how to end it: never by adding one here, where the password manager holds it already and refuses. */
    function removeSheet(d, { done, fail }) {
      const words = removeWords(d);
      const staying = enrollment.devicesThatStay(d.id);
      const box = words.choice ? h("input", { type: "checkbox", checked: true, "data-remove-passkey": true, onchange: () => (note.textContent = box.checked ? words.gone : words.kept) }) : null;
      const note = h("p", { class: "note" }, words.choice ? words.gone : words.kept);
      const removeNow = () => {
        const passkey = Boolean(box?.checked);
        const closeSheetThen = (then) => (value) => (closeSheet(), then(value));
        const showResult = (result) => {
          if (!passkey) return done(`Removed "${d.name}"`);
          if (result.passkeyRemoved) return done(`Removed "${d.name}" and its passkey`);
          const isUnknown = result.passkeyRemoved === null;
          const passkeyWords = isUnknown ? "check under Passkeys that its passkey is gone too" : "but not its passkey: remove that under Passkeys";
          return fail(new Error(`Removed "${d.name}", ${passkeyWords}`));
        };
        const removal = enrollment.remove(d.id, withFaceId, { passkey, accountId: d.accountId, stayingPublicKeys: publicKeysOf(staying) });
        return removal.then(closeSheetThen(showResult), closeSheetThen(fail));
      };
      showSheet([
        h("h2", { id: "sheet-title" }, `Remove "${d.name}"?`),
        h("p", {}, "It keeps what it already saw, but can't read anything new."),
        h("p", {}, stayingWords(staying)),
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

    return {
      refresh, panel, ask, revokeComputer,
      // Settings' steps and the banner read where enrollment stands.
      view: () => enrollment?.view() || null,
      // Shows the current step's sheet again. The banner's Continue and Show the request call it.
      reopen,
      unfinishedRemoval: () => enrollment?.unfinishedRemoval() || null,
      // Opens the sheet for a removal that is not finished, from the line above a message box.
      openUnfinished,
      // Whether a reload would lose what this page knows of a removal.
      isRemovalUnsaved: () => Boolean(enrollment?.isRemovalUnsaved()),
    };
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
    const why = devices.length === 1 ? "it runs an older Golemworks" : "they run an older Golemworks";
    return [`${inWords(devices.map((d) => d.name))} must be approved again after this, because ${why}.`];
  }

  /** The same for Try again on a phone that is behind: the others were sent the key this one lost, so they can't show it that they hold it. An approved phone that did take it can approve this one instead. */
  function leftOutByTryAgain({ unproven = [], devices = [] }) {
    if (!unproven.length) return [];
    const isLeftOut = (device) => unproven.some(({ id }) => id === device.id);
    const approver = devices.find((device) => device.kind === "phone" && !device.asking && isLeftOut(device));
    const instead = approver ? ` To avoid that, open Golemworks on ${approver.name} first: it can then approve this device instead.` : "";
    return [`${inWords(unproven.map(({ name }) => name))} must be approved again after this.${instead}`];
  }

  /** One sentence for each reason why a new account key leaves devices out. The input is an enrollment view. */
  function leftOutWords({ unproven = [], approvedSinceRemoval = [] }) {
    return [...approveAgainWords(unproven), ...approvedSinceWords(approvedSinceRemoval)];
  }

  function approvedSinceWords(devices) {
    if (!devices.length) return [];
    const were = devices.length === 1 ? "it was" : "they were";
    return [`${inWords(devices.map((d) => d.name))} must be approved again after this, because ${were} added while a removal was not finished.`];
  }

  /** Names the devices that stay, so that the person can see one that is not theirs before it gets the new key. */
  function stayingWords(devices) {
    if (!devices.length) return "Only this device stays.";
    const isOne = devices.length === 1;
    const names = inWords(devices.map((d) => d.name));
    const whoStays = `${names} ${isOne ? "stays" : "stay"}, with this device.`;
    const notYours = isOne ? "Not yours?" : "One of them is not yours?";
    return `${whoStays} ${notYours} Cancel, and remove that one first.`;
  }

  const publicKeysOf = (devices) => devices.map((d) => d.publicKey);

  // This line shows above a message box while unfinishedToShow (removals.js) names a removal. It does not show for a device that is still listed after the person was told so, unless the person can't press Remove again.
  const MAY_STILL_READ = "A removed device may still read what you send";

  // The refusals the person pressed OK on, by id.
  const READ_REFUSALS = "refusals-read";
  const READ_REFUSALS_MAX = 50;
  const REFUSED_WORDS = {
    "older-key": [
      "This device had an older key than that computer, so the computer took nothing from it.",
      "Approve the computer from a device that is up to date. If you have none, or if you pressed Start over after that computer was last approved, revoke the computer under Settings > Mobile, then pair it again.",
    ],
    "other-key": [
      "This device and that computer had different keys, so the computer took nothing from it. A device you removed may be acting through the hub.",
      "In Golemworks on that computer, press Try again under Settings > Account, then approve it here. If it is refused again, press Start over in Mobile, under Settings > Account.",
    ],
  };

  const NOT_CONFIRMED = "Has not confirmed the new key yet: a removed device may still read what it sends";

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

  // What a phone that is behind (KeyAccount.isBehind) says, wherever it shows. The steps: behindStep above.
  const BEHIND_TITLE = "This device can't send right now";
  const BEHIND_WHY = "Your account has a newer key that this device doesn't have. Nothing is sent from here until that is fixed.";
  const BEHIND_STEPS = {
    ask: "Tap Ask for approval, then open Golemworks on another device you use and tap Start. If your other phones and tablets can't send either, press Start over under Settings > Account.",
    tryAgain: "Tap Finish, then Try again: this device then makes a new key.",
    otherAsks: "Approval was already asked for on this device. If another page of it asked, such as the app on its Home Screen, finish it there. If not, tap Ask for approval to ask again.",
    otherWaits: "Another phone or tablet of yours can give it to this one, but it is asking for approval itself right now. Once that is finished, or runs out after 10 minutes, ask here.",
    otherPage: "Another page of this device has it, such as Safari or the app on its Home Screen: use Golemworks there. If neither can send, press Start over under Settings > Account.",
    startOver: "No other phone or tablet on your account can give it to this one. Press Start over under Settings > Account.",
  };

  // The steps whose button asks for approval from this page.
  const ASKS_FROM_HERE = ["ask", "otherAsks"];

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
    if (view?.on && view.behind) {
      const next = behindWords(view);
      return { own: true, behind: view.behind, ask: ASKS_FROM_HERE.includes(view.behind), title: BEHIND_TITLE, nextStep: next, text: `${BEHIND_WHY} ${next}` };
    }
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
      return { own: true, ask: true, title: "This device is not approved yet", text, nextStep: "Tap Ask for approval, then open Golemworks on a device you already use and tap Start." };
    }
    if (!PENDING.includes(view.mine?.state)) return null;
    if (view.approverChanged) {
      const text = "The answer came from a different device than the one you compared codes with. Nothing was taken. Show the request to start over.";
      return { own: true, ask: false, title: "Another device answered", text };
    }
    return { own: true, ask: false, title: "This device is waiting for approval", text: `${nextStep(view)} Your golems show here once it is approved.` };
  }

  /** What to do next on a phone that is behind. */
  function behindWords(view) {
    if (view.behind !== "asked") return BEHIND_STEPS[view.behind];
    return view.approverChanged ? "Another device answered your request. Tap Show the request to start over." : nextStep(view);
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

  /** Whether a removal in this browser waits for its new key or may still need one (removals.js), for a page part without the enrollment. */
  const mayNeedNewKey = (storage) => createRemovals({ memo: localMemo(storage) }).mayNeedNewKey();

  return {
    create, inTurnAcrossTabs, NEW_KEYS, mayNeedNewKey, mount, showCode, localMemo, status, seen, older, ownNote, cannotSend, fleetNote,
    MAY_STILL_READ, BEHIND_TITLE, START_OVER, OTHER_KEY_LOST, HOME_SCREEN,
  };
});
