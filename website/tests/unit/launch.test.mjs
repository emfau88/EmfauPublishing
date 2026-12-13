// Launch-phase checks: cover, campaign landing page, analytics gate, honest claims.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync, mkdtempSync, existsSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { build } from '../../scripts/build.mjs';

const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const emptyEnv = { EMFAU_COMMERCE_DIR: '/nonexistent', EMFAU_BOOK_DIR: '/nonexistent' };
const cfg = () => JSON.parse(readFileSync(new URL('../../site.config.json', import.meta.url)));
const out = () => mkdtempSync(join(tmpdir(), 'ln-'));
const read = (r, p) => readFileSync(join(r.outDir, p), 'utf8');

test('cover artwork is the product image, labelled as digital, and drives the social preview', () => {
  const r = build({ out: out(), env: emptyEnv });
  const html = read(r, 'books/key-of-solomon-1889/index.html');
  assert.ok(html.includes('src="/assets/cover/key-of-solomon-1889-front.webp"'));
  assert.ok(html.includes('Front cover artwork, shown digitally. Not a photograph of a printed copy.'));
  assert.ok(html.includes('<meta property="og:image" content="/assets/cover/key-of-solomon-1889-og.jpg">'));
  assert.ok(existsSync(join(r.outDir, 'assets/cover/key-of-solomon-1889-og.jpg')));
  assert.ok(read(r, 'index.html').includes('key-of-solomon-1889-front'), 'home shows the cover');
});

test('campaign landing page: exists, noindex, no main nav, purchase still locked, not in sitemap', () => {
  const c = cfg(); c.site = { ...c.site, launchReady: true, baseUrl: 'https://example.test' };
  const r = build({ out: out(), env: emptyEnv, configOverride: c });
  const html = read(r, 'go/key-of-solomon-1889/index.html');
  assert.ok(html.includes('noindex'));
  assert.ok(!html.includes('aria-label="Main"'), 'landing page has no main navigation');
  assert.ok(html.includes('data-landing="key-of-solomon-1889"'));
  assert.ok(html.includes('aria-disabled="true"'));
  assert.ok(!/href="https:\/\/(www\.)?lulu\.com/.test(html));
  assert.ok(html.includes('refers solely to the original edition of 1889'));
  assert.ok(html.includes('/legal/imprint/'), 'legal links stay on the landing page');
  assert.ok(!read(r, 'sitemap.xml').includes('/go/'), 'landing page not in sitemap');
});

test('dark campaign page: an additional page next to the light one, same locks, own stylesheet', () => {
  const c = cfg(); c.site = { ...c.site, launchReady: true, baseUrl: 'https://example.test' };
  const r = build({ out: out(), env: emptyEnv, configOverride: c });
  const dark = read(r, 'go/key-of-solomon-1889/dark/index.html');
  const light = read(r, 'go/key-of-solomon-1889/index.html');
  // the light page is untouched by the dark one
  assert.ok(light.includes('data-landing="key-of-solomon-1889"') && !light.includes('landing-dark.css') && !light.includes('theme-dark'));
  assert.ok(!read(r, 'index.html').includes('landing-dark.css'), 'the dark stylesheet is loaded on the dark page only');
  // same rules as the light campaign page
  assert.ok(dark.includes('noindex'));
  assert.ok(!dark.includes('aria-label="Main"'), 'no main navigation');
  assert.ok(dark.includes('data-landing="key-of-solomon-1889"') && dark.includes('data-variant="dark"'));
  assert.ok(dark.includes('href="/styles/landing-dark.css"') && dark.includes('theme-dark'));
  assert.ok(existsSync(join(r.outDir, 'styles/landing-dark.css')));
  assert.ok(dark.includes('aria-disabled="true"'), 'purchase stays locked');
  assert.ok(!/href="https:\/\/(www\.)?lulu\.com/.test(dark));
  assert.ok(dark.includes('refers solely to the original edition of 1889'));
  assert.ok(dark.includes('Not a photograph of a printed copy'), 'cover mock-up labelled as digital');
  assert.ok(dark.includes('/legal/imprint/'), 'legal links stay on the page');
  assert.ok(!read(r, 'sitemap.xml').includes('/go/'), 'not in the sitemap');
  // honest wording: none of the claims of the earlier one-page site
  for (const bad of [/free (u\.s\. )?shipping/i, /launch price/i, /near original size/i, /bestsell/i]) {
    assert.ok(!bad.test(dark), `forbidden wording on the dark page: ${bad}`);
  }
  // no brand name hard-coded in the template
  assert.ok(!/emfau/i.test(readFileSync(new URL('../../src/templates/landing-dark.mjs', import.meta.url), 'utf8')));
});

test('home page leads with the book: title, price, one action, link to the campaign page; the press follows', () => {
  const r = build({ out: out() });
  const html = read(r, 'index.html');
  const hero = html.slice(html.indexOf('<section class="hero'), html.indexOf('<section class="press-band"'));
  assert.ok(hero.includes('<h1>The Key of Solomon the King</h1>'));
  assert.ok(hero.includes('$39.95'), 'price on the first screen');
  assert.ok(hero.includes('class="btn" href="/books/key-of-solomon-1889/"'), 'main action goes to the book page');
  assert.ok(hero.includes('href="/go/key-of-solomon-1889/dark/"'), 'link to the campaign page');
  assert.ok(hero.includes('Not a photograph of a printed copy'), 'cover mock-up labelled');
  assert.ok(!/href="https:\/\/(www\.)?lulu\.com/.test(html), 'no shop link while the purchase is locked');
  const c = cfg();
  assert.ok(html.includes(c.brand.tagline.split('. ')[0]), 'the press tagline is still on the page');
});

test('no claim of a passed physical inspection anywhere in the public build; no print PDFs', () => {
  const r = build({ out: out(), env: { EMFAU_COMMERCE_DIR: '/mnt/project-files/emfau/commerce', EMFAU_BOOK_DIR: '/nonexistent' } });
  const files = walk(r.outDir);
  assert.ok(!files.some((f) => /\.pdf$/i.test(f)));
  const text = files.filter((f) => f.endsWith('.html')).map((f) => readFileSync(f, 'utf8')).join('\n');
  for (const bad of [/proof(ed)? (copy )?(has been |was )?(approved|passed|checked)/i, /quality[- ](checked|controlled|assured)/i, /inspected (and|copy)/i, /approved in print/i, /proofed in print/i]) {
    assert.ok(!bad.test(text), `forbidden claim: ${bad}`);
  }
});

test('analytics: off by default, gated by privacy notice, CSP and privacy page follow the provider', () => {
  const off = build({ out: out(), env: emptyEnv });
  assert.ok(!read(off, 'index.html').includes('data-website-id'));
  assert.ok(read(off, '_headers').includes("script-src 'self';"));
  assert.ok(!existsSync(join(off.outDir, 'js/track-umami.js')));

  const c = cfg(); c.analytics = { enabled: true, provider: 'umami', scriptUrl: 'https://cloud.umami.is/script.js', websiteId: '00000000-0000-4000-8000-000000000000', privacyNoticeReady: false };
  const gated = build({ out: out(), env: emptyEnv, configOverride: c });
  assert.ok(!read(gated, 'index.html').includes('data-website-id'), 'not injected without privacy notice');
  assert.ok(gated.log.some((l) => l.includes('privacyNoticeReady')));

  c.analytics.privacyNoticeReady = true;
  const on = build({ out: out(), env: emptyEnv, configOverride: c });
  assert.ok(read(on, 'index.html').includes('data-website-id="00000000-0000-4000-8000-000000000000"'));
  assert.ok(read(on, 'index.html').includes('data-analytics="on"'));
  assert.ok(read(on, '_headers').includes("script-src 'self' https://cloud.umami.is;"));
  assert.ok(read(on, '_headers').includes("connect-src 'self' https://cloud.umami.is"));
  assert.ok(read(on, 'legal/privacy/index.html').includes('Umami'));
  assert.ok(existsSync(join(on.outDir, 'js/track-umami.js')));

  c.analytics = { enabled: true, provider: 'cloudflare', token: 'not-a-token', privacyNoticeReady: true };
  const bad = build({ out: out(), env: emptyEnv, configOverride: c });
  assert.ok(!read(bad, 'index.html').includes('cloudflareinsights'));
});

test('live product data (r2.2-live): premium printing, link-pending state, button stays locked', { skip: !existsSync('/mnt/project-files/emfau/book/product-facts.json') && 'hand-off not mounted' }, () => {
  const facts = JSON.parse(readFileSync('/mnt/project-files/emfau/book/product-facts.json', 'utf8'));
  if (facts.status !== 'published_lulu_bookstore') return;
  const r = build({ out: out(), env: { EMFAU_COMMERCE_DIR: '/mnt/project-files/emfau/commerce', EMFAU_BOOK_DIR: '/mnt/project-files/emfau/book' } });
  const b = r.books[0];
  if (b.purchase.enabled) return; // released by owner: covered by the release test
  assert.equal(b.specs.find((s) => s.key === 'printing').value, 'Premium black and white');
  assert.equal(b.specs.find((s) => s.key === 'printing').status, 'confirmed');
  assert.equal(b.availability, 'link_pending');
  const html = read(r, 'books/key-of-solomon-1889/index.html');
  assert.ok(html.includes('Order link coming soon'));
  assert.ok(html.includes('ordering link to follow'));
});

test('brand sub-line comes from config (Editions / Press swap)', () => {
  const c = cfg(); c.brand = { ...c.brand, name: 'Emfau Press', sub: 'Press' };
  const r = build({ out: out(), env: emptyEnv, configOverride: c });
  const html = read(r, 'index.html');
  assert.ok(html.includes('<span class="brand-sub">Press</span>'));
  assert.ok(!html.includes('Emfau Editions'));
});

test('imprint and contact come from the build environment, not the repository', () => {
  const r = build({ out: out(), env: { ...emptyEnv, EMFAU_IMPRINT_JSON: JSON.stringify({ name: 'Test Person', street: 'Teststr. 1', city: '12345 Teststadt' }), EMFAU_CONTACT_EMAIL: 'hello@example.test' } });
  const html = read(r, 'legal/imprint/index.html');
  assert.ok(html.includes('Test Person') && html.includes('Teststr. 1') && html.includes('hello@example.test'));
  assert.ok(!html.includes('[Street and number]'));
  const plain = build({ out: out(), env: emptyEnv });
  assert.ok(read(plain, 'legal/imprint/index.html').includes('[Street and number]'));
  assert.throws(() => build({ out: out(), env: { ...emptyEnv, EMFAU_IMPRINT_JSON: '{"name":"x"}' } }), /EMFAU_IMPRINT_JSON invalid/);
});

test('Agent 02 live hand-off (status "live") + matching facts + owner approval enables the real Lulu link; without approval it stays locked', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'live-'));
  mkdirSync(join(tmp, 'commerce')); mkdirSync(join(tmp, 'book'));
  const url = 'https://www.lulu.com/shop/s-liddell-macgregor-mathers-and-s-liddell-macgregor-mathers/the-key-of-solomon-the-king/hardcover/product-je456k7.html';
  writeFileSync(join(tmp, 'commerce/sales-config.json'), JSON.stringify({ product_id: 'key-of-solomon-1889', revision: 'S-live', status: 'live', checkout_enabled: true, lulu_product_url: url, product_facts_revision: 'F-live', price_amount: { USD: 39.95, EUR: 34.95 }, currency: 'USD' }));
  writeFileSync(join(tmp, 'book/product-facts.json'), JSON.stringify({ product_id: 'key-of-solomon-1889', revision: 'F-live', status: 'published_lulu_bookstore', page_count: 160, ink: 'premium_black_and_white' }));
  const env = { EMFAU_COMMERCE_DIR: join(tmp, 'commerce'), EMFAU_BOOK_DIR: join(tmp, 'book') };
  const locked = build({ out: out(), env });
  assert.equal(locked.books[0].purchase.enabled, false);
  assert.deepEqual(locked.books[0].purchase.reasons, ['owner_approval_missing']);
  assert.ok(read(locked, 'books/key-of-solomon-1889/index.html').includes('$39.95'), 'live price is public');
  writeFileSync(join(tmp, 'approvals.json'), JSON.stringify({ 'key-of-solomon-1889': { purchase_link_approved: true, approved_by: 'TEST', approved_at: '2026-12-05', sales_config_revision: 'S-live', product_facts_revision: 'F-live' } }));
  const open = build({ out: out(), env, approvalsPath: join(tmp, 'approvals.json') });
  assert.equal(open.books[0].purchase.enabled, true);
  assert.ok(read(open, 'go/key-of-solomon-1889/dark/index.html').includes(`href="${url}"`), 'dark page carries the released Lulu link');
  assert.ok(!read(locked, 'go/key-of-solomon-1889/dark/index.html').includes(url), 'dark page: no Lulu link without approval');
  const html = read(open, 'go/key-of-solomon-1889/index.html');
  assert.ok(html.includes(`href="${url}"`) && html.includes('data-track="outbound_lulu"'));
});

test('provisional sales-config: no price in the public build, labelled price only in preview', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'prov-'));
  mkdirSync(join(tmp, 'commerce'));
  writeFileSync(join(tmp, 'commerce/sales-config.json'), JSON.stringify({ product_id: 'key-of-solomon-1889', status: 'provisional', price_amount: { USD: 39.95 }, currency: 'USD' }));
  const env = { EMFAU_COMMERCE_DIR: join(tmp, 'commerce'), EMFAU_BOOK_DIR: '/nonexistent' };
  const pub = read(build({ out: out(), env }), 'books/key-of-solomon-1889/index.html');
  assert.ok(!pub.includes('$39.95') && pub.includes('Price to be announced'));
  const pre = read(build({ preview: true, out: out(), env }), 'books/key-of-solomon-1889/index.html');
  assert.ok(pre.includes('$39.95') && pre.includes('Provisional price, not confirmed'));
});

test('V2: no stale "in preparation" wording once the title is on sale; digital cover stays labelled', () => {
  const r = build({ out: out() });
  const cat = read(r, 'books/index.html');
  assert.ok(!/in preparation/i.test(cat), 'catalogue must not say "in preparation" for a title that is on sale');
  assert.ok(cat.includes('One title, printed to order.'));
  assert.ok(!read(r, 'ordering/index.html').includes('No title can be ordered yet'));
  for (const p of ['index.html', 'books/key-of-solomon-1889/index.html', 'go/key-of-solomon-1889/index.html', 'go/key-of-solomon-1889/dark/index.html']) {
    assert.ok(read(r, p).includes('Not a photograph of a printed copy'), `${p}: cover mock-up must be labelled as digital`);
    assert.ok(!/near original size|limited edition of|bestsell/i.test(read(r, p).replace(/Limited edition of 500 numbered copies \(1889 printing only\)/g, '')), `${p}: forbidden claim`);
  }
  assert.ok(!existsSync(join(r.outDir, 'assets/fonts/ibm-plex-mono-latin-400-normal.woff2')), 'unused fonts are not shipped');
  // Empty photo slots are an internal planning aid: preview build only.
  assert.ok(!read(r, 'books/key-of-solomon-1889/index.html').includes('Photo slot'));
  const prev = build({ preview: true, out: out() });
  assert.ok(read(prev, 'books/key-of-solomon-1889/index.html').includes('Photo slot · hero-closed'));
});
