// Search in Mobile's Overlord chat (README "Overlord chat", Search): the words golemd found, marked, and where a result opens.
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.ChatSearch = factory();
})(typeof self !== "undefined" ? self : this, () => {
  // Typing waits this long before asking golemd, so a word is one search, not one per letter.
  const WAIT_MS = 250;
  // A message jumped to stays marked this long.
  const FOUND_MS = 2000;
  // As golemd checks a search's id.
  const ID = /^[\w-]{8,80}$/;

  /** A snippet cut into its runs, each { text, hit }: hit where one of words is, in any case. */
  function marks(text, words) {
    const source = String(text ?? "");
    const lower = source.toLowerCase();
    const wanted = [...new Set((Array.isArray(words) ? words : []).map((w) => String(w).toLowerCase()).filter(Boolean))];
    const hits = new Array(source.length).fill(false);
    for (const word of wanted) for (let at = lower.indexOf(word); at >= 0; at = lower.indexOf(word, at + word.length)) hits.fill(true, at, at + word.length);
    const runs = [];
    for (let i = 0; i < source.length; i++) {
      const last = runs.at(-1);
      if (last && last.hit === hits[i]) last.text += source[i];
      else runs.push({ text: source[i], hit: hits[i] });
    }
    return runs;
  }

  /**
   * Where a search result opens: "thread" for a reply, "chat" for any other message.
   * A result with its text is one this phone's chat does not hold, so it opens in the "reader"; a reply does so only when golemd can't send older threads (readsThreads).
   */
  const target = (r, { readsThreads = false } = {}) => {
    if (r.parent && readsThreads) return "thread";
    if (typeof r.text === "string") return "reader";
    return r.parent ? "thread" : "chat";
  };

  /** Who wrote it, as the result list names them. */
  const who = (r, name) => {
    if (r.kind !== "you") return r.source || name;
    return r.note ? "Your note" : "You";
  };

  /** The line over the results: typed, the words searched, golemd's answer for them (null while none), and the error when it failed. */
  function status({ typed, asked, reading, found, failed }) {
    if (!typed) return "Type words to find the messages that hold all of them, newest first, in Chat and in threads.";
    if (failed && asked === typed) return failed;
    if (asked !== typed || reading === typed || !found) return "Searching…";
    if (!found.results.length) return `No message holds "${typed}".`;
    return found.more ? `The newest ${found.results.length} shown; add a word to narrow it.` : "";
  }

  return { marks, target, who, status, WAIT_MS, FOUND_MS, ID };
});
