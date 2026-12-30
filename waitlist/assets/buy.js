"use strict";
// Buy as the hub sells now (README "Buying"): the waitlist takes its place on a 404 (not selling) or with no place left; once the first 50 sell, the $399 lines replace the $199 ones.
const buys = [...document.querySelectorAll(".buy[data-hub]")];

function showWaitlist() {
  for (const buy of buys) buy.hidden = true;
  for (const note of document.querySelectorAll(".no-checkout")) note.hidden = false;
}

function showPlaces(text) {
  for (const line of document.querySelectorAll(".places")) {
    line.textContent = text;
    line.hidden = false;
  }
}

// A double click would start two checkouts and hold two places.
const AGAIN_MS = 5000;
let clickedAt = Number.NEGATIVE_INFINITY;
for (const buy of buys) {
  buy.querySelector(".btn").addEventListener("click", (event) => {
    if (event.timeStamp - clickedAt < AGAIN_MS) event.preventDefault();
    else clickedAt = event.timeStamp;
  });
}

if (buys.length) {
  fetch(`${buys[0].dataset.hub}/api/checkout/availability`, { credentials: "include" })
    .then(async (response) => {
      if (response.status === 404) return showWaitlist();
      if (!response.ok) return;
      const { firstRound, places, left } = await response.json();
      if (!firstRound) {
        for (const note of document.querySelectorAll(".early-note")) note.textContent = "$399 one-time.";
        for (const line of document.querySelectorAll(".first-round")) line.hidden = true;
        for (const line of document.querySelectorAll(".full-price")) line.hidden = false;
      }
      if (left > 0) return showPlaces(`The first ${places} places are on sale now. ${left} left.`);
      // A hub from before the limit sends no count: Buy stays.
      if (left !== 0) return;
      showWaitlist();
      if (places > 0) showPlaces(`The first ${places} places are taken.`);
      for (const note of document.querySelectorAll(".closed-note")) note.textContent = "We will email you when more places open.";
    })
    .catch(() => {});
}
