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
  const asked = location.hash.length > 1 && location.hash !== "#join";
  if (asked || standalone || signedIn || new URLSearchParams(location.search).has("surface")) location.replace(`/app.html${location.search}${location.hash}`);
})();
