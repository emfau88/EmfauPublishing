import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync, mkdtempSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { build, normaliseBasePath, withBasePath } from '../../scripts/build.mjs';

function walk(dir) {
  return readdirSync(dir).flatMap((f) => { const p = join(dir, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
}
const emptyEnv = { EMFAU_COMMERCE_DIR: '/nonexistent', EMFAU_BOOK_DIR: '/nonexistent' };

test('public build: required routes exist', () => {
  const r = build({ out: mkdtempSync(join(tmpdir(), 'pub-')), env: emptyEnv });
  for (const p of ['/', '/books/', '/books/key-of-solomon-1889/', '/about/', '/edition-standards/', '/ordering/', '/contact/', '/legal/imprint/', '/legal/privacy/', '/legal/terms/']) {
    assert.ok(r.pages.includes(p), `missing ${p}`);
  }
  assert.ok(!r.pages.includes('/internal/brand/'), 'internal brand page must not be in public build');
});

test('public build contains no forbidden content', () => {
  const r = build({ out: mkdtempSync(join(tmpdir(), 'pub-')), env: emptyEnv });
  const files = walk(r.outDir);
  assert.ok(!files.some((f) => /\.pdf$/i.test(f)), 'no PDFs in build');
  assert.ok(!files.some((f) => /lifestyle|file_0000|\/\d+\.png$/.test(f)), 'no legacy AI mockups in build');
  const html = files.filter((f) => /\.(html|js|css|json|txt|xml)$/.test(f) || f.endsWith('_headers')).map((f) => readFileSync(f, 'utf8')).join('\n');
  for (const bad of ['whop', 'umami', 'plan_Gy9zOq08m5NUr', 'Available now', 'FREE U.S. SHIPPING', 'Order Now', 'Only 500 copies produced', 'print_cost', 'creator_revenue', 'sha256', 'interior_sha', 'local-artifacts', 'inputs/', 'King of the Lemons', 'fixture-second-title', 'Fixture Title', 'google-analytics', 'googletagmanager', 'fonts.googleapis']) {
    assert.ok(!html.toLowerCase().includes(bad.toLowerCase()), `forbidden string in public build: ${bad}`);
  }
  assert.ok(!/href="https:\/\/(www\.)?lulu\.com/.test(html), 'no live Lulu link before release');
});

const mountedSales = existsSync('/mnt/project-files/emfau/commerce/sales-config.json') ? JSON.parse(readFileSync('/mnt/project-files/emfau/commerce/sales-config.json', 'utf8')) : null;
test('public build: no price shown while sales-config is provisional', { skip: (!mountedSales && 'Agent 02 hand-off not mounted') || (['verified', 'live'].includes(mountedSales.status) && 'sales-config already verified (covered by the live hand-off test)') }, () => {
  const r = build({ out: mkdtempSync(join(tmpdir(), 'pub-')), env: { EMFAU_COMMERCE_DIR: '/mnt/project-files/emfau/commerce', EMFAU_BOOK_DIR: '/nonexistent' } });
  const html = readFileSync(join(r.outDir, 'books/key-of-solomon-1889/index.html'), 'utf8');
  assert.ok(!html.includes('$39.95'), 'provisional price must not appear publicly');
  assert.ok(html.includes('Price to be announced'));
  assert.ok(html.includes('Not yet available'));
  assert.ok(html.includes('aria-disabled="true"'));
});

test('public build: no offers in JSON-LD, noindex until launch, no sitemap without domain', () => {
  const r = build({ out: mkdtempSync(join(tmpdir(), 'pub-')), env: emptyEnv });
  const html = readFileSync(join(r.outDir, 'books/key-of-solomon-1889/index.html'), 'utf8');
  const ld = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
  assert.equal(ld['@type'], 'Book');
  assert.equal(ld.offers, undefined);
  assert.ok(html.includes('noindex'));
  assert.ok(!html.includes('rel="canonical"'), 'no canonical without real domain');
  assert.equal(readFileSync(join(r.outDir, 'robots.txt'), 'utf8').trim(), 'User-agent: *\nDisallow: /');
  assert.ok(!walk(r.outDir).some((f) => f.endsWith('sitemap.xml')));
});

test('fixture: a second book renders with the same template, never in the public build', () => {
  const pub = build({ out: mkdtempSync(join(tmpdir(), 'pub-')), env: emptyEnv });
  assert.ok(!pub.pages.includes('/books/fixture-second-title/'));
  const fx = build({ out: mkdtempSync(join(tmpdir(), 'fx-')), fixtures: true, env: emptyEnv });
  assert.ok(fx.pages.includes('/books/fixture-second-title/'));
  const html = readFileSync(join(fx.outDir, 'books/fixture-second-title/index.html'), 'utf8');
  assert.ok(html.includes('Fixture Title'));
  assert.ok(html.includes('noindex'));
});

test('brand name comes from config only (swap test)', () => {
  const cfg = JSON.parse(readFileSync(new URL('../../site.config.json', import.meta.url)));
  const oldName = cfg.brand.name;
  cfg.brand = { ...cfg.brand, name: 'Swapped Name Press', shortName: 'Swapped' };
  const r = build({ out: mkdtempSync(join(tmpdir(), 'swap-')), env: emptyEnv, configOverride: cfg });
  const html = walk(r.outDir).filter((f) => f.endsWith('.html')).map((f) => readFileSync(f, 'utf8')).join('\n');
  assert.ok(html.includes('Swapped Name Press'));
  assert.ok(!html.includes(oldName), 'old name must not remain anywhere');
});

test('released state: a verified, approved, consistent hand-off enables the Lulu link (fixture, not live)', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'rel-'));
  mkdirSync(join(tmp, 'commerce')); mkdirSync(join(tmp, 'book'));
  writeFileSync(join(tmp, 'commerce/sales-config.json'), JSON.stringify({ product_id: 'key-of-solomon-1889', revision: 'TEST-s1', status: 'verified', checkout_enabled: true, product_facts_revision: 'TEST-f1', lulu_product_url: 'https://www.lulu.com/shop/test/product-test.html', price_amount: { USD: 39.95 }, currency: 'USD', print_cost: { USD: 17.37 } }));
  writeFileSync(join(tmp, 'book/product-facts.json'), JSON.stringify({ product_id: 'key-of-solomon-1889', revision: 'TEST-f1', status: 'print_files_ready', page_count: 168, interior_sha256: 'deadbeef' }));
  // The approvals file is the repo file (false), so purchase must still be disabled ...
  let r = build({ out: join(tmp, 'out1'), env: { EMFAU_COMMERCE_DIR: join(tmp, 'commerce'), EMFAU_BOOK_DIR: join(tmp, 'book') } });
  assert.equal(r.books[0].purchase.enabled, false);
  assert.deepEqual(r.books[0].purchase.reasons, ['owner_approval_missing']);
  const html1 = readFileSync(join(r.outDir, 'books/key-of-solomon-1889/index.html'), 'utf8');
  assert.ok(html1.includes('$39.95'), 'verified price is shown');
  assert.ok(html1.includes('168'), 'confirmed page count is shown');
  assert.ok(!html1.includes('17.37') && !html1.includes('deadbeef'), 'internal fields never public');
  assert.ok(!html1.includes('href="https://www.lulu.com'), 'still no link without owner approval');
  // ... and with a matching owner approval the link is enabled.
  writeFileSync(join(tmp, 'approvals.json'), JSON.stringify({ 'key-of-solomon-1889': { purchase_link_approved: true, approved_by: 'TEST', approved_at: '2027-01-01', sales_config_revision: 'TEST-s1', product_facts_revision: 'TEST-f1' } }));
  r = build({ out: join(tmp, 'out2'), approvalsPath: join(tmp, 'approvals.json'), env: { EMFAU_COMMERCE_DIR: join(tmp, 'commerce'), EMFAU_BOOK_DIR: join(tmp, 'book') } });
  assert.equal(r.books[0].purchase.enabled, true);
  const html2 = readFileSync(join(r.outDir, 'books/key-of-solomon-1889/index.html'), 'utf8');
  assert.ok(html2.includes('href="https://www.lulu.com/shop/test/product-test.html"'));
  assert.ok(html2.includes('data-track="outbound_lulu"'));
  const ld = JSON.parse(html2.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
  assert.equal(ld.offers.price, '39.95');
});

test('edition images: public only with an approval (owner entry or Agent 03 flag); preview build flags them', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'ed-'));
  mkdirSync(join(tmp, 'book'), { recursive: true });
  const facts = (approved) => JSON.stringify({ product_id: 'key-of-solomon-1889', revision: 'T-r2', status: 'interior_ready', page_count: 160, preview_assets_approved_for_public: approved, verifiable_interventions: ['Library stamp removed from p. 114; no printed text touched'], edition_note: 'INTERNAL-NOTE', interior_sha256: 'cafebabe' });
  writeFileSync(join(tmp, 'book/product-facts.json'), facts(false));
  writeFileSync(join(tmp, 'none.json'), JSON.stringify({ 'key-of-solomon-1889': { purchase_link_approved: false } }));
  writeFileSync(join(tmp, 'owner.json'), JSON.stringify({ 'key-of-solomon-1889': { purchase_link_approved: false, preview_images_approved: true, preview_images_approved_by: 'T', preview_images_approved_at: '2026-12-05' } }));
  const env = { EMFAU_COMMERCE_DIR: '/nonexistent', EMFAU_BOOK_DIR: join(tmp, 'book') };
  let pub = build({ out: join(tmp, 'pub'), env, approvalsPath: join(tmp, 'none.json') });
  let html = readFileSync(join(pub.outDir, 'books/key-of-solomon-1889/index.html'), 'utf8');
  assert.ok(!html.includes('/assets/edition/'), 'unapproved edition images must not be public');
  assert.ok(!walk(pub.outDir).some((f) => f.includes('/assets/edition/')));
  assert.ok(html.includes('Library stamp removed from p. 114'), 'verifiable interventions are public');
  assert.ok(!html.includes('INTERNAL-NOTE') && !html.includes('cafebabe'), 'edition_note/hash never public');
  const prev = build({ preview: true, out: join(tmp, 'prev'), env, approvalsPath: join(tmp, 'none.json') });
  html = readFileSync(join(prev.outDir, 'books/key-of-solomon-1889/index.html'), 'utf8');
  assert.ok(html.includes('/assets/edition/plate-02.webp') && html.includes('Internal preview'));
  pub = build({ out: join(tmp, 'pub2'), env, approvalsPath: join(tmp, 'owner.json') });
  html = readFileSync(join(pub.outDir, 'books/key-of-solomon-1889/index.html'), 'utf8');
  assert.ok(html.includes('/assets/edition/plate-02.webp') && html.includes('/assets/edition/compare-page-114-edition.webp') && existsSync(join(pub.outDir, 'assets/edition/compare-page-114-scan.webp')), 'owner-approved images appear publicly');
  assert.ok(html.includes('Wellcome Collection, London (b24884431), Public Domain Mark'), 'source and rights note shown');
  assert.ok(!html.includes('Internal preview'));
  writeFileSync(join(tmp, 'book/product-facts.json'), facts(true));
  pub = build({ out: join(tmp, 'pub3'), env, approvalsPath: join(tmp, 'none.json') });
  assert.ok(readFileSync(join(pub.outDir, 'books/key-of-solomon-1889/index.html'), 'utf8').includes('/assets/edition/plate-02.webp'), 'Agent 03 flag also approves');
});


test('page count from interior_ready facts stays marked provisional', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'pc-'));
  mkdirSync(join(tmp, 'book'));
  writeFileSync(join(tmp, 'book/product-facts.json'), JSON.stringify({ product_id: 'key-of-solomon-1889', revision: 'T', status: 'interior_ready', page_count: 160 }));
  const r = build({ out: join(tmp, 'o'), env: { EMFAU_COMMERCE_DIR: '/nonexistent', EMFAU_BOOK_DIR: join(tmp, 'book') } });
  const spec = r.books[0].specs.find((s) => s.key === 'pages');
  assert.equal(spec.value, '160');
  assert.equal(spec.status, 'provisional');
});

test('website matches the confirmed product data (book/product-facts.json r2.x) when available', { skip: !existsSync('/mnt/project-files/emfau/book/product-facts.json') && 'Agent 03 hand-off not mounted' }, () => {
  const facts = JSON.parse(readFileSync('/mnt/project-files/emfau/book/product-facts.json', 'utf8'));
  const r = build({ out: mkdtempSync(join(tmpdir(), 'pf-')), env: { EMFAU_COMMERCE_DIR: '/mnt/project-files/emfau/commerce', EMFAU_BOOK_DIR: '/mnt/project-files/emfau/book' } });
  const b = r.books[0];
  const spec = (k) => b.specs.find((s) => s.key === k).value;
  assert.equal(spec('pages'), String(facts.page_count));
  assert.ok(spec('format').startsWith(`${facts.trim_width_in} × ${facts.trim_height_in} in`.replace('.0 ', ' ').replace('.0 ', ' ')) || spec('format').startsWith('7 × 10 in'));
  assert.equal(b.originalEdition.year, facts.original_year);
  assert.equal(b.creator, facts.translator_editor);
  assert.deepEqual(b.restoration.verifiedClaims, facts.verifiable_interventions);
  const html = readFileSync(join(r.outDir, 'books/key-of-solomon-1889/index.html'), 'utf8');
  assert.ok(html.includes('The limitation notice reproduced in this facsimile refers solely to the original edition of 1889. This facsimile edition is not limited or numbered.'), 'mandatory limitation sentence verbatim');
  if (facts.limitation_statement) {
    assert.equal(b.limitationStatement, facts.limitation_statement, 'limitation text comes from product-facts');
    assert.ok(html.includes(facts.limitation_statement));
  }
  assert.ok(!/\blimited edition\b/i.test(html.replace(/Limited edition of 500 numbered copies \(1889 printing only\)/g, '')), 'no limited-edition claim for the new product');
  assert.ok(!/near original size|original page size/i.test(html), 'no original-size claim');

});

test('base path: every root-relative address gets the prefix and still points at a built file', () => {
  const out = mkdtempSync(join(tmpdir(), 'base-'));
  const r = build({ out, env: { EMFAU_BASE_PATH: '/EmfauPublishing/' } });
  assert.equal(r.basePath, '/EmfauPublishing');
  const pages = walk(out).filter((f) => f.endsWith('.html'));
  assert.ok(pages.length >= 11);
  let checked = 0;
  for (const f of pages) {
    const html = readFileSync(f, 'utf8');
    const urls = [...html.matchAll(/\b(?:href|src|content|poster)="(\/[^"]*)"/g)].map((m) => m[1]);
    for (const m of html.matchAll(/\b(?:srcset|imagesrcset)="([^"]*)"/g)) urls.push(...m[1].split(',').map((x) => x.trim().split(/\s+/)[0]));
    for (const u of urls.filter((x) => x.startsWith('/') && !x.startsWith('//'))) {
      assert.ok(u === '/EmfauPublishing/' || u.startsWith('/EmfauPublishing/'), `${f}: ${u} lacks the base path`);
      const rel = decodeURIComponent(u.slice('/EmfauPublishing'.length).split(/[?#]/)[0]);
      const target = join(out, rel);
      assert.ok(existsSync(target) && (!statSync(target).isDirectory() || existsSync(join(target, 'index.html'))), `${f}: ${u} points at nothing`);
      checked++;
    }
  }
  assert.ok(checked > 200, `only ${checked} addresses checked`);
});

test('base path: unset means an unchanged root build; invalid values are refused', () => {
  assert.equal(normaliseBasePath(undefined), '');
  assert.equal(normaliseBasePath('/'), '');
  assert.equal(normaliseBasePath('repo'), '/repo');
  assert.throws(() => normaliseBasePath('/a b'));
  assert.throws(() => normaliseBasePath('/x"><script>'));
  const html = '<a href="/books/"><img src="/assets/a.webp" srcset="/assets/a.webp 540w, /assets/b.webp 1088w"></a><a href="https://example.org/">x</a><a href="#main">y</a>';
  assert.equal(withBasePath(html, ''), html);
  assert.equal(withBasePath(html, '/r'), '<a href="/r/books/"><img src="/r/assets/a.webp" srcset="/r/assets/a.webp 540w, /r/assets/b.webp 1088w"></a><a href="https://example.org/">x</a><a href="#main">y</a>');
  const r = build({ out: mkdtempSync(join(tmpdir(), 'root-')), env: emptyEnv });
  assert.equal(r.basePath, '');
  assert.ok(readFileSync(join(r.outDir, 'index.html'), 'utf8').includes('href="/styles/main.css"'));
});
