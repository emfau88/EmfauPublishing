#!/usr/bin/env node
// Comparison screenshots: node tools/shots.mjs <label> [--preview] [--link-enabled]
// --link-enabled simulates the released state (owner approval + checkout enabled) from temporary
// copies of the hand-off files. It changes nothing in the repository and is for screenshots only.
// Writes screenshots/<label>/{home,product,landing,catalogue}-{desktop,mobile}-{fold,full}.jpg
// "fold" = first viewport without scrolling (1440x900 desktop, 390x844 phone).
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from '../scripts/build.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const label = process.argv[2] || 'current';
const preview = process.argv.includes('--preview');
const PORT = 4188;
const out = join(ROOT, 'screenshots', label);
mkdirSync(out, { recursive: true });
let extra = {};
if (process.argv.includes('--link-enabled')) {
  const tmp = mkdtempSync(join(tmpdir(), 'sim-'));
  const sales = JSON.parse(readFileSync(join(ROOT, '../commerce/sales-config.json'), 'utf8'));
  const facts = JSON.parse(readFileSync(join(ROOT, '../book/product-facts.json'), 'utf8'));
  sales.checkout_enabled = true;
  writeFileSync(join(tmp, 'sales-config.json'), JSON.stringify(sales));
  const approvals = JSON.parse(readFileSync(join(ROOT, 'release/approvals.json'), 'utf8'));
  Object.assign(approvals[sales.product_id], { purchase_link_approved: true, approved_by: 'SIMULATION', approved_at: 'SIMULATION', sales_config_revision: sales.revision, product_facts_revision: facts.revision });
  writeFileSync(join(tmp, 'approvals.json'), JSON.stringify(approvals));
  extra = { env: { ...process.env, EMFAU_COMMERCE_DIR: tmp }, approvalsPath: join(tmp, 'approvals.json') };
}
const res = build({ preview, out: `.shots-${label}`, ...extra });
const server = spawn(process.execPath, [join(ROOT, 'scripts/serve.mjs'), res.outDir, String(PORT)], { stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 600));
const ROUTES = { home: '/', product: '/books/key-of-solomon-1889/', landing: '/go/key-of-solomon-1889/', catalogue: '/books/' };
const VIEWS = { desktop: { width: 1440, height: 900 }, mobile: { width: 390, height: 844 } };
const browser = await chromium.launch();
try {
  for (const [vn, viewport] of Object.entries(VIEWS)) {
    const ctx = await browser.newContext({ viewport, deviceScaleFactor: vn === 'mobile' ? 2 : 1, isMobile: vn === 'mobile', hasTouch: vn === 'mobile' });
    const page = await ctx.newPage();
    for (const [name, route] of Object.entries(ROUTES)) {
      await page.goto(`http://localhost:${PORT}${route}`, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: join(out, `${name}-${vn}-fold.jpg`), type: 'jpeg', quality: 80 });
      await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 400) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 50)); } window.scrollTo(0, 0); });
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(150);
      await page.addStyleTag({ content: '.buybar{display:none!important}' });
      await page.screenshot({ path: join(out, `${name}-${vn}-full.jpg`), type: 'jpeg', quality: 70, fullPage: true });
    }
    await ctx.close();
  }
} finally { await browser.close(); server.kill(); }
console.log(`Screenshots written to ${out}`);
