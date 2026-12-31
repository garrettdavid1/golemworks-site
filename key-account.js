// Which of the account keys on this phone belongs to an account (README "Encryption devices").
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.KeyAccount = api;
})(typeof self !== "undefined" ? self : this, () => {
  /** What a browser that holds only another account's key says, on every screen that says it. */
  const OTHER_ACCOUNT = { title: "This browser is set up for another Golemworks account.", text: "Open this account in a different browser." };
  const otherAccount = () => new Error(`${OTHER_ACCOUNT.title} ${OTHER_ACCOUNT.text}`);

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
    return Boolean(own) && own.publicKey === from && own.sealed?.epoch === Number(epoch);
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

  return { OTHER_ACCOUNT, otherAccount, newestHeld, isNamedFor, keysFor, newestFor, newestNamedEpoch, withoutUntaken, isTaken, holdsOnlyOthers, holdsOthers, isLinkForAnother, nameFromSummary };
});
