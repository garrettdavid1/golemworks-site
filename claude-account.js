// The AI account (Claude or Codex) a golem runs on, when its workshop has more than one (golemd names each): Mobile says "AI account" with it, since Settings > Accounts is the hub account.
"use strict";

const ClaudeAccount = (() => {
  const MAX_NAME = 30;
  const MAX_ACCOUNTS = 8;
  const MAX_WINDOWS = 4;
  const MAX_LABEL = 24;
  const CODEX_LIMITS = ["read", "unread", "none"];
  const TIP_MS = 8000;

  /** The name as Mobile shows it: one line, trimmed, at most 30 characters; else null (one account, or an older golemd). A sealed summary skips the hub's cleaning (src/summary.js), so the phone checks again. */
  function name(value) {
    if (typeof value !== "string") return null;
    const flat = value.replace(/[\u0000-\u001f\u007f]+/g, " ").trim();
    // Never an email: golemd sends the name the operator gave, and Mobile shows nothing shaped like an address.
    if (!flat || /\S@\S/.test(flat)) return null;
    return flat.length > MAX_NAME ? `${flat.slice(0, MAX_NAME - 1)}…` : flat;
  }

  const label = (account) => `AI account: ${account}`;

  /** Words in place of a Codex account's bars, with no reading or no plan limits; null when it has bars. */
  function codexWords(codex) {
    if (codex.limits === "none") return "No plan limits: Codex reports none for this account, as for a sign-in with a key.";
    return codex.windows.length ? null : "No reading yet: Codex gives one with a golem's next reply.";
  }

  const dateText = (value) => (typeof value === "string" && Number.isFinite(Date.parse(value)) ? value : null);

  /** A Codex account's limits, checked again: a sealed summary skips the hub's cleaning. */
  function codexOf(codex) {
    if (!CODEX_LIMITS.includes(codex?.limits)) return {};
    const named = (Array.isArray(codex.windows) ? codex.windows : []).filter((window) => typeof window?.label === "string");
    const windows = named.slice(0, MAX_WINDOWS).map((window) => ({ ...window, label: window.label.slice(0, MAX_LABEL), resetsAt: dateText(window.resetsAt) }));
    return { codex: { limits: codex.limits, windows, updatedAt: dateText(codex.updatedAt) } };
  }

  /** Each AI account's plan bars from usage.accounts, at most 8 with a name; null with none (one account): the workshop's own weekly and 5-hour bars then. */
  function groups(usage) {
    if (!Array.isArray(usage?.accounts)) return null;
    const kept = usage.accounts.slice(0, MAX_ACCOUNTS).map((a) => ({ account: name(a?.name), kind: ["personal", "company"].includes(a?.kind) ? a.kind : null, off: a?.off === true, weekly: a?.weekly ?? null, fiveHour: a?.fiveHour, stale: a?.stale === true, ...codexOf(a?.codex) })).filter((a) => a.account);
    return kept.length ? kept : null;
  }

  /** The name as a tag: a tap spells out "AI account: <name>" in place for 8 seconds (a meta line clips anything that floats) and does not open the card it sits in; screen readers always hear the words, title and aria-label carry them too. */
  function tag(h, account) {
    const said = label(account);
    let timer = null;
    const node = h("span", { class: "account-tag", role: "note", title: said, "aria-label": said }, [h("span", { class: "account-said" }, "AI account: "), account]);
    const close = () => (clearTimeout(timer), node.removeAttribute("data-open"));
    const open = (ms) => (node.setAttribute("data-open", ""), (timer = setTimeout(close, ms)));
    // Fleet redraws on every feed event: a tag drawn again inside its 8 seconds starts open.
    if (shown?.account === account && shown.until > Date.now()) open(shown.until - Date.now());
    node.addEventListener("click", (event) => {
      event.stopPropagation();
      event.preventDefault();
      if (node.hasAttribute("data-open")) return (shown = null), close();
      shown = { account, until: Date.now() + TIP_MS };
      open(TIP_MS);
    });
    return node;
  }
  let shown = null;

  /** A meta line's parts joined by " · ", the account's tag after the first (the workshop); the plain string when there is no account, as before. */
  function meta(h, parts, account) {
    const kept = parts.filter(Boolean);
    const named = name(account);
    if (!named) return kept.join(" · ");
    const items = [...kept.slice(0, 1), tag(h, named), ...kept.slice(1)];
    return items.flatMap((item, i) => (i ? [" · ", item] : [item]));
  }

  return { name, label, groups, codexWords, tag, meta, MAX_NAME, MAX_ACCOUNTS };
})();

if (typeof module !== "undefined") module.exports = ClaudeAccount;
