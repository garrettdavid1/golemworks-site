// Runs a removal from the tap on Remove to the new account key, and chooses what Mobile says when a step fails (README "Losing a device").
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.RemoveDevice = api;
})(typeof self !== "undefined" ? self : this, () => {
  const MAX_ERROR_LENGTH = 300;
  const ACCOUNT_CHANGED = "nothing was removed: the hub now names a different account than the one this device is in. Open Your devices again";
  const OTHER_ACCOUNT_NEEDS_KEY = "the hub does not name the account that the device was removed from. Open Mobile in that account to finish";

  /** Shortens an error text. The hub may have written it, and a very long one would push this page's own words off the screen. */
  const shortenText = (text) => (text.length > MAX_ERROR_LENGTH ? `${text.slice(0, MAX_ERROR_LENGTH)}…` : text);

  /** Joins device names for a sentence: "A", "B" and "C". */
  function inWords(names) {
    const quoted = names.map((name) => `"${name}"`);
    if (quoted.length < 2) return quoted.join("");
    return `${quoted.slice(0, -1).join(", ")} and ${quoted.at(-1)}`;
  }

  const unknownResultError = (name, why) => new Error(`It is not known whether "${name}" was removed: ${shortenText(why)}`);

  /** phone is what these steps need from the enrollment in enroll.js: the hub's API, the lock (turn), the saved data (memo), the removals (removals.js), the hub's latest list, and some of its steps. */
  function create(phone) {
    const { api, turn, memo, removals } = phone;

    /** Whether this page's list is for the removal's account and no longer holds any of the device's public keys. A phone that asks again keeps its old one in held. */
    function isGoneFromList({ accountId, removedPublicKeys }) {
      const list = phone.list();
      if (list?.on !== true || list.accountId !== accountId) return false;
      return !list.devices.some(({ publicKey, held }) => removedPublicKeys.includes(publicKey) || removedPublicKeys.includes(held?.publicKey));
    }

    /** The error that says that devices were not removed. It starts with this page's own words, because the hub may have written the reason. */
    function notRemovedError(names, why) {
      const canSave = memo.isLasting?.() !== false;
      const notSaved = canSave ? "" : ", and this browser can't save that you tried. Keep Mobile open and try again";
      return new Error(`${inWords(names)} was not removed${notSaved}: ${shortenText(why)}`);
    }

    /** Removes a lost device, then makes a new account key that the device does not get. */
    async function remove(
      id,
      // Runs the request, and asks for Face ID when the hub wants it.
      runRequest = (request) => request(),
      {
        // Whether to remove the device's passkey too.
        passkey = false,
        // The account in which the page showed the device.
        accountId = phone.list()?.accountId,
        // The devices that the sheet said would stay.
        stayingPublicKeys = phone.devicesThatStay(id).map((d) => d.publicKey),
      } = {},
    ) {
      // The hub may name another account now. A new key for that account would not lock the removed device out.
      if (accountId !== phone.list()?.accountId) throw new Error(ACCOUNT_CHANGED);
      const device = phone.deviceAsShown(id);
      if (!device) throw new Error("that device is no longer listed");
      // Save the removal before the request, so that an error or a lost answer does not end it. Only the person can take it back, by stopping at Face ID.
      const attempt = removals.startRemoval(device, stayingPublicKeys, accountId);
      let answer;
      try {
        answer = await runRequest(() => turn(() => tryRequest(attempt, id, { passkey })));
      } catch (error) {
        const errorFor = attempt.wasRequested ? errorAfterRequest : errorWithoutRequest;
        throw await errorFor(attempt, device, error);
      }
      // A listed device with the same name that the sheet did not show is probably the removed device, approved again with a new public key.
      const isApprovedAgainUnderSameName = (listed) => listed.name === device.name && !stayingPublicKeys.includes(listed.publicKey);
      const isApprovedAgain = answer.wasAlreadyGone && phone.approvedOthers().some(isApprovedAgainUnderSameName);
      if (isApprovedAgain) throw new Error(`"${device.name}" was approved again since: remove it under Your devices`);
      try {
        phone.checkHubTakesNewKey(await phone.sync(), accountId);
        await turn(() => phone.makeNeededKey(accountId));
        return { ...phone.view(), passkeyRemoved: answer.passkeyRemoved };
      } catch (error) {
        const isShownGone = answer.isShownGone || isGoneFromList(attempt.removal);
        const result = isShownGone ? "The device was removed, but" : `It is not known whether "${device.name}" was removed, and`;
        throw new Error(`${result} the new key that keeps it from reading what comes next is not made yet: ${shortenText(error.message)}`);
      }
    }

    /** Sends the request. runRequest calls this again when the hub asks for Face ID. It returns when a list came and does not show the device as the person saw it, and throws otherwise. isShownGone is true when that list proves that the device is gone. */
    async function tryRequest(attempt, id, { passkey }) {
      await phone.ownAccountKeys();
      phone.noteTaken();
      removals.noteSending(attempt);
      const requestError = await postRemoval(attempt, id, passkey ? { passkey: "remove" } : undefined);
      if (!removals.wasStillListed(attempt.removal)) {
        // The hub answers 404 when the device was gone before this request.
        const wasAlreadyGone = requestError?.status === 404;
        // Null means that the request failed, so this page does not know whether the passkey was removed.
        const passkeyRemoved = requestError ? null : phone.list().passkeyRemoved === true;
        return { wasAlreadyGone, passkeyRemoved, isShownGone: isGoneFromList(attempt.removal) };
      }
      const wantsFaceId = requestError?.status === 428;
      if (wantsFaceId) removals.allowStopAgain(attempt);
      throw requestError || new Error("the hub still lists it. Try again.");
    }

    /** Sends the request, then checks the removals against the list that came after it. Returns the request's error or null, because the device may be gone even after an error. Throws only when no list came. */
    async function postRemoval(attempt, id, body) {
      let requestError = null;
      try {
        phone.takeList(await api("POST", `/api/devices/${encodeURIComponent(id)}/remove`, body));
      } catch (error) {
        requestError = error;
        if (!(await phone.readList())) {
          removals.noteUnanswered(attempt.removal);
          throw error;
        }
      }
      phone.compareRemovals({ isNewList: true });
      return requestError;
    }

    /** Returns the error to show when the request failed after it was sent. */
    async function errorAfterRequest(attempt, device, error) {
      // isSurelyThere is true, because a list that still shows the device came after the request.
      return errorForFinalRemoval(attempt, device, error, { isSurelyThere: true });
    }

    /** Returns the error to show when the hub did not take the request. */
    async function errorWithoutRequest(attempt, device, error) {
      // Another phone or tab may have removed the device since the last list, so read a new one.
      const isNewList = await turn(phone.readList).catch(() => false);
      // The page sets faceId on an error when the Face ID check did not go through.
      const isStoppedAtFaceId = Boolean(error.faceId) && removals.takeBack(attempt);
      const errorFor = isStoppedAtFaceId ? errorWhenStopped : errorWhenNotSent;
      return errorFor(attempt, device, error, isNewList);
    }

    /** The person stopped at Face ID, and the removal was deleted. */
    function errorWhenStopped(attempt, device, error, isNewList) {
      const isSurelyThere = isNewList && !removals.mayBeGone(attempt);
      return Object.assign(errorWhileListed(device.name, error, isSurelyThere), { faceId: true });
    }

    /** The request failed for another reason, so the removal still counts. */
    function errorWhenNotSent(attempt, device, error, isNewList) {
      removals.noteNotSent(attempt);
      phone.compareRemovals({ isNewList });
      const isSurelyThere = isNewList && !removals.mayBeGone(attempt);
      return errorForFinalRemoval(attempt, device, error, { isSurelyThere });
    }

    /** The error for a device that this page still lists. isSurelyThere is true when the list is new and no tab noted that the device may be gone. */
    function errorWhileListed(name, error, isSurelyThere) {
      return isSurelyThere ? notRemovedError([name], error.message) : unknownResultError(name, error.message);
    }

    /** Why the result is not known when the person stopped at Face ID. The hub may have sent no list since, or one for another account. */
    const whyUnknownAfterStop = (removal) => (isGoneFromList(removal) ? "the hub no longer lists it" : "no list from the hub shows that it is gone");

    /** The error for a removal that the person can no longer stop. If the device is still listed, this also notes that the person was told. */
    function errorForFinalRemoval({ removal }, { name }, error, { isSurelyThere }) {
      // No list that counts showed the device as the person saw it, but nothing proves that this request removed it.
      if (!removals.wasStillListed(removal)) return unknownResultError(name, error.faceId ? whyUnknownAfterStop(removal) : error.message);
      removals.notePersonTold(removal);
      return errorWhileListed(name, error, isSurelyThere);
    }

    /** Makes the new key that an earlier removal still needs, when the person presses Try again. */
    async function finishRemoval(runRequest = (request) => request()) {
      try {
        return await runRequest(() => turn(finishStep));
      } catch (error) {
        // Start with this page's own words, because the hub may have written the rest.
        throw removals.unfinishedToShow() ? new Error(`The removal is not finished: ${shortenText(error.message)}`) : error;
      }
    }

    async function finishStep() {
      const removalsBefore = removals.removalsToTell();
      await phone.syncStep();
      const { accountId } = phone.list();
      await phone.makeNeededKey(accountId);
      const stillListed = removalsBefore.filter(removals.wasStillListed);
      stillListed.forEach(removals.notePersonTold);
      if (stillListed.length) throw notRemovedError(removals.savedNamesOf(stillListed), "the hub still lists it. Press Remove beside it again");
      const isNeededElsewhere = removals.isAnyKeyNeeded() && !removals.neededKeyFor(accountId);
      if (isNeededElsewhere) throw new Error(OTHER_ACCOUNT_NEEDS_KEY);
      if (removals.unfinishedToShow()) throw new Error("another one was started meanwhile. Try again");
      return phone.view();
    }

    return { remove, finishRemoval };
  }

  return { create, inWords };
});
