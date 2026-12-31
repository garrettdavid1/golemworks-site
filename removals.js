// Remembers, in this browser, each device the person removed, until a new account key locks that device out. A dishonest hub could say that a removal is done while the device still reads, so only a key that this phone makes itself ends one (README "Losing a device").
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.Removals = api;
})(typeof self !== "undefined" ? self : this, () => {
  const DeviceList = typeof require === "function" ? require("./device-list.js") : self.DeviceList;
  // The name under which this browser saves the removals. It is the same for every account, because the hub says which account this is, and it may lie.
  const REMOVALS = "removals";
  // A removal moves through these states. Each comment says how to recognize the state and what can come next. In the first three, the removal is an entry in startedRemovals, and stateOf tells them apart. An account's first key deletes its removals in every state but FINISHED (clearAccount).
  const STATE = {
    // The person pressed Remove and is at Face ID, so they can still stop it. Only this page knows that, because atFaceId is not saved. Next: UNANSWERED when the request goes out or fails, or GONE when a list no longer shows the device. If the person stops it, the removal is deleted.
    AT_FACE_ID: "at Face ID",
    // No list has said yet whether the device is gone (wasStillListed is false). If the request was sent (isAwaitingList is true), a list that still shows the device counts only when it came after the request. Next: STILL_LISTED or GONE.
    UNANSWERED: "unanswered",
    // The last list that counted for this removal still showed the device (wasStillListed is true). isPersonTold is true once Mobile has said that the device was not removed, or that this is not known. Next: UNANSWERED when another request is sent or fails, AT_FACE_ID when the hub asks for Face ID, or GONE when a later list no longer shows the device.
    STILL_LISTED: "still listed",
    // A list no longer shows the device, but the device still has the old account key. Its public keys moved from startedRemovals to neededKeys. Next: FINISHED when this phone makes a new account key. A removal with too many public keys stays here.
    GONE: "gone, needs a new key",
    // This phone made a new account key that the device did not get. The device's public keys are in finishedPublicKeys. This is the end, unless the person approves the same public key here again.
    FINISHED: "finished",
  };
  const NOTHING_SAVED = {
    // Removals whose device is not gone yet. startRemoval lists the fields.
    startedRemovals: [],
    // One entry for each account that needs a new key, because a removed device is gone. The entry says which devices may get that key. createNeededKey lists the fields.
    neededKeys: [],
    // The public keys of every device whose removal is finished, from all accounts.
    finishedPublicKeys: [],
    finishedAccountIds: [],
  };
  const JUST_STARTED = {
    // True from the moment the request is sent until this page has checked a list that came after it.
    isAwaitingList: false,
    // True when the last list that counted for this removal still showed the device. The removal is kept even then, because a later list may drop the device.
    wasStillListed: false,
    // True once Mobile has told the person that this removal failed or may have failed.
    isPersonTold: false,
  };
  // The hub chooses the names, ids and keys. Without a length limit it could fill the browser's storage, and then a removal could not be saved.
  const { MAX_TEXT } = DeviceList;
  const MAX_PUBLIC_KEYS = 200;
  const MAX_FINISHED_PUBLIC_KEYS = 2000;
  // A device gets a new public key only when it asks to join again, so an honest device should stay far below this.
  const MAX_PUBLIC_KEYS_OF_ONE_DEVICE = 20;

  const union = (some, more) => [...new Set([...some, ...more])];
  const shorten = (text) => String(text).slice(0, MAX_TEXT);
  const usablePublicKeys = (publicKeys) => publicKeys.filter((key) => typeof key === "string" && key.length <= MAX_TEXT);

  const hasTooMany = (entry) => Boolean(entry.hasTooManyPublicKeys);

  /** Keeps as many removed public keys as can be saved. The entry is marked if some do not fit, or if the caller asks for it (mustMark). A marked removal never finishes, because the device could come back with a public key that is not saved here. */
  function removedKeyFields(publicKeys, mustMark) {
    const removedPublicKeys = publicKeys.slice(0, MAX_PUBLIC_KEYS);
    const isCutShort = publicKeys.length > MAX_PUBLIC_KEYS;
    if (!isCutShort && !mustMark) return { removedPublicKeys };
    return { removedPublicKeys, hasTooManyPublicKeys: true };
  }

  /** The record that an account needs a new key, made when its first removed device is gone. */
  function createNeededKey(removal) {
    return {
      accountId: removal.accountId,
      // The devices that must not get the new key.
      ...removedKeyFields(removal.removedPublicKeys, hasTooMany(removal)),
      // The devices that may get the new key.
      stayingPublicKeys: removal.stayingPublicKeys,
      names: removal.names,
      // finishWithNewKey adds isNewKeyMade when it can't delete this entry after the new key was made, because the entry has too many public keys.
    };
  }

  /** Adds a second removal in the same account, so that one new key covers both. The key goes only to the devices that stay in both. */
  function addSecondRemoval(neededKey, removal) {
    const removedPublicKeys = union(neededKey.removedPublicKeys, removal.removedPublicKeys);
    return {
      accountId: neededKey.accountId,
      ...removedKeyFields(removedPublicKeys, hasTooMany(neededKey) || hasTooMany(removal)),
      stayingPublicKeys: neededKey.stayingPublicKeys.filter((key) => removal.stayingPublicKeys.includes(key)),
      names: union(neededKey.names, removal.names),
    };
  }

  const withoutAccount = (entries, accountId) => entries.filter((entry) => entry.accountId !== accountId);

  /** Adds a removal whose device is gone. Each account has only one entry. */
  function addNeededKey(neededKeys, removal) {
    const { accountId } = removal;
    const existing = neededKeys.find((neededKey) => neededKey.accountId === accountId);
    const neededKey = existing ? addSecondRemoval(existing, removal) : createNeededKey(removal);
    return [...withoutAccount(neededKeys, accountId), neededKey];
  }

  // The hub chooses the ids, so two accounts may have a device with the same id.
  const isSameDevice = (removal, other) => removal.deviceId === other.deviceId && removal.accountId === other.accountId;

  /** Whether a listed device is the one the person removed, with the same id, public key and name. If the hub changed the key or the name, the list no longer shows the device that the person saw. */
  function isRemovedDevice(removal, listed) {
    return shorten(listed.id) === removal.deviceId
      && removal.removedPublicKeys.includes(listed.publicKey)
      && removal.names.includes(shorten(listed.name));
  }

  function create({
    // The browser storage where the removals are saved.
    memo,
    // Returns the devices in this page's list that the person can remove. isOnPage is false while the page hides Your devices.
    removableDevices = () => ({ accountId: null, devices: [] }),
    isAwaitingFirstList = () => false,
  }) {
    function read() {
      const saved = { ...NOTHING_SAVED, ...memo.get(REMOVALS) };
      // An earlier version of this page saved one needed key, or null, instead of a list.
      const neededKeys = [saved.neededKeys ?? []].flat();
      return { ...saved, neededKeys };
    }
    const write = (changes) => memo.set(REMOVALS, { ...read(), ...changes });
    const isSavedForLater = () => memo.isLasting?.() !== false;

    /** Whether closing this page would lose what it knows of a removal. */
    function isUnsaved() {
      if (isSavedForLater()) return false;
      const { startedRemovals, neededKeys, finishedPublicKeys, finishedAccountIds } = read();
      return [startedRemovals, neededKeys, finishedPublicKeys, finishedAccountIds].some((entries) => entries.length > 0);
    }

    /** What is saved about the new key this account needs, or null when it needs none. */
    const neededKeyFor = (accountId) => read().neededKeys.find((neededKey) => neededKey.accountId === accountId) || null;
    const isAnyKeyNeeded = () => read().neededKeys.length > 0;
    /** Whether this public key belongs to a removed device that a list no longer shows, while the new key that locks it out is still to be made. */
    const isGoneButNotLockedOut = (publicKey) => read().neededKeys.some((neededKey) => neededKey.removedPublicKeys.includes(publicKey));

    // The ids of the removals that are at Face ID in this page.
    const atFaceId = new Set();

    /** Saves a removal as soon as the person presses Remove, before Face ID and before any request. device is { id, name, publicKeys } as the person saw it. Returns an attempt, which the functions below take. */
    function startRemoval(device, stayingPublicKeys, accountId) {
      const { startedRemovals } = read();
      const deviceAndAccount = { deviceId: shorten(device.id), accountId };
      const earlierPublicKeys = startedRemovals
        .filter((earlier) => isSameDevice(earlier, deviceAndAccount))
        .flatMap((earlier) => earlier.removedPublicKeys);
      const ownPublicKeys = usablePublicKeys(device.publicKeys);
      const hasTooManyOfItsOwn = ownPublicKeys.length > MAX_PUBLIC_KEYS_OF_ONE_DEVICE;
      const removedPublicKeys = union(earlierPublicKeys, ownPublicKeys);
      const removal = {
        // Each tap gets its own id, because the person may press Remove on the same device twice.
        removalId: `${Date.now()}-${Math.random()}`,
        ...deviceAndAccount,
        // Every public key the device was shown with.
        ...removedKeyFields(removedPublicKeys, hasTooManyOfItsOwn),
        // The devices that the person was told would stay.
        stayingPublicKeys: usablePublicKeys(stayingPublicKeys)
          .filter((key) => !removedPublicKeys.includes(key))
          .slice(0, MAX_PUBLIC_KEYS),
        names: [shorten(device.name)],
        ...JUST_STARTED,
      };
      atFaceId.add(removal.removalId);
      write({ startedRemovals: [...startedRemovals, removal] });
      return {
        // The removal as it was at the tap. Later steps change only the saved copy.
        removal,
        // Earlier removals of the same device that this one replaced. They come back if the person stops this one.
        replaced: [],
        // True once the request was sent, unless the hub answered by asking for Face ID.
        wasRequested: false,
      };
    }

    /** Makes a removal final, so that the person can no longer stop it. It replaces the earlier removals of the same device. */
    function makeFinal(attempt, { isSending }) {
      const { startedRemovals } = read();
      const { removalId } = attempt.removal;
      // Use the saved copy, because a device approved during Face ID was added to it as staying.
      const current = startedRemovals.find((removal) => removal.removalId === removalId) || attempt.removal;
      const removalsOfOtherDevices = startedRemovals.filter((removal) => !isSameDevice(removal, attempt.removal));
      const earlier = startedRemovals.filter((removal) => isSameDevice(removal, attempt.removal) && removal.removalId !== removalId);
      const removedPublicKeys = union(current.removedPublicKeys, earlier.flatMap((removal) => removal.removedPublicKeys));
      const combined = {
        ...current,
        ...removedKeyFields(removedPublicKeys, [current, ...earlier].some(hasTooMany)),
        stayingPublicKeys: current.stayingPublicKeys.filter((key) => !removedPublicKeys.includes(key)),
        ...JUST_STARTED,
        isAwaitingList: isSending || [current, ...earlier].some((removal) => removal.isAwaitingList),
      };
      atFaceId.delete(removalId);
      write({ startedRemovals: [...removalsOfOtherDevices, combined] });
      attempt.replaced = [...attempt.replaced, ...earlier];
    }

    /** Call this just before the request goes to the hub. */
    function noteSending(attempt) {
      makeFinal(attempt, { isSending: true });
      attempt.wasRequested = true;
    }

    /** Call this when the hub did not take the request and the person did not stop the removal. The removal still counts. */
    const noteNotSent = (attempt) => makeFinal(attempt, { isSending: false });

    /** Call this when the hub asks for Face ID and still lists the device. The person can then stop the removal again. */
    function allowStopAgain(attempt) {
      attempt.wasRequested = false;
      atFaceId.add(attempt.removal.removalId);
    }

    /** Deletes a removal that the person stopped at Face ID, and brings back the earlier ones it replaced. Returns false and changes nothing when the page no longer shows the device. */
    function takeBack({ removal: stopped, replaced }) {
      if (!isListedNow(stopped)) return false;
      atFaceId.delete(stopped.removalId);
      const { startedRemovals } = read();
      const others = startedRemovals.filter((removal) => removal.removalId !== stopped.removalId);
      const isStillSaved = others.length < startedRemovals.length;
      if (isStillSaved) write({ startedRemovals: [...replaced, ...others] });
      return true;
    }

    // A final removal has replaced the earlier ones of the same device, so the device is enough to find it.
    function updateRemoval(updated, changes) {
      const startedRemovals = read().startedRemovals.map((removal) => (isSameDevice(removal, updated) ? { ...removal, ...changes } : removal));
      write({ startedRemovals });
    }

    const notePersonTold = (removal) => updateRemoval(removal, { isPersonTold: true });

    /** Call this when the request was sent but no list came back. Older lists no longer count, so the next one decides. */
    const noteUnanswered = (removal) => updateRemoval(removal, { wasStillListed: false, isPersonTold: false, isAwaitingList: true });

    /** Whether the device may have gone since this page read its list. Any tab may have sent a request for it, or may have seen that it was gone. */
    function mayBeGone({ removal }) {
      const wasSent = read().startedRemovals.some((other) => isSameDevice(other, removal) && other.isAwaitingList);
      return wasSent || hasGone(removal);
    }

    /** Whether a list in any tab already showed that the device is gone. */
    function hasGone({ removedPublicKeys }) {
      const { finishedPublicKeys } = read();
      return removedPublicKeys.some((key) => finishedPublicKeys.includes(key) || isGoneButNotLockedOut(key));
    }

    /** Whether this page's list still has the removed device. This can be true while the page hides Your devices. */
    function isListedNow(removal) {
      const { accountId, devices } = removableDevices();
      return removal.accountId === accountId && devices.some((listed) => isRemovedDevice(removal, listed));
    }

    /** Checks every started removal against this page's list. A device that is still there is marked as still listed. For one that is gone, the account needs a new key. Returns whether any device is newly gone. */
    function compareWithList({
      // Whether the list came after every request so far. An older list can't prove that a device is still there.
      isNewList = false,
    } = {}) {
      const { startedRemovals, neededKeys } = read();
      if (!startedRemovals.length) return false;
      // Another tab may have seen the device go, so an older list that shows it does not count.
      const isStillThere = (removal) => isListedNow(removal) && (isNewList || !hasGone(removal));
      function markStillListed(removal) {
        const isAtFaceId = atFaceId.has(removal.removalId);
        const isListTooOld = removal.isAwaitingList && !isNewList;
        if (isAtFaceId || isListTooOld) return removal;
        return { ...removal, wasStillListed: true, isAwaitingList: false };
      }
      const stillThere = startedRemovals.filter(isStillThere);
      // This includes a removal at Face ID, because the device that the person saw is no longer there.
      const newlyGone = startedRemovals.filter((removal) => !stillThere.includes(removal));
      write({
        startedRemovals: stillThere.map(markStillListed),
        neededKeys: newlyGone.reduce(addNeededKey, neededKeys),
      });
      return newlyGone.length > 0;
    }

    /** The removals that the person can no longer stop. They are past Face ID, or another page started them. */
    const finalRemovals = () => read().startedRemovals.filter((removal) => !atFaceId.has(removal.removalId));

    function stateOf(removal) {
      if (atFaceId.has(removal.removalId)) return STATE.AT_FACE_ID;
      return removal.wasStillListed ? STATE.STILL_LISTED : STATE.UNANSWERED;
    }

    /** Whether the person can find this device in Your devices and press Remove. Before the first list arrives the page can't know, so it says yes. */
    function canPressRemoveAgain(removal) {
      const isInYourDevices = isListedNow(removal) && removableDevices().isOnPage !== false;
      return isInYourDevices || isAwaitingFirstList();
    }

    /** Whether Mobile must tell the person that this removal is not finished. */
    function mustTellPerson(removal) {
      const state = stateOf(removal);
      if (state === STATE.UNANSWERED) return true;
      if (state === STATE.STILL_LISTED && !removal.isPersonTold) return true;
      // The person is at Face ID or already knows about this one. Mobile speaks up only if they can't press Remove again.
      return !canPressRemoveAgain(removal);
    }
    const removalsToTell = () => read().startedRemovals.filter(mustTellPerson);

    const namesIn = (entries) => union([], entries.flatMap((entry) => entry.names));

    /** The names of the devices whose unfinished removal Mobile must show now, or null when there is nothing to show. isSaved is true when a page opened later will know of them too. */
    function unfinishedToShow() {
      const entries = [...read().neededKeys, ...removalsToTell()];
      if (!entries.length) return null;
      return { names: namesIn(entries), isSaved: isSavedForLater() };
    }

    /** Whether the last list that counted for this removal still showed the device. */
    const wasStillListed = (removal) => finalRemovals().some((other) => isSameDevice(other, removal) && other.wasStillListed);

    const savedNamesOf = (removals) => namesIn(read().startedRemovals.filter((saved) => removals.some((removal) => isSameDevice(saved, removal))));

    /** Whether this public key belongs to a removed device that no list has answered for yet. Such a device does not count as staying. */
    const isRemovalPending = (publicKey) => finalRemovals().some((removal) => !removal.wasStillListed && removal.removedPublicKeys.includes(publicKey));

    /** Whether a removal waits for its new key, or for the list that says whether the device is gone. */
    const mayNeedNewKey = () => isAnyKeyNeeded() || finalRemovals().some((removal) => !removal.wasStillListed);

    /** Whether this public key belongs to a device removed here. This phone takes no account key from such a device. A device does not count as removed while its removal is at Face ID, or when the last list that counted still showed it, unless an earlier removal locks it out. */
    function isRemoved(publicKey) {
      return isRemovalPending(publicKey) || isGoneButNotLockedOut(publicKey) || read().finishedPublicKeys.includes(publicKey);
    }

    /** Whether a device may get this account's next key. A removed device that a list no longer shows may not. After its removal is finished, it may again if the person approves it here. While the account needs a new key, only the devices that stay may get it. */
    function mayGetNextKey(publicKey, accountId) {
      if (read().finishedPublicKeys.includes(publicKey) || isGoneButNotLockedOut(publicKey)) return false;
      const neededKey = neededKeyFor(accountId);
      return !neededKey || neededKey.stayingPublicKeys.includes(publicKey);
    }

    /** Call this when the person compared codes with this device on this phone. The device then counts as staying, unless an unfinished removal in this account holds its public key. An earlier finished removal no longer locks it out. */
    function noteApproved(publicKey, accountId) {
      const { startedRemovals, neededKeys, finishedPublicKeys } = read();
      function withApproved(entry) {
        const isStaying = entry.accountId === accountId && !entry.removedPublicKeys.includes(publicKey);
        return isStaying ? { ...entry, stayingPublicKeys: union(entry.stayingPublicKeys, [publicKey]) } : entry;
      }
      write({
        startedRemovals: startedRemovals.map(withApproved),
        neededKeys: neededKeys.map(withApproved),
        finishedPublicKeys: finishedPublicKeys.filter((key) => key !== publicKey),
      });
    }

    /** Call this when the hub took a new key that this phone made. If only devices that stay got the key, the removals whose device is gone are finished, unless they have too many public keys. recipients are the public keys of the devices that got it. */
    function finishWithNewKey(recipients, accountId) {
      const neededKey = neededKeyFor(accountId);
      const isOnlyWithStaying = recipients.every((publicKey) => mayGetNextKey(publicKey, accountId));
      if (!neededKey || !isOnlyWithStaying) return;
      const { neededKeys, finishedPublicKeys, finishedAccountIds } = read();
      const ofOtherAccounts = withoutAccount(neededKeys, accountId);
      if (neededKey.hasTooManyPublicKeys) {
        write({ neededKeys: [...ofOtherAccounts, { ...neededKey, isNewKeyMade: true }] });
        return;
      }
      write({
        neededKeys: ofOtherAccounts,
        finishedPublicKeys: union(finishedPublicKeys, neededKey.removedPublicKeys).slice(-MAX_FINISHED_PUBLIC_KEYS),
        finishedAccountIds: union(finishedAccountIds, [accountId]),
      });
    }

    /** Call this when this phone made the account's first key. No other device has that key, so every removal in the account is over. */
    function clearAccount(accountId) {
      const { startedRemovals, neededKeys, finishedAccountIds } = read();
      write({
        startedRemovals: withoutAccount(startedRemovals, accountId),
        neededKeys: withoutAccount(neededKeys, accountId),
        finishedAccountIds: finishedAccountIds.filter((id) => id !== accountId),
      });
    }

    /** Whether a removal was finished here in this account. From then on, Your devices marks each device that has not shown that it holds the newest key. */
    const hasFinishedRemoval = (accountId) => read().finishedAccountIds.includes(accountId);

    return {
      // The steps of one removal.
      startRemoval, noteSending, noteNotSent, allowStopAgain, takeBack, notePersonTold, noteUnanswered, compareWithList,
      // What the page shows about removals.
      mayBeGone, wasStillListed, unfinishedToShow, removalsToTell, savedNamesOf, isUnsaved,
      // The new account key, and which devices may get it.
      isAnyKeyNeeded, mayNeedNewKey, neededKeyFor, finishWithNewKey, mayGetNextKey, noteApproved, isRemovalPending, isRemoved, clearAccount, hasFinishedRemoval,
    };
  }

  return { create };
});
