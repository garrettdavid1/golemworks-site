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
    toPhone(got.link);
    main.querySelector("#expires").textContent = `on ${new Date(got.expiresAt).toLocaleDateString(undefined, { month: "long", day: "numeric" })}`;
    main.querySelector("#emailed").hidden = !got.emailed;
  }
  if (state !== "waiting") return show(state);
  if (tries >= SLOW_AFTER) show("slow");
  setTimeout(() => ask(tries + 1), tries >= SLOW_AFTER ? WAIT_MS * 10 : WAIT_MS);
}

// A lost link, emailed again: the hub answers the same whether or not the address bought, so the page can only say where to look.
const ANSWERS = {
  200: "If that email bought Golemworks, a message is on its way. Check spam if it isn't there in a few minutes.",
  400: "Enter an email address like you@example.com.",
  404: "Email isn't set up yet. Write to support@golemworks.app and we'll send your link.",
  429: "Too many tries from here. Try again in an hour.",
};
const resend = main.querySelector("#resend");
resend.addEventListener("submit", async (event) => {
  event.preventDefault();
  const result = main.querySelector("#lost .result");
  const button = resend.querySelector("button");
  button.disabled = true;
  let status = 0;
  try {
    status = (await fetch(`${main.dataset.hub}/api/checkout/resend`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: resend.email.value }) })).status;
  } catch {}
  button.disabled = false;
  result.textContent = ANSWERS[status] || "Something went wrong. Write to support@golemworks.app.";
  result.classList.toggle("failed", status !== 200);
});
/** On a computer the link goes to the phone (public/signup-qr.js): a passkey made in a computer's browser could never hold the account's key. */
function toPhone(link) {
  const qr = globalThis.SignupQR || null;
  if (!qr || qr.phoneBrowser()) return;
  const code = qr.trySvg(link, "QR code of your sign-up link");
  main.querySelector("#signup-qr").replaceChildren(...(code ? [code] : []));
  main.querySelector("#signup-qr").hidden = !code;
  if (!code) main.querySelector("#signup-aim").textContent = "Copy the link below and open it on your phone.";
  const desktop = main.querySelector("#signup-desktop");
  desktop.textContent = qr.DESKTOP_MODE;
  desktop.hidden = !qr.desktopMode();
  const text = main.querySelector("#signup-text");
  text.value = link;
  const said = main.querySelector("#signup-copied");
  main.querySelector("#signup-copy").onclick = async () => {
    text.select();
    try {
      await navigator.clipboard.writeText(link);
      said.textContent = "Link copied.";
    } catch {
      said.textContent = "Could not copy. The link is selected: copy it from there.";
    }
  };
  main.querySelector(".on-phone").hidden = true;
  main.querySelector(".on-computer").hidden = false;
}

const error = new URLSearchParams(location.search).get("error");
if (error === "start" || error === "busy") show(error);
else ask(0);
