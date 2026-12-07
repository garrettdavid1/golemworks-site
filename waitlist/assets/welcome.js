"use strict";
// The buyer's welcome page (hub README "Buying"): asks the hub, with the cookie its checkout set, until the order makes their account.
const main = document.querySelector(".welcome[data-hub]");
const WAIT_MS = 3000;
const SLOW_AFTER = 40; // tries, about two minutes

function show(state) {
  for (const box of main.querySelectorAll(".state")) box.hidden = box.dataset.state !== state;
}

async function ask(tries) {
  let got = null;
  try {
    const response = await fetch(`${main.dataset.hub}/api/checkout/welcome`, { credentials: "include", cache: "no-store" });
    got = response.ok ? await response.json() : null;
  } catch {}
  let state = got?.state || "waiting";
  // The link is the app's, on this host; anything else is not followed.
  if (state === "ready" && !String(got.link).startsWith(`${location.origin}/#invite=`)) state = "waiting";
  if (state === "ready") {
    main.querySelector("#signup").href = got.link;
    main.querySelector("#expires").textContent = `on ${new Date(got.expiresAt).toLocaleDateString(undefined, { month: "long", day: "numeric" })}`;
  }
  if (state !== "waiting") return show(state);
  if (tries >= SLOW_AFTER) show("slow");
  setTimeout(() => ask(tries + 1), tries >= SLOW_AFTER ? WAIT_MS * 10 : WAIT_MS);
}

const error = new URLSearchParams(location.search).get("error");
if (error === "start" || error === "busy") show(error);
else ask(0);
