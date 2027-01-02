// Threads in Mobile's Overlord chat (README "Overlord chat", Threads): which messages the main chat shows and which a thread holds.
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.ChatThreads = factory();
})(typeof self !== "undefined" ? self : this, () => {
  // What a thumbs-up says in the message's thread, as golemd types it.
  const ACK_WORDS = "Acknowledged";
  const YES_WORDS = "Yes";

  /** Whether the feed came from a golemd that keeps threads: only then does a message offer Reply, since an older one would drop the thread. */
  const threaded = (view) => Boolean(view && view.replies && typeof view.replies === "object");

  const inThread = (item) => Number.isInteger(item?.said?.parent) && item.said.parent > 0;

  /** The main chat: messages in no thread, each thread's first message carrying its summary (one older than the feed, from roots, at its place by seq); queued sends and extras of a thread left to it. */
  function main(view, waiting = [], extra = []) {
    if (!threaded(view)) return { entries: view?.entries || [], waiting, extra };
    const held = new Set((view.entries || []).map((e) => e.seq));
    const older = Object.values(view.roots || {}).filter((r) => !held.has(r.seq) && view.replies[r.seq]?.count);
    const entries = [...older, ...(view.entries || []).filter((e) => !e.parent)].sort((a, b) => a.seq - b.seq).map((e) => (view.replies[e.seq]?.count ? { ...e, replies: view.replies[e.seq] } : e));
    return { entries, waiting: waiting.filter((w) => !inThread(w)), extra: extra.filter((e) => !inThread(e)) };
  }

  /** A thread's summary. The feed's replies cover only threads with messages in the feed; the Threads list and the archived list cover older ones. */
  function summaryOf(view, root) {
    const listed = [...(view?.threads || []), ...(view?.archivedThreads || [])];
    return view?.replies?.[root] || listed.find((t) => t.seq === root) || null;
  }

  /** One thread: its first message (from the feed, or roots when older), its replies, and this phone's queued sends in it. */
  function of(view, root, waiting = []) {
    const entries = view?.entries || [];
    const first = entries.find((e) => e.seq === root) || view?.roots?.[root] || null;
    const replies = entries.filter((e) => e.parent === root);
    return { first, entries: [first, ...replies].filter(Boolean), waiting: waiting.filter((w) => w.said?.parent === root), summary: summaryOf(view, root) };
  }

  // The kinds of message golemd counts in a thread's reply count.
  const COUNTED = new Set(["you", "orchestrator", "note", "ask", "output"]);

  /**
   * A loaded message with the thumbs-up given since it was loaded.
   * golemd marks only the messages in the feed (acked, saidYes, yesLost), so for a loaded one the marks are read from the replies in entries that name it (ack).
   */
  function withThumbsUp(message, entries) {
    const thumbs = entries.filter((e) => e.ack === message.seq);
    if (!thumbs.length) return message;
    // A Yes that golemd could not deliver can be given again; an Acknowledge counts either way.
    const isLost = (thumb) => thumb.text === YES_WORDS && thumb.unconfirmed;
    const given = thumbs.find((thumb) => !isLost(thumb));
    if (!given) return { ...message, yesLost: Math.max(message.yesLost || 0, thumbs.length) };
    return { ...message, acked: true, ...(given.text === YES_WORDS ? { saidYes: true } : {}) };
  }

  /**
   * The feed (view) with the loaded pages of thread root (fetched, from join) added.
   * Only messages older or newer than the feed's are added: one from inside its range that the feed lacks was deleted.
   * lastSummary is used when the feed no longer has a summary of the thread.
   */
  function withFetched(view, root, fetched, lastSummary = fetched?.summary) {
    if (!view || !fetched) return view;
    const entries = view.entries || [];
    const oldest = entries[0]?.seq ?? Infinity;
    const newest = entries.at(-1)?.seq ?? 0;
    const older = fetched.entries.filter((e) => e.seq < oldest);
    const newer = fetched.entries.filter((e) => e.seq > newest && e.seq >= oldest);
    const joined = [...older, ...entries, ...newer];
    const marked = (message) => withThumbsUp(message, joined);
    // golemd's Threads list has every thread that is unread or has an open question, so a thread missing from it has neither.
    const keptSummary = lastSummary && Array.isArray(view.threads) ? { ...lastSummary, asking: false, unread: 0 } : lastSummary;
    return {
      ...view,
      entries: [...older.map(marked), ...entries, ...newer],
      roots: fetched.first ? { [root]: marked(fetched.first), ...view.roots } : view.roots,
      replies: summaryOf(view, root) || !keptSummary ? view.replies : { ...view.replies, [root]: keptSummary },
    };
  }

  const countReplies = (entries) => entries.filter((e) => COUNTED.has(e.kind)).length;

  /**
   * Whether this phone's copy of a thread (from of) differs from golemd's, going by golemd's summary: replies are missing here,
   * or a page loaded earlier (fetched) holds a reply deleted since or a question answered since.
   */
  function isOutOfDate(thread, fetched) {
    if (!thread.first) return true;
    const count = thread.summary?.count || 0;
    const held = countReplies(thread.entries.filter((e) => e !== thread.first)) + (fetched?.earlier || 0);
    if (held < count) return true;
    if (!fetched) return false;
    const isAskingChanged = Boolean(thread.summary?.asking) !== Boolean(fetched.summary?.asking);
    return held > count || isAskingChanged;
  }

  /** Whether the thread's newest reply is here, going by golemd's summary. */
  function holdsNewest(thread) {
    const newestHeld = thread.entries.filter((e) => COUNTED.has(e.kind)).at(-1)?.seq || 0;
    return newestHeld >= (thread.summary?.lastSeq || 0);
  }

  /** The oldest reply of thread root in the feed, or null. golemd is asked only for replies older than this one. */
  const oldestReply = (view, root) => (view?.entries || []).find((e) => e.parent === root)?.seq ?? null;

  /**
   * Joins a page golemd sent to the pages already loaded (held).
   * isEarlier: page comes just before them, so it goes in front.
   * Otherwise page is newer. The loaded replies older than it are kept only when their number matches what golemd says comes before it; if not, page replaces them.
   */
  function join(held, page, { isEarlier = false } = {}) {
    if (!held) return page;
    if (isEarlier) return { ...held, first: page.first || held.first, entries: [...page.entries, ...held.entries], earlier: page.earlier };
    const older = held.entries.filter((e) => e.seq < page.entries[0]?.seq);
    if (!page.earlier || countReplies(older) + held.earlier !== page.earlier) return page;
    // No question is open in the thread now, so an older page that still shows one open is out of date.
    if (!page.summary?.asking && older.some((e) => e.kind === "ask" && e.open)) return page;
    return { ...page, entries: [...older, ...page.entries], earlier: held.earlier };
  }

  /** The thread a message is in: a reply's first message, else its own seq. */
  function rootOf(view, seq) {
    const entry = (view?.entries || []).find((e) => e.seq === seq);
    return entry?.parent || seq;
  }

  /** Where a push's message (seq=) shows: { thread: its thread's first message, or null in the main chat, seq }; null while the feed does not hold it yet. */
  function landing(view, seq) {
    const entry = Number.isInteger(seq) && seq > 0 ? (view?.entries || []).find((e) => e.seq === seq) : null;
    if (!entry) return null;
    return { thread: threaded(view) && Number.isInteger(entry.parent) && entry.parent > 0 ? entry.parent : null, seq };
  }

  /** The reply row's words: "1 reply" or "4 replies". */
  const count = (n) => (n === 1 ? "1 reply" : `${n} replies`);

  /** The Threads list, newest reply first: golemd's own when it sends one, else made from the summaries and the messages this record holds (an older golemd). */
  function list(view) {
    if (!threaded(view)) return [];
    if (Array.isArray(view.threads)) return view.threads;
    const bySeq = new Map([...Object.values(view.roots || {}), ...(view.entries || [])].map((e) => [e.seq, e]));
    const line = (e) => e && { seq: e.seq, kind: e.kind, at: e.at, text: String(e.text || ""), ...(e.source ? { source: String(e.source) } : {}) };
    return Object.entries(view.replies)
      .map(([seq, summary]) => ({ seq: Number(seq), ...summary, first: line(bySeq.get(Number(seq))), last: line(bySeq.get(summary.lastSeq)) }))
      .filter((t) => t.first && t.count > 0 && !t.archived)
      .sort((a, b) => (b.lastSeq || 0) - (a.lastSeq || 0));
  }

  /** Threads with replies not seen yet: the Threads button's count. */
  const unread = (view) => (!threaded(view) ? 0 : Number.isInteger(view.threadsUnread) ? view.threadsUnread : Object.values(view.replies).filter((r) => r && r.unread > 0 && !r.archived).length);

  /** The newest reply the thread shows, or its summary names when this record holds fewer: what seen marks up to. */
  const newest = (thread) => thread.entries.reduce((max, e) => (Number.isInteger(e.seq) ? Math.max(max, e.seq) : max), Number(thread.summary?.lastSeq) || 0);

  /** The record as it reads once thread root is seen: no unread replies on it, in its summary, the Threads list and the Threads count, before golemd's next record says so. */
  function read(view, root) {
    const summary = threaded(view) ? summaryOf(view, root) : null;
    if (!summary?.unread) return view;
    const out = { ...view };
    if (view.replies[root]) out.replies = { ...view.replies, [root]: { ...view.replies[root], unread: 0 } };
    if (Array.isArray(view.threads)) out.threads = view.threads.map((t) => (t.seq === root ? { ...t, unread: 0 } : t));
    if (Array.isArray(view.archivedThreads)) out.archivedThreads = view.archivedThreads.map((t) => (t.seq === root ? { ...t, unread: 0 } : t));
    // The count leaves archived threads out already.
    const isArchived = summary.archived || (view.archivedThreads || []).some((t) => t.seq === root);
    if (Number.isInteger(view.threadsUnread) && !isArchived) out.threadsUnread = Math.max(0, view.threadsUnread - 1);
    return out;
  }

  /** A thread's one mark: ask (a question waits for the operator, before anything else), new (replies not seen) or read. */
  const stateOf = (thread) => (thread.asking ? "ask" : thread.unread > 0 ? "new" : "read");

  /** What Archive all read would take: { threads, exact }. The record's archivable names them; one from an older golemd has none, so exact is false and a thread with work going on may be in it. */
  function archivable(view) {
    const read = list(view).filter((t) => stateOf(t) === "read" && !t.working);
    if (!Array.isArray(view?.archivable)) return { threads: read, exact: false };
    const named = new Set(view.archivable);
    return { threads: read.filter((t) => named.has(t.seq)), exact: true };
  }

  /** Archive all read's question for n threads: { title, text, go }. */
  function archiveQuestion(n, exact) {
    const threads = n === 1 ? "1 read thread" : `${n} read threads`;
    const back = `${n === 1 ? "It comes" : "They come"} back when a new reply or question arrives.`;
    if (exact) return { title: `Archive ${threads}?`, text: back, go: `Archive ${n}` };
    return { title: `Archive up to ${threads}?`, text: `Any with work going on stay. ${back}`, go: "Archive" };
  }

  /** The threads the Overlord marked as looking finished (finished: { reason, at }); one with something new in it has no mark. */
  const finished = (view) => list(view).filter((t) => t.finished && !t.asking && !t.working);

  /** How many look finished, as the line over the list says it; more: others the record had no room for, which come once these are archived. */
  function finishedCount(n, more = 0) {
    if (more) return `${n + more} threads look finished, the newest ${n} are here`;
    return n === 1 ? "1 thread looks finished" : `${n} threads look finished`;
  }

  /** Archive all's question for the n threads that look finished: { title, text, go }. */
  function finishedQuestion(n) {
    if (n === 1) return { title: "Archive 1 thread that looks finished?", text: "New replies in it count as read. It comes back when a new reply or question arrives.", go: "Archive 1" };
    return { title: `Archive ${n} threads that look finished?`, text: "New replies in them count as read. They come back when a new reply or question arrives.", go: `Archive ${n}` };
  }

  /** The record with this phone's own archives and Undos in it before golemd's next one says so. holds: by first message's seq, { archived, lastSeq, until, rev }, dropped once the record is as new as golemd's answer (rev, against its archiveRev), past until, or once something newer is in the thread. Till then one stays even when the record agrees: an older record may still be on its way after an Undo. */
  function held(view, holds, now = Date.now()) {
    if (!holds?.size || !view?.archives || !Array.isArray(view.threads)) return view;
    const out = { ...view, threads: [...view.threads], archivedThreads: [...(view.archivedThreads || [])] };
    for (const [seq, hold] of holds) {
      const from = hold.archived ? out.threads : out.archivedThreads;
      const to = hold.archived ? out.archivedThreads : out.threads;
      const at = from.findIndex((t) => t.seq === seq);
      if ((hold.archived && from[at]?.lastSeq > hold.lastSeq) || now > hold.until || view.archiveRev >= hold.rev) holds.delete(seq);
      if (at < 0 || !holds.has(seq)) continue;
      const [thread] = from.splice(at, 1);
      to.push(thread);
      const step = hold.archived ? 1 : -1;
      out.archivedCount = Math.max(0, (out.archivedCount || 0) + step);
      if (thread.unread > 0 && Number.isInteger(out.threadsUnread)) out.threadsUnread = Math.max(0, out.threadsUnread - step);
    }
    out.archivedThreads.sort((a, b) => b.lastSeq - a.lastSeq);
    return out;
  }

  // The Threads list's order and filter, kept on this phone: latest message first (default) or newest thread first, and all threads or only those with unread replies.
  const SORTS = ["latest", "started"];
  const VIEW_KEY = "gwh-threads-view";
  const tidy = (prefs) => ({ sort: SORTS.includes(prefs?.sort) ? prefs.sort : "latest", unreadOnly: prefs?.unreadOnly === true });

  /** The list as the operator chose to see it: latest (newest reply first; the first message for a thread with no reply seq) or started (first message newest first); unreadOnly keeps threads with replies not seen. */
  function arrange(threads, prefs) {
    const { sort, unreadOnly } = tidy(prefs);
    const key = sort === "started" ? (t) => t.seq : (t) => Math.max(t.seq, Number(t.lastSeq) || 0);
    return threads.filter((t) => !unreadOnly || t.unread > 0).sort((a, b) => key(b) - key(a));
  }

  /** The chosen order and filter in this device's storage; a missing or broken value reads as the default, and a refused write keeps it for this session only. */
  function viewPrefs(storage) {
    let held = null;
    return {
      get() {
        if (held) return held;
        try {
          return (held = tidy(JSON.parse(storage?.getItem(VIEW_KEY) || "null")));
        } catch {
          return (held = tidy(null));
        }
      },
      set(prefs) {
        held = tidy({ ...this.get(), ...prefs });
        try {
          storage?.setItem(VIEW_KEY, JSON.stringify(held));
        } catch {}
        return held;
      },
    };
  }

  return { threaded, main, of, withFetched, isOutOfDate, holdsNewest, oldestReply, join, rootOf, landing, count, newest, read, list, unread, arrange, viewPrefs, stateOf, archivable, archiveQuestion, finished, finishedCount, finishedQuestion, held, ACK_WORDS };
});
