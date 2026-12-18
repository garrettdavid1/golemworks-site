"use strict";
// The front page: an invite or setup link, a notification, the Home Screen icon, the desktop or a browser that signed in before goes to the app.
(() => {
  const standalone = navigator.standalone || matchMedia("(display-mode: standalone)").matches;
  let signedIn = false;
  try {
    signedIn = localStorage.getItem("golemworks-signed-in") === "1";
  } catch {
    // Storage is blocked: the Sign in link still works.
  }
  // The front page's own sections; any other #hash is the app's.
  const OWN = ["#join", "#demo", "#jobs", "#how", "#machines", "#routine", "#for", "#pricing", "#faq", "#smart-app-control"];
  const asked = location.hash.length > 1 && !OWN.includes(location.hash);
  if (asked || standalone || signedIn || new URLSearchParams(location.search).has("surface")) location.replace(`/app.html${location.search}${location.hash}`);
})();
