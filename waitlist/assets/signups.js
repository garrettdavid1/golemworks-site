"use strict";
// The operator's signup list, read from the hub with the signed-in session.
const table = document.querySelector("tbody");
const state = document.querySelector(".state");

(async () => {
  try {
    const response = await fetch(`${table.dataset.hub}/api/waitlist/signups`, { credentials: "include" });
    if (!response.ok) {
      state.textContent = "Sign in to the app in this browser, then reload.";
      return;
    }
    const { signups, public: isPublic } = await response.json();
    document.querySelector("h1").textContent = `Waitlist signups: ${signups.length}`;
    state.textContent = isPublic ? "The waitlist is public." : "Private preview: only you can open the waitlist.";
    for (const { email, at } of signups) {
      const row = table.insertRow();
      row.insertCell().textContent = email;
      row.insertCell().textContent = at.slice(0, 16).replace("T", " ");
    }
  } catch {
    state.textContent = "Could not reach the server. Reload to try again.";
  }
})();
