// Encrypted actions on the phone (README "Encrypted actions"): answers, messages and files sealed for a workshop; replies and relays opened.
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.Acts = api;
})(typeof self !== "undefined" ? self : this, () => {
  const KeyAccount = typeof require === "function" ? require("./key-account.js") : self.KeyAccount;
  const NOT_OPENED = "(a message this device cannot open)";
  const NOT_SEALED = "(not verified: the hub could have written this)";
  const NOT_APPROVED = "This device can't send until it is approved. Approve it from another device.";
  /** The refusal of a device with no account key in an account with encryption on. */
  const notApproved = () => Object.assign(new Error(NOT_APPROVED), { code: "no-key" });

  // Without its first words, so a line that starts with it in a capital still shows it.
  const OLD_KEY = "doesn't have your account's newest key.";
  /** The refusal of a device that is behind (KeyAccount.isBehind). nextStep: what the person does about it. */
  const oldKey = (nextStep = "Open Settings > Account to see what to do.") => Object.assign(new Error(`Not sent: this device ${OLD_KEY} ${nextStep}`), { code: "old-key" });

  /** One phone's sealing without the page. account() is GET /api/devices; shown() is the account id on the page, not compared when left out; newKeys() are the keys this device made and the hub has not answered for (enroll.js), if any; mayNeedNewKey: whether a removal on this device waits for its new key or may still need one. */
  function create({ E, store, account, shown = null, newKeys = () => null, mayNeedNewKey = () => false, memo = memoryMemo(), now = () => Date.now(), uuid = () => crypto.randomUUID() }) {
    let keys = null;
    // With the keys this device made and the hub has not answered for.
    let savedKeys = null;
    let accountId = null;
    // Whether the last check saw that the account has a newer key than the ones held here.
    let lastCheckSawNewerKey = false;
    const newest = () => KeyAccount.newestFor(keys, accountId);

    /** Null only for an account with encryption off. With it on, a phone that holds the account key always seals, whatever the hub says, and one that holds none throws. */
    async function sealing() {
      const list = await account();
      // After the list: the hub can hold that back until this phone has a newer key.
      savedKeys = await store.load();
      keys = KeyAccount.withoutUntaken(savedKeys, newKeys(), list);
      const firstUsedFor = memo.get("account");
      if (!KeyAccount.newestHeld(keys)) return withoutKey(list, firstUsedFor);

      accountId = accountToSealFor(list, firstUsedFor);
      if (!accountId) throw new Error("the hub did not say which account this is; nothing was sent");
      if (!newest()) throw new Error("the hub names a different account than this device's key belongs to; nothing was sent");
      if (isStuckOnOldKey(list)) throw KeyAccount.otherAccount();
      const isBehind = KeyAccount.isBehind(keys, list, accountId);
      const isNewerKeyWaiting = KeyAccount.isNewerKeyWaiting(keys, list, accountId);
      const sawNewerKey = isBehind || isNewerKeyWaiting;
      lastCheckSawNewerKey = sawNewerKey;

      if (firstUsedFor !== accountId) memo.set("account", accountId);
      markEncrypted(memo, [accountId]);
      return sealerFor({ accountId, key: newest(), isBehind, isNewerKeyWaiting, sawNewerKey });
    }

    /** The account a send goes to, refused where the hub's word and what this phone knows disagree. firstUsedFor: the account a key was first used for in this browser, if any. */
    function accountToSealFor(list, firstUsedFor) {
      const listed = list?.accountId;
      if (listed && KeyAccount.holdsOnlyOthers(keys, listed)) throw KeyAccount.otherAccount();
      const isKeyNamed = KeyAccount.isNamedFor(keys, KeyAccount.newestFor(keys, listed)?.epoch, listed);
      if (isKeyNamed) {
        // This browser may hold two accounts' keys, so the device list alone may not turn a message from the account on the page to the other one.
        const onPage = (shown ? shown() : listed) || firstUsedFor;
        if (onPage !== listed) throw new Error("the hub names two different accounts; nothing was sent. Try again in a moment");
        // The key's own account is enough: after Start over, the account first used in this browser may be another.
        return listed;
      }
      // A key that names no account stays with the one it was first used for, whatever the hub says now.
      if (firstUsedFor && listed && listed !== firstUsedFor) throw new Error("the hub names a different account than this device's key belongs to; nothing was sent");
      return firstUsedFor || listed;
    }

    /** Whether this account needs a newer key than the one held, and another account's key has its place in this browser. A removed device may still read under the old one. */
    function isStuckOnOldKey(list) {
      const heldEpoch = newest().epoch;
      const needsNewerKey = list?.rotationDue || list?.epoch > heldEpoch;
      const newestOfAnyAccount = KeyAccount.newestHeld(keys).epoch;
      return needsNewerKey && newestOfAnyAccount > heldEpoch;
    }

    /** No key here: null where encryption is off, else the refusal. info: GET /api/devices; keyAccountId: the account a key was first used for here, if any. */
    function withoutKey(info, keyAccountId) {
      const accountInList = info?.accountId;
      if (!accountInList) throw new Error("the hub did not say which account this is; nothing was sent");
      if (info.on) markEncrypted(memo, [accountInList]);

      // Encryption never goes off again, so one sign from before outweighs the hub's "off" now.
      const listSaysOff = info.on === false;
      const keyWasUsedHere = keyAccountId === accountInList;
      const seenOnBefore = wasEncrypted(memo, accountInList);
      if (!listSaysOff || keyWasUsedHere || seenOnBefore) throw notApproved();

      // Two answers that name two accounts: the "off" may be another account's (or a lie), so it lets nothing out.
      const accountOnPage = shown ? shown() : accountInList;
      if (!accountOnPage) throw new Error("the hub did not say which account this is; nothing was sent");
      if (accountOnPage !== accountInList) throw new Error("the hub names two different accounts; nothing was sent. Try again in a moment");
      return null;
    }

    /** What one check allows. A later check never loosens it, and only adds newer keys to open with. check.isBehind: seals nothing, because a removed device may have the older keys. check.isNewerKeyWaiting: another device made a newer key, which the page's next sync takes from the hub. */
    function sealerFor(check) {
      const place = (workshopId, kind, id) => ({ accountId: check.accountId, workshopId, kind, id: String(id) });

      function keyToSealWith() {
        if (check.isBehind) throw oldKey();
        return check.key;
      }

      /** An act for a workshop, sealed with this phone's clock as its seq (golemd refuses an old or repeated one). */
      function seal(workshopId, kind, id, body) {
        const { epoch, key } = keyToSealWith();
        return E.encryptRecord(key, place(workshopId, kind, id), body, { epoch, seq: now() });
      }

      /** A file for a workshop (secretstream), bound to a ref of its own; the message names the ref inside its seal. */
      function sealFile(workshopId, bytes) {
        const ref = uuid();
        const { epoch, key } = keyToSealWith();
        return { ref, blob: E.encryptFile(key, place(workshopId, "attachment", ref), bytes, { epoch }) };
      }

      const newestNow = () => KeyAccount.newestFor(keys, check.accountId);

      /** What a sealed record holds, or null when it does not open here (another key, moved, or changed). */
      function open(workshopId, kind, id, envelope) {
        return openWith(KeyAccount.keysFor(keys, check.accountId), place(workshopId, kind, id), envelope);
      }

      /** As open, under this account's newest key alone: a removed device still holds the older ones. Null while a newer one is not made, not in use yet, or not held here. */
      function openNewest(workshopId, kind, id, envelope) {
        const held = newestNow();
        const isInUse = Boolean(held) && KeyAccount.newestFor(savedKeys, check.accountId)?.epoch === held.epoch;
        // One sign of a newer key is enough: from this check, from a later one, or from a removal made on this phone.
        const mayBeOldKey = check.sawNewerKey || lastCheckSawNewerKey || mayNeedNewKey();
        if (!isInUse || mayBeOldKey) return null;
        return openWith({ [held.epoch]: held.key }, place(workshopId, kind, id), envelope);
      }

      return {
        seal, sealFile, open, openNewest, uuid,
        isBehind: () => check.isBehind,
        isNewerKeyWaiting: () => check.isNewerKeyWaiting,
        // The account this key seals for and its newest key, for the task reader's memo (public/task-merge.js).
        accountId: () => check.accountId,
        epoch: () => newestNow()?.epoch ?? null,
      };
    }

    function openWith(accountKeys, context, envelope) {
      if (!envelope) return null;
      try {
        return E.decryptRecord(accountKeys, context, envelope).body;
      } catch {
        return null;
      }
    }

    return { sealing };
  }

  /** Opens a golem's thread in place (a reply only under its own message and golem); with a key held, or none on an account known to be encrypted, unsealed words are marked unverified. */
  function openThread(acts, workshopId, golemId, items, { encrypted = false } = {}) {
    const list = items || [];
    // Edit acts on these: whose thread it is comes from the page, and a command or a thread only from the sealed words, never from the hub.
    for (const item of list) {
      delete item.command;
      delete item.parent;
      delete item.words;
      if (item.kind !== "link") Object.assign(item, { workshopId, golemId });
    }
    if (!acts) {
      // A hub that keeps this page from its key must not pass its own words off as the operator's; a sealed item has none here.
      if (!encrypted) return items;
      const messagesAndReplies = list.flatMap((item) => [item, ...(item.replies || [])]);
      for (const entry of messagesAndReplies) {
        if (entry.text) entry.text = `${NOT_SEALED} ${entry.text}`;
      }
      return items;
    }
    const lastMessage = list.filter((t) => t.kind === "message").at(-1);
    for (const item of list) {
      if (item.kind === "link") {
        const body = item.sealed ? acts.open(item.fromId, "link", item.id, item.sealed) : null;
        item.text = !item.sealed ? `${NOT_SEALED} ${item.text || ""}` : typeof body?.text === "string" ? body.text : NOT_OPENED;
        continue;
      }
      if (!item.sealed) item.text = `${NOT_SEALED} ${item.text || ""}`;
      else {
        const body = acts.open(workshopId, item.kind, item.id, item.sealed);
        const words = typeof body?.text === "string" ? body.text : "";
        // No Edit on it: the box would get this note, and the words held for a device that can open them would go.
        if (!body || body.golemId !== golemId) Object.assign(item, { text: NOT_OPENED, unopened: true });
        else if (item.kind === "answer" && typeof body.label === "string" && Number.isInteger(body.option)) item.text = words ? `${body.label}: ${words}` : body.label;
        else item.text = words || attachedOnly(body.files);
        // The words as sent (none for files alone): the Orchestrator chat matches them to the feed's copy.
        if (body && body.golemId === golemId) item.words = words;
        // A thumbs-up that answers a yes or no question: golemd files it as Yes, or as the words sent when the question was no longer open.
        if (body && body.golemId === golemId && typeof body.yes === "string") Object.assign(item, { text: "Yes", words: "Yes", lateWords: words });
        // A reply in a Chat thread: its first message's seq, so a queued one shows in that thread.
        if (body && body.golemId === golemId && Number.isInteger(body.parent) && body.parent > 0) item.parent = body.parent;
        // Sent as one of the golem's slash commands: Edit under Not sent puts it back as one.
        if (body && body.golemId === golemId && body.command === true) item.command = true;
        if (body && Array.isArray(body.files)) item.files = body.files.map((f) => String(f?.name || "file"));
      }
      for (const reply of item.replies || []) {
        if (!reply.sealed) {
          reply.text = `${NOT_SEALED} ${reply.text || ""}`;
          continue;
        }
        const body = acts.open(workshopId, "reply", reply.id, reply.sealed);
        // A reply golemd sealed with no message id (after its restart) belongs under the golem's latest message only.
        const placed = body && body.golemId === golemId && (body.saidId === item.id || (body.saidId == null && item === lastMessage));
        reply.text = placed && typeof body.text === "string" ? body.text : NOT_OPENED;
      }
    }
    return items;
  }

  const attachedOnly = (files) => (Array.isArray(files) && files.length ? `(${files.length} attachment${files.length === 1 ? "" : "s"})` : "");

  /** An act goes plain to a workshop holding no account key yet: only before require, never to one this phone opened sealed. */
  function plainFor(feed, workshopId, { everSealed = false } = {}) {
    if (everSealed || feed?.encryption?.required === true) return false;
    const w = (feed?.workshops || []).find((x) => x.id === workshopId);
    return Boolean(w && w.holdsKey === false && !w.sealed);
  }

  /** The Projects list's drag ({ key, from, to }) or arrow ({ key, from, by }), sealed as kind project-priority under an id of its own; from is the place Mobile showed. There is no plain one. */
  function projectMove(acts, workshopId, { key, from, to = null, by = null }) {
    const place = to !== null;
    if (typeof key !== "string" || !Number.isSafeInteger(from) || from < 1 || place === (by !== null) || (place && !(Number.isSafeInteger(to) && to >= 1)) || (!place && by !== 1 && by !== -1)) throw new Error("a project moves to a place or one step up or down");
    const id = acts.uuid();
    return { id, sealed: acts.seal(workshopId, "project-priority", id, place ? { key, from, to } : { key, from, by }) };
  }

  /** A workspace's arrow in Settings ({ workspace, from, by }), sealed as kind workspace-order under an id of its own; from is the list Mobile showed, first first. There is no plain one. */
  function workspaceMove(acts, workshopId, { workspace, from, by }) {
    if (typeof workspace !== "string" || !workspace || !Array.isArray(from) || !from.includes(workspace) || (by !== 1 && by !== -1)) throw new Error("a workspace moves one step up or down");
    const id = acts.uuid();
    return { id, sealed: acts.seal(workshopId, "workspace-order", id, { workspace, from, by }) };
  }

  /** Start golem, sealed as kind start-task under an id of its own: the task and each of its fields that reaches the golem's brief, as this phone showed them; golemd refuses one its copy does not match. */
  function taskStart(acts, workshopId, task) {
    if (typeof task?.id !== "string" || typeof task.title !== "string") throw new Error("no such task; look again");
    const id = acts.uuid();
    const shown = Object.fromEntries(["key", "title", "notes", "workspace", "priority", "due"].map((field) => [field, task[field] ?? null]));
    return { workshopId, id, sealed: acts.seal(workshopId, "start-task", id, { taskId: task.id, shown }) };
  }

  const PROPOSAL = ["workspaces", "projects", "buckets", "order", "unpin", "aging", "maxWaitMinutes"];
  function orderChange({ proposal, seen } = {}) {
    const fields = Object.keys(proposal || {});
    if (!fields.length || fields.some((f) => !PROPOSAL.includes(f)) || typeof seen !== "string" || !seen) throw new Error("a run order change names what changes and the order it was made from");
    return { proposal, seen };
  }

  /** Golem Priority's Apply ({ proposal, seen }), sealed as kind golem-priority under an id of its own; seen is the version of the order Mobile showed. There is no plain one. */
  function priorityApply(acts, workshopId, change) {
    const id = acts.uuid();
    return { id, sealed: acts.seal(workshopId, "golem-priority", id, orderChange(change)) };
  }

  /** The same change asked as a preview: kind priority-ask, which golemd never takes as an Apply. */
  function priorityAsk(acts, workshopId, change) {
    const id = acts.uuid();
    return { id, sealed: acts.seal(workshopId, "priority-ask", id, orderChange(change)) };
  }

  /** Start now, Cancel or a move on a queued launch, sealed as kind queue-act; a move says where Mobile showed it (from). */
  function queueAct(acts, workshopId, { queueId, action, from, place, bucket }) {
    const startsOrCancels = action === "start" || action === "cancel";
    const toAPlace = Number.isSafeInteger(place) && place >= 1;
    const moves = action === "move" && Boolean(from) && toAPlace;
    if (typeof queueId !== "string" || !(startsOrCancels || moves)) throw new Error("a queued launch is started, canceled or moved to a place");
    const act = { queueId, action };
    if (moves) Object.assign(act, { from, place }, bucket ? { bucket } : {});
    const id = acts.uuid();
    return { id, sealed: acts.seal(workshopId, "queue-act", id, act) };
  }

  /** Archive on the Threads list ({ parent, seq } as this phone showed it, or { allRead } with [first message, newest reply] of each thread it shows as read, or { finished } with the same of each that looks finished), sealed as kind quiet-archive under an id of its own; Undo and Move back ({ parents }) as quiet-unarchive; a thread's seen mark ({ parent, seq, seen: true }) as quiet-seen, and Mark unread ({ unread: a message's seq }) as quiet-unread. */
  function threadsMove(acts, workshopId, { parent, seq, seen, unread, allRead, finished, parents }) {
    const isNumber = (n) => Number.isSafeInteger(n) && n > 0;
    const id = acts.uuid();
    const sealed = (kind, body) => ({ id, sealed: acts.seal(workshopId, kind, id, body) });
    if (Array.isArray(parents) && parents.length && parents.every(isNumber)) return sealed("quiet-unarchive", { parents });
    const arePairs = (threads) => Array.isArray(threads) && threads.length > 0 && threads.flat().every(isNumber);
    if (arePairs(allRead)) return sealed("quiet-archive", { allRead: true, threads: allRead });
    if (arePairs(finished)) return sealed("quiet-archive", { finished: true, threads: finished });
    if (isNumber(unread)) return sealed("quiet-unread", { seq: unread });
    if (!isNumber(parent) || !isNumber(seq)) throw new Error("a thread is archived by its message numbers");
    return sealed(seen ? "quiet-seen" : "quiet-archive", { parent, seq });
  }

  /** Remembers that encryption was seen on, for an account or a computer, by id. Never taken back: an account's encryption does not go off again. */
  function markEncrypted(memo, ids) {
    for (const id of ids) {
      if (id && !wasEncrypted(memo, id)) memo.set(`encrypted:${id}`, "1");
    }
  }

  const wasEncrypted = (memo, id) => Boolean(id && memo.get(`encrypted:${id}`));

  function memoryMemo() {
    const map = new Map();
    return { get: (k) => map.get(k) ?? null, set: (k, v) => map.set(k, v) };
  }

  // A copy of each storage's memo, held until the page closes: a full or blocked storage keeps nothing.
  const memoryCopies = new WeakMap();

  /** The page's memo: localStorage, so the account a key was first used for outlives a reload. */
  function localMemo(storage) {
    const key = (k) => `golemworks-acts:${k}`;
    if (!memoryCopies.has(storage)) memoryCopies.set(storage, new Map());
    const memoryCopy = memoryCopies.get(storage);
    return {
      get: (k) => {
        try {
          return storage.getItem(key(k)) ?? memoryCopy.get(k) ?? null;
        } catch {
          return memoryCopy.get(k) ?? null;
        }
      },
      set: (k, v) => {
        memoryCopy.set(k, v);
        try {
          storage.setItem(key(k), v);
        } catch {}
      },
    };
  }

  return { create, notApproved, NOT_APPROVED, oldKey, OLD_KEY, markEncrypted, wasEncrypted, openThread, localMemo, plainFor, projectMove, workspaceMove, taskStart, priorityApply, priorityAsk, queueAct, threadsMove };
});
