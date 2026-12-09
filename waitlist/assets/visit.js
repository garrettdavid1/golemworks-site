"use strict";
// Counts this page view on the hub (README "Site traffic"): no cookie, nothing kept in the browser, and nothing sent at all under Do Not Track or Global Privacy Control.
(() => {
  const hub = document.currentScript?.dataset.hub;
  if (!hub || navigator.doNotTrack === "1" || window.doNotTrack === "1" || navigator.globalPrivacyControl === true || navigator.webdriver) return;
  const params = new URLSearchParams(location.search);
  let referrer = "";
  // The referring host as is, our own included: the hub counts a page reached from another of ours as no referral at all.
  try {
    referrer = new URL(document.referrer).hostname;
  } catch {
    // No referrer, or one that is not a web address.
  }
  let zone = "";
  try {
    zone = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
  } catch {
    // An old browser without time zones: counted as unknown.
  }
  const body = JSON.stringify({ path: location.pathname, referrer, source: params.get("utm_source") || "", campaign: params.get("utm_campaign") || "", zone });
  // text/plain keeps it a simple request: no preflight, and credentials: "omit" sends no cookie.
  fetch(`${hub}/api/traffic`, { method: "POST", body, keepalive: true, credentials: "omit", headers: { "Content-Type": "text/plain" } }).catch(() => {});
})();
