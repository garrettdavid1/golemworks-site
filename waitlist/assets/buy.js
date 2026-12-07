"use strict";
// Shows the buy button once the hub sells (hub README "Buying"), at the first round's price while it has places.
const buy = document.querySelector(".buy[data-hub]");
if (buy) {
  fetch(`${buy.dataset.hub}/api/checkout/availability`, { credentials: "include" })
    .then((response) => (response.ok ? response.json() : null))
    .then((got) => {
      if (!got) return;
      if (!got.firstRound) {
        buy.querySelector("#buy").textContent = "Buy now for $399";
        for (const early of document.querySelectorAll(".pricing .early")) early.textContent = "The first 50 places at $199 are taken.";
      }
      for (const note of document.querySelectorAll(".no-checkout")) note.hidden = true;
      buy.hidden = false;
    })
    .catch(() => {});
}
