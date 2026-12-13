#!/usr/bin/env node
// End-to-end checks with the pre-installed Playwright Chromium + axe-core.
// Builds the preview site, serves it, and checks every route at 360/390/768/1024/1440 px:
//  - HTTP 200, no console errors, no failed requests to other hosts
//  - no horizontal scrolling
//  - axe-core: no serious/critical violations (WCAG 2.1 A/AA rules)
//  - keyboard: skip link first, disabled buy button not focusable, no link to Lulu/Whop
// Writes screenshots to website/screenshots/ and a JSON report to local-artifacts/website/.
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from '../../scripts/build.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const AXE = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const PORT = 4199;
const BASE = `http://localhost:${PORT}`;
const SHOTS = join(ROOT, 'screenshots');
const REPORT_DIR = resolve(ROOT, '../local-artifacts/website');
mkdirSync(SHOTS, { recursive: true });
mkdirSync(REPORT_DIR, { recursive: true });

const res = build({ preview: true });
const routes = res.pages;
const server = spawn(process.execPath, [join(ROOT, 'scripts/serve.mjs'), res.outDir, String(PORT)], { stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 600));

const VIEWPORTS = [360, 390, 768, 1024, 1440];
const SHOT_ROUTES = { '/': 'home', '/books/': 'catalogue', '/books/key-of-solomon-1889/': 'product', '/edition-standards/': 'standards', '/internal/brand/': 'brand-concepts', '/go/key-of-solomon-1889/': 'landing', '/go/key-of-solomon-1889/dark/': 'landing-dark' };
const results = [];
let failures = 0;
const fail = (msg) => { failures++; console.log('  FAIL ' + msg); };

const browser = await chromium.launch();
try {
  for (const width of VIEWPORTS) {
    const ctx = await browser.newContext({ viewport: { width, height: 900 }, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    for (const route of routes) {
      const errors = [];
      const external = [];
      page.removeAllListeners('console'); page.removeAllListeners('request');
      page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
      page.on('request', (r) => { if (!r.url().startsWith(BASE)) external.push(r.url()); });
      const resp = await page.goto(BASE + route, { waitUntil: 'networkidle' });
      const status = resp.status();
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      await page.addScriptTag({ content: AXE });
      const axe = await page.evaluate(async () => {
        const r = await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } });
        return r.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, help: v.help }));
      });
      const serious = axe.filter((v) => v.impact === 'serious' || v.impact === 'critical');
      const badLinks = await page.evaluate(() => [...document.querySelectorAll('a[href]')].map((a) => a.href).filter((h) => /^https?:\/\/((www\.)?lulu\.com|([a-z0-9-]+\.)?whop\.com)\//.test(h)));
      const r = { width, route, status, overflow, consoleErrors: errors, external, axe };
      results.push(r);
      if (status !== 200) fail(`${width} ${route} status ${status}`);
      if (overflow > 0) fail(`${width} ${route} horizontal overflow ${overflow}px`);
      if (errors.length) fail(`${width} ${route} console errors: ${errors.join(' | ')}`);
      if (external.length) fail(`${width} ${route} external requests: ${external.join(', ')}`);
      if (serious.length) fail(`${width} ${route} axe: ${serious.map((v) => `${v.id}(${v.nodes})`).join(', ')}`);
      if (badLinks.length) fail(`${width} ${route} links to shop before release: ${badLinks.join(', ')}`);
      // Scroll through the page so lazy images load, then assert every image decoded.
      await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } window.scrollTo(0, 0); });
      await page.waitForLoadState('networkidle');
      const broken = await page.evaluate(() => [...document.images].filter((i) => i.getAttribute('src') !== null && (!i.complete || i.naturalWidth === 0)).map((i) => i.getAttribute('src')));
      if (broken.length) fail(`${width} ${route} images not loaded: ${broken.join(', ')}`);
      r.imagesNotLoaded = broken;
      if (SHOT_ROUTES[route] && (width === 390 || width === 1440)) {
        await page.screenshot({ path: join(SHOTS, `${SHOT_ROUTES[route]}-${width}.jpg`), fullPage: true, type: 'jpeg', quality: 72 });
      }
    }

    // Keyboard + purchase state checks on the product page.
    await page.goto(BASE + '/books/key-of-solomon-1889/', { waitUntil: 'networkidle' });
    await page.keyboard.press('Tab');
    const first = await page.evaluate(() => document.activeElement?.textContent?.trim());
    if (first !== 'Skip to content') fail(`${width} first Tab focus is "${first}", expected skip link`);
    const btn = await page.$('[data-purchase-state="disabled"]');
    if (!btn) fail(`${width} disabled purchase button missing`);
    else {
      const info = await btn.evaluate((b) => ({ disabled: b.disabled, aria: b.getAttribute('aria-disabled'), text: b.textContent.trim() }));
      if (!info.disabled || info.aria !== 'true' || !['Not yet available', 'Order link coming soon'].includes(info.text)) fail(`${width} purchase button state wrong ${JSON.stringify(info)}`);
      let reached = false;
      for (let i = 0; i < 40; i++) { await page.keyboard.press('Tab'); if (await page.evaluate(() => document.activeElement?.dataset?.purchaseState === 'disabled')) { reached = true; break; } }
      if (reached) fail(`${width} disabled purchase button is keyboard-focusable`);
    }
    const events = await page.evaluate(() => window.__siteEvents.map((e) => e.name));
    if (!events.includes('book_detail_view')) fail(`${width} book_detail_view event not recorded`);

    // Gallery: a thumbnail switches the stage to that page.
    await page.goto(BASE + '/books/key-of-solomon-1889/', { waitUntil: 'networkidle' });
    await page.click('[data-gallery-thumb="2"]');
    await page.waitForFunction(() => { const i = document.querySelector('[data-gallery-item="page"] img'); return i && i.complete && i.naturalWidth > 0; }, null, { timeout: 5000 }).catch(() => fail(`${width} gallery page image did not load`));
    const gal = await page.evaluate(() => ({ shown: [...document.querySelectorAll('[data-gallery-item]')].filter((x) => !x.hidden).map((x) => x.dataset.galleryItem), current: document.querySelector('[data-gallery-thumb][aria-current="true"]')?.dataset.galleryThumb, path: location.pathname }));
    if (gal.shown.join() !== 'page' || gal.current !== '2' || gal.path !== '/books/key-of-solomon-1889/') fail(`${width} gallery switch ${JSON.stringify(gal)}`);

    // Order bar: hidden while the buy box is in view, shown once it is scrolled away. Price is on it.
    for (const route of ['/books/key-of-solomon-1889/', '/go/key-of-solomon-1889/', '/go/key-of-solomon-1889/dark/']) {
      await page.goto(BASE + route, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.getElementById('buy').scrollIntoView({ block: 'center' }));
      await page.waitForTimeout(350);
      const offAtBox = await page.evaluate(() => !document.querySelector('[data-buybar]').classList.contains('is-on'));
      await page.evaluate(() => window.scrollTo(0, document.getElementById('buy').getBoundingClientRect().bottom + window.scrollY + 400));
      await page.waitForTimeout(350);
      const bar = await page.evaluate(() => { const b = document.querySelector('[data-buybar]'); const r = b.getBoundingClientRect(); return { on: b.classList.contains('is-on'), inView: r.bottom <= innerHeight + 1 && r.top < innerHeight, text: b.textContent }; });
      if (!offAtBox || !bar.on || !bar.inView || !/\$39\.95/.test(bar.text)) fail(`${width} ${route} order bar (hidden at buy box: ${offAtBox}, ${JSON.stringify(bar)})`);
    }

    // The order bar must not cover content: small enough, never over a buy box, page end and focused elements stay clear of it.
    for (const route of ['/books/key-of-solomon-1889/', '/go/key-of-solomon-1889/', '/go/key-of-solomon-1889/dark/']) {
      await page.setViewportSize({ width, height: width < 600 ? 844 : 900 });
      await page.goto(BASE + route, { waitUntil: 'networkidle' });
      const vh = width < 600 ? 844 : 900;
      // 1. Walk the page in steps: whenever the bar is on, no buy box may be visible under or above it.
      const walk = await page.evaluate(async (vh) => {
        const bar = document.querySelector('[data-buybar]'); const out = { maxBar: 0, overlapBuy: 0, steps: 0, onSteps: 0 };
        for (let y = 0; y <= document.body.scrollHeight; y += 300) {
          window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 320)); out.steps++;
          if (!bar.classList.contains('is-on')) continue;
          out.onSteps++;
          const br = bar.getBoundingClientRect(); out.maxBar = Math.max(out.maxBar, br.height);
          for (const b of document.querySelectorAll('.buy .btn')) { const r = b.getBoundingClientRect(); if (r.bottom > br.top && r.top < vh) out.overlapBuy++; }
        }
        return out;
      }, vh);
      if (walk.maxBar > vh * 0.12) fail(`${width} ${route} order bar too tall (${Math.round(walk.maxBar)}px of ${vh})`);
      if (walk.overlapBuy) fail(`${width} ${route} order bar covers an order button (${walk.overlapBuy} positions)`);
      if (!walk.onSteps) fail(`${width} ${route} order bar never shown`);
      // 2. At the very end of the page the last line of the footer is above the bar (or the bar is off).
      const end = await page.evaluate(async () => {
        window.scrollTo(0, document.body.scrollHeight); await new Promise((r) => setTimeout(r, 350));
        const bar = document.querySelector('[data-buybar]'); const on = bar.classList.contains('is-on');
        const last = document.querySelector('.colophon').getBoundingClientRect();
        return { on, lastBottom: Math.round(last.bottom), barTop: Math.round(bar.getBoundingClientRect().top) };
      });
      if (end.on && end.lastBottom > end.barTop + 1) fail(`${width} ${route} footer end hidden behind order bar ${JSON.stringify(end)}`);
      // 3. Keyboard: no focused element ends up behind the bar.
      await page.evaluate(() => window.scrollTo(0, 0));
      let hiddenFocus = 0; let count = 0;
      for (let i = 0; i < 70; i++) {
        await page.keyboard.press('Tab'); await page.waitForTimeout(260);
        const f = await page.evaluate(() => { const el = document.activeElement; const bar = document.querySelector('[data-buybar]'); if (!el || el === document.body) return null; const r = el.getBoundingClientRect(); return { inBar: bar.contains(el), on: bar.classList.contains('is-on'), bottom: r.bottom, top: r.top, barTop: bar.getBoundingClientRect().top, label: (el.textContent || '').trim().slice(0, 30) }; });
        if (!f) continue; count++;
        // Regions taller than half the screen cannot fit above the bar; only ordinary controls count.
        if (f.on && !f.inBar && f.bottom - f.top < vh / 2 && f.bottom > f.barTop + 1 && f.top < f.barTop + 200) { hiddenFocus++; console.log(`    focus behind bar: "${f.label}"`); }
      }
      if (hiddenFocus) fail(`${width} ${route} ${hiddenFocus} of ${count} focused elements hidden behind order bar`);
      if (width === 390) { await page.evaluate(() => window.scrollTo(0, 2600)); await page.waitForTimeout(400); await page.screenshot({ path: join(SHOTS, `orderbar-${route.endsWith('/dark/') ? 'landing-dark' : route.startsWith('/go') ? 'landing' : 'product'}-390.jpg`), type: 'jpeg', quality: 78 }); }
    }

    // First screen: the campaign page shows the price without scrolling; home shows its main action.
    await page.setViewportSize({ width, height: width < 600 ? 844 : 900 });
    for (const route of ['/go/key-of-solomon-1889/', '/go/key-of-solomon-1889/dark/']) {
      await page.goto(BASE + route, { waitUntil: 'networkidle' });
      const priceBottom = await page.evaluate(() => document.querySelector('#buy .buy-price').getBoundingClientRect().bottom);
      if (priceBottom > (width < 600 ? 844 : 900)) fail(`${width} ${route}: price below the first screen (${Math.round(priceBottom)}px)`);
    }
    await page.goto(BASE + '/', { waitUntil: 'networkidle' });
    const ctaBottom = await page.evaluate(() => document.querySelector('.hero .btn').getBoundingClientRect().bottom);
    if (ctaBottom > (width < 600 ? 844 : 900)) fail(`${width} home: main action below the first screen (${Math.round(ctaBottom)}px)`);

    // Mobile menu works.
    if (width < 768) {
      await page.goto(BASE + '/', { waitUntil: 'networkidle' });
      const closed = await page.evaluate(() => !document.querySelector('.nav details').open);
      await page.click('.nav summary');
      const visible = await page.isVisible('.nav a[href="/books/"]');
      if (!closed || !visible) fail(`${width} mobile menu toggle (closed initially: ${closed}, opens: ${visible})`);
      if (width === 390) { await page.screenshot({ path: join(SHOTS, 'menu-open-390.jpg'), type: 'jpeg', quality: 72 }); }
    }
    await ctx.close();
  }
} finally {
  await browser.close();
  server.kill();
}

const summary = { date: new Date().toISOString(), routes: routes.length, viewports: VIEWPORTS, checks: results.length, failures, axeMinor: results.flatMap((r) => r.axe.filter((v) => v.impact !== 'serious' && v.impact !== 'critical').map((v) => `${r.width} ${r.route} ${v.id}`)) };
writeFileSync(join(REPORT_DIR, 'e2e-report.json'), JSON.stringify({ summary, results }, null, 2));
console.log(`\nE2E: ${routes.length} routes x ${VIEWPORTS.length} viewports = ${results.length} page checks, ${failures} failures.`);
if (summary.axeMinor.length) console.log('Minor/moderate axe findings:', summary.axeMinor.join('; '));
process.exit(failures ? 1 : 0);
