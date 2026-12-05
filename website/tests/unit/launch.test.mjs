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
