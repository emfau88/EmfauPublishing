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
    if (/\/books\/[^/]+\/$/.test(location.pathname)) track('book_detail_view', { path: location.pathname });
    var landing = document.querySelector('[data-landing]');
    if (landing) track('landing_view', withCampaign({ product: landing.getAttribute('data-landing'), variant: landing.getAttribute('data-variant') || 'light' }));
  });

  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-track]') : null;
    if (!el) return;
    track(el.getAttribute('data-track'), withCampaign({ product: el.getAttribute('data-product') || null, path: location.pathname }));
  });

  // Mobile menu: rendered open (works without JS), collapsed on small screens.
  var wide = window.matchMedia('(min-width: 54rem)');
  var d = document.querySelector('.nav details');
  if (d && !wide.matches) d.open = false;
  document.querySelectorAll('.nav details a').forEach(function (a) {
    a.addEventListener('click', function () { if (d && !wide.matches) d.open = false; });
  });
  // Detail folds marked data-open-wide start open on wide screens only.
  if (window.matchMedia('(min-width: 56rem)').matches) {
    document.querySelectorAll('details[data-open-wide]').forEach(function (x) { x.open = true; });
  }

  // Gallery: thumbnails put that page on the stage. Without JS each thumbnail is a plain link to its image.
  document.querySelectorAll('[data-gallery]').forEach(function (g) {
    var first = g.querySelector('[data-gallery-item="0"]');
    var pane = g.querySelector('[data-gallery-item="page"]');
    var thumbs = g.querySelectorAll('[data-gallery-thumb]');
    if (!first || !pane) return;
    thumbs.forEach(function (t) {
      t.addEventListener('click', function (e) {
        e.preventDefault();
        var n = t.getAttribute('data-gallery-thumb');
        var page = n !== '0';
        if (page) {
          var img = pane.querySelector('img');
          img.src = t.getAttribute('href');
          img.alt = t.getAttribute('data-alt') || '';
          pane.querySelector('a').href = t.getAttribute('href');
          pane.querySelector('figcaption').textContent = t.getAttribute('data-caption') || '';
        }
        first.hidden = page;
        pane.hidden = !page;
        thumbs.forEach(function (o) { if (o === t) o.setAttribute('aria-current', 'true'); else o.removeAttribute('aria-current'); });
        track('gallery_view', { view: n, path: location.pathname });
      });
    });
  });

  // Order bar: visible only while no buy box is on screen, so price and action are always one tap away
  // and the bar never sits on top of the box it repeats.
  var bar = document.querySelector('[data-buybar]');
  var boxes = document.querySelectorAll('.buy');
  if (bar && boxes.length && 'IntersectionObserver' in window) {
    bar.hidden = false;
    var seen = new Map();
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { seen.set(e.target, e.isIntersecting); });
      var any = false;
      seen.forEach(function (v) { if (v) any = true; });
      bar.classList.toggle('is-on', !any);
    }, { threshold: 0.15 });
    boxes.forEach(function (b) { io.observe(b); });
  }
})();
