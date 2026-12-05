/* Minimal client script. No third-party code, no cookies, no network calls.
   Analytics: events are only dispatched to a provider if one is configured
   AND body[data-analytics="on"]. Otherwise they are kept in memory so tests
   can assert them (window.__siteEvents). See analytics-plan.md. */
(function () {
  'use strict';
  var events = (window.__siteEvents = []);
  var enabled = document.body && document.body.getAttribute('data-analytics') === 'on';

  function track(name, props) {
    var evt = { name: name, props: props || {}, t: Date.now() };
    events.push(evt);
    if (!enabled) return;
    // Provider hook, set by an approved provider snippet (none by default).
    if (typeof window.__siteTrack === 'function') window.__siteTrack(name, props);
  }

  // Campaign parameters are read from the current address only; nothing is stored on the device.
  function campaign() {
    var out = {};
    try {
      var q = new URLSearchParams(location.search);
      ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'].forEach(function (k) { var v = q.get(k); if (v) out[k] = v.slice(0, 80); });
    } catch (e) { /* old browser: no campaign data */ }
    return out;
  }
  function withCampaign(props) { var c = campaign(); for (var k in c) props[k] = c[k]; return props; }

  // Page-type events wait for window load so a provider script (deferred) is ready.
  window.addEventListener('load', function () {
    if (/^\/books\/[^/]+\/$/.test(location.pathname)) track('book_detail_view', { path: location.pathname });
    var landing = document.querySelector('[data-landing]');
    if (landing) track('landing_view', withCampaign({ product: landing.getAttribute('data-landing') }));
  });

  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-track]') : null;
    if (!el) return;
    track(el.getAttribute('data-track'), withCampaign({ product: el.getAttribute('data-product') || null, path: location.pathname }));
  });

  // Close the mobile menu after choosing a link.
  document.querySelectorAll('.nav details a').forEach(function (a) {
    a.addEventListener('click', function () { var d = a.closest('details'); if (d && window.innerWidth < 768) d.open = false; });
  });
  // The menu is rendered open (works without JS); collapse it on small screens.
  var d = document.querySelector('.nav details');
  if (d && !window.matchMedia('(min-width: 48rem)').matches) d.open = false;
  // Detail folds marked data-open-wide start open on wide screens only.
  if (window.matchMedia('(min-width: 56rem)').matches) {
    document.querySelectorAll('details[data-open-wide]').forEach(function (x) { x.open = true; });
  }
})();
