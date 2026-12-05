/* Loaded only when analytics provider "umami" is enabled. Bridges site events to Umami. */
window.__siteTrack = function (name, props) {
  if (window.umami && typeof window.umami.track === 'function') window.umami.track(name, props || {});
};
