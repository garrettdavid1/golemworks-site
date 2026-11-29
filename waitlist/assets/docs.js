"use strict";
// The guide's search: topics holding every word stay in the list.
(function () {
  const input = document.getElementById("q");
  const items = [...document.querySelectorAll("#guide-topics li")];
  const none = document.getElementById("guide-none");
  let index = null;
  const apply = () => {
    const words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
    let shown = 0;
    for (const item of items) {
      const text = index.get(item.dataset.id) || item.textContent.toLowerCase();
      item.hidden = !words.every((word) => text.includes(word));
      if (!item.hidden) shown += 1;
    }
    none.hidden = shown > 0;
  };
  input.addEventListener("input", async () => {
    if (!index) {
      const response = await fetch("/docs/search.json").catch(() => null);
      index = new Map(response?.ok ? (await response.json()).map((t) => [t.id, t.text]) : []);
    }
    apply();
  });
  document.getElementById("guide-search").addEventListener("submit", (event) => event.preventDefault());
})();
