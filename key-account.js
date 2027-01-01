// Which of the account keys on this phone belongs to an account (README "Encryption devices").
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.KeyAccount = api;
})(typeof self !== "undefined" ? self : this, () => {
  /** What a browser that holds only another account's key says, on every screen that says it. */
  const OTHER_ACCOUNT = { title: "This browser is set up for another Golemworks account.", text: "Open this account in a different browser." };
  const otherAccount = () => new Error(`${OTHER_ACCOUNT.title} ${OTHER_ACCOUNT.text}`);
  // The states of a device that asked for approval and has no key yet.
  const PENDING = ["committed", "approving", "revealed", "keyed"];

  function newestOf(accountKeys) {
    const epochs = Object.keys(accountKeys).map(Number);
    if (!epochs.length) return null;
    const epoch = Math.max(...epochs);
    return { epoch, key: accountKeys[epoch] };
  }

  /** The newest key held, whichever account it belongs to. */
  const newestHeld = (keys) => newestOf(keys?.accountKeys || {});

  const isNamedFor = (keys, epoch, accountId) => Boolean(accountId) && keys?.accountIds?.[epoch] === accountId;

  /** The keys to use for this account, by epoch: those that name it and those whose account is not known yet, never one that names another account. */
  function keysFor(keys, accountId) {
    const usable = ([epoch]) => !keys.accountIds?.[epoch] || isNamedFor(keys, epoch, accountId);
    return Object.fromEntries(Object.entries(keys?.accountKeys || {}).filter(usable));
  }

  /** The newest of them, named or not: an older one may be a key a removed device still has. None when only an unnamed key is left and a newer one names another account: the unnamed one may be that account's old key. */
  function newestFor(keys, accountId) {
    const newest = newestOf(keysFor(keys, accountId));
    if (!newest || isNamedFor(keys, newest.epoch, accountId)) return newest;
    return newestHeld(keys).epoch > newest.epoch ? null : newest;
  }

  /** The epoch of the newest key that names this account, or null. A key whose account is not known may be another account's. */
  function newestNamedEpoch(keys, accountId) {
    const epochs = Object.keys(keys?.accountKeys || {}).filter((epoch) => isNamedFor(keys, epoch, accountId));
    return epochs.length ? Math.max(...epochs.map(Number)) : null;
  }

  /** Whether a key held here names another account than this one. */
  function holdsOthers(keys, accountId) {
    const isOthers = (epoch) => Boolean(keys.accountIds?.[epoch]) && !isNamedFor(keys, epoch, accountId);
    return Object.keys(keys?.accountKeys || {}).some(isOthers);
  }

  /** The keys without those this device made itself, until the hub's list shows this device stored them: no other device can read what such a key seals before then. made: { [epoch]: { accountId, from } } or nothing. */
  function withoutUntaken(keys, made, list) {
    if (!made || !keys?.accountKeys) return keys;
    const inUse = ([epoch]) => !made[epoch] || isTaken(epoch, made[epoch], list);
    return { ...keys, accountKeys: Object.fromEntries(Object.entries(keys.accountKeys).filter(inUse)) };
  }

  /** Whether the hub's list shows that this device, by its public key (from), stored the key it made for this epoch. */
  function isTaken(epoch, { accountId, from }, list) {
    const own = list?.accountId === accountId && list.devices?.find((d) => d.mine);
    const isAsStored = Boolean(own) && own.publicKey === from && own.sealed?.epoch === Number(epoch);
    // While this phone's other page asks for approval, the record it keeps says the same.
    const isAsKept = Boolean(own?.held) && own.held.publicKey === from && own.held.epoch === Number(epoch);
    return isAsStored || isAsKept;
  }

  /** This device's record in the hub's list, or null. A computer's record is never this phone's. */
  const ownRecord = (list) => list?.devices?.find((d) => d.mine && d.kind !== "workshop") || null;

  /** This device's approved record in the hub's list, or null. While it asks again, the one it keeps (held) counts. */
  function approvedRecord(list) {
    const own = ownRecord(list);
    return PENDING.includes(own?.state) ? own.held || null : own;
  }

  /** Whether the hub's list shows a newer key in use than the newest one this device can use. It then lost that key, another page of it has it, or the key left it out: then the list has no approved record for it. While it asks again, the list doesn't say that a newer key waits for it, so the account's own epoch counts too. keys: without the untaken ones. Never true with no key at all. */
  function isBehind(keys, list, accountId) {
    const newest = newestFor(keys, accountId);
    if (!newest || !list || isOtherAccountsList(list, accountId)) return false;
    const own = ownRecord(list);
    const isApproved = Boolean(own) && !PENDING.includes(own.state);
    const inUse = isApproved ? [own.epoch] : [approvedRecord(list)?.epoch, list.epoch, list.floor];
    return inUse.some((epoch) => epoch > newest.epoch);
  }

  const isOtherAccountsList = (list, accountId) => Boolean(list.accountId) && list.accountId !== accountId;

  /** Whether the hub holds a newer key that another device made for this one: the next sync takes it. */
  function isNewerKeyWaiting(keys, list, accountId) {
    const newest = newestFor(keys, accountId);
    if (!newest || !list || isOtherAccountsList(list, accountId)) return false;
    return approvedRecord(list)?.rotation?.epoch > newest.epoch;
  }

  /** Whether no key held may be used for this account: this browser then makes no key for this account, asks for none and gives none. */
  const holdsOnlyOthers = (keys, accountId) => Boolean(newestHeld(keys) && !newestFor(keys, accountId));

  /** Whether a link is for another account than the one this browser is set up for: signedInAs is the account signed in here, or null. A new account's link never matches a key held before it. */
  function isLinkForAnother({ account = null, isNew = false }, { keys, signedInAs }) {
    if (isNew) return Boolean(signedInAs || newestHeld(keys));
    if (!account) return false;
    return Boolean((signedInAs && signedInAs !== account) || holdsOnlyOthers(keys, account));
  }

  /** Names the key that opened a computer's summary for this account. Only a holder of the key can seal one, and the account id is part of what the seal checks. */
  async function nameFromSummary(store, keys, epoch, accountId) {
    const key = keys.accountKeys?.[epoch];
    if (!key || keys.accountIds?.[epoch]) return false;
    return store.nameKey(epoch, key, accountId);
  }

  return { OTHER_ACCOUNT, otherAccount, newestHeld, isNamedFor, keysFor, newestFor, newestNamedEpoch, withoutUntaken, isTaken, approvedRecord, isBehind, isNewerKeyWaiting, holdsOnlyOthers, holdsOthers, isLinkForAnother, nameFromSummary };
});
