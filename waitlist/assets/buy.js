"use strict";
// A 404 means the hub does not sell, so the waitlist takes Buy's place; once the first 50 sell, the $399 lines replace the struck $199 ones (README "Buying").
const buys = [...document.querySelectorAll(".buy[data-hub]")];
if (buys.length) {
  fetch(`${buys[0].dataset.hub}/api/checkout/availability`, { credentials: "include" })
    .then(async (response) => {
      if (response.status === 404) {
        for (const buy of buys) buy.hidden = true;
        for (const note of document.querySelectorAll(".no-checkout")) note.hidden = false;
        return;
      }
      if (!response.ok) return;
      const { firstRound } = await response.json();
      if (firstRound) return;
      for (const note of document.querySelectorAll(".early-note")) note.textContent = "$399 one-time.";
      for (const line of document.querySelectorAll(".first-round")) line.hidden = true;
      for (const line of document.querySelectorAll(".full-price")) line.hidden = false;
    })
    .catch(() => {});
}
