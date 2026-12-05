#!/usr/bin/env node
// Page weight and paint timings for a built site: node tools/perf.mjs <dist-dir> [label]
// Chromium, phone viewport (390x844), cold cache, local server. Numbers compare builds; they are not field data.
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { statSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dir = resolve(process.argv[2] || 'dist');
const PORT = 4186;
const server = spawn(process.execPath, [join(ROOT, 'scripts/serve.mjs'), dir, String(PORT)], { stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 500));
const ROUTES = { home: '/', product: '/books/key-of-solomon-1889/', landing: '/go/key-of-solomon-1889/' };
const browser = await chromium.launch();
const out = {};
try {
  for (const [name, route] of Object.entries(ROUTES)) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true });
    const page = await ctx.newPage();
    let bytes = 0, requests = 0;
    // Uncompressed file sizes from disk: the local server does not compress, a CDN will send less for text.
    page.on('requestfinished', (r) => { let f = join(dir, decodeURIComponent(new URL(r.url()).pathname)); if (f.endsWith('/')) f += 'index.html'; if (existsSync(f)) { bytes += statSync(f).size; requests++; } });
    await page.addInitScript(() => {
      window.__lcp = 0; window.__cls = 0;
      new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
      new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
    });
    await page.goto(`http://localhost:${PORT}${route}`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(400);
    const first = { kB: Math.round(bytes / 1024), requests };
    const m = await page.evaluate(() => ({ lcp: Math.round(window.__lcp), cls: +window.__cls.toFixed(3) }));
    await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 400) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 50)); } });
    await page.waitForLoadState('networkidle');
    out[name] = { firstScreen_kB: first.kB, firstScreen_requests: first.requests, wholePage_kB: Math.round(bytes / 1024), lcp_ms: m.lcp, cls: m.cls };
    await ctx.close();
  }
} finally { await browser.close(); server.kill(); }
console.log(JSON.stringify({ label: process.argv[3] || dir, ...out }, null, 1));
