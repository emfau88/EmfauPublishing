import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';
import { deflateSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { imageSize, resolvePhotos, isApproved } from '../../lib/photos.mjs';
import { build } from '../../scripts/build.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const ID = 'key-of-solomon-1889';

function png(w, h) {
  const crc = (b) => { let c = ~0; for (const x of b) { c ^= x; for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1)); } return ~c >>> 0; };
  const chunk = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  const raw = Buffer.alloc((w * 3 + 1) * h, 200); for (let y = 0; y < h; y++) raw[y * (w * 3 + 1)] = 0;
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}
const slot = (o) => ({ id: 'x', role: 'gallery', file: null, alt: 'Alt text', caption: 'Open at a plate.', approved: false, approved_by: null, approved_at: null, photo_of_revision: null, ...o });
const OK = { approved: true, approved_by: 'Owner', approved_at: '2027-01-10', photo_of_revision: 'R-1' };

function setup(slots) {
  const dir = mkdtempSync(join(tmpdir(), 'ph-'));
  mkdirSync(join(dir, ID));
  writeFileSync(join(dir, ID, 'hero.png'), png(40, 50));
  writeFileSync(join(dir, ID, 'open.png'), png(60, 40));
  writeFileSync(join(dir, `${ID}.json`), JSON.stringify({ product_id: ID, copy_kind: 'proof', slots }));
  return dir;
}
const page = (r) => readFileSync(join(r.outDir, `books/${ID}/index.html`), 'utf8');

test('imageSize reads PNG, JPEG and WebP headers', () => {
  const d = mkdtempSync(join(tmpdir(), 'sz-'));
  writeFileSync(join(d, 'a.png'), png(12, 34));
  assert.deepEqual(imageSize(join(d, 'a.png')), { width: 12, height: 34 });
  const jpg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 4, 0, 0, 0xff, 0xc0, 0, 11, 8, 0x03, 0x20, 0x04, 0xb0, 3, 0, 0, 0, 0, 0, 0, 0, 0]);
  writeFileSync(join(d, 'a.jpg'), jpg);
  assert.deepEqual(imageSize(join(d, 'a.jpg')), { width: 1200, height: 800 });
  const webp = Buffer.alloc(40); webp.write('RIFF', 0); webp.write('WEBP', 8); webp.write('VP8X', 12); webp.writeUIntLE(1599, 24, 3); webp.writeUIntLE(1999, 27, 3);
  writeFileSync(join(d, 'a.webp'), webp);
  assert.deepEqual(imageSize(join(d, 'a.webp')), { width: 1600, height: 2000 });
});

test('approval needs approver, date and the printed revision', () => {
  assert.equal(isApproved(slot({ approved: true })), false);
  assert.equal(isApproved(slot({ ...OK, photo_of_revision: null })), false);
  assert.equal(isApproved(slot(OK)), true);
});

test('empty slots render nothing and the digital fallback stays labelled', () => {
  const r = build({ out: mkdtempSync(join(tmpdir(), 'pb-')) });
  const html = page(r);
  assert.ok(!html.includes('id="printed-book"'));
  assert.ok(!/Photograph of the printed/.test(html));
  assert.ok(!existsSync(join(r.outDir, 'assets/photos')));
});

test('unapproved photos: never public, preview only with internal flag', () => {
  const env = { EMFAU_PHOTOS_DIR: setup([slot({ id: 'hero', role: 'hero', file: 'hero.png' }), slot({ id: 'open', file: 'open.png' })]) };
  const pub = build({ out: mkdtempSync(join(tmpdir(), 'pb-')), env });
  assert.ok(!page(pub).includes('/assets/photos/'));
  assert.ok(!existsSync(join(pub.outDir, 'assets/photos')));
  assert.ok(pub.log.some((l) => l.includes('not approved for public use')));
  const pre = build({ preview: true, out: mkdtempSync(join(tmpdir(), 'pp-')), env });
  const html = page(pre);
  assert.ok(html.includes('/assets/photos/hero.png'));
  assert.ok(html.includes('this photograph is not yet approved'));
});

test('approved photos replace the digital hero, get a gallery, OG image and fixed photo caption', () => {
  const env = { EMFAU_PHOTOS_DIR: setup([slot({ id: 'hero', role: 'hero', file: 'hero.png', ...OK }), slot({ id: 'open', file: 'open.png', ...OK })]) };
  const r = build({ out: mkdtempSync(join(tmpdir(), 'pa-')), env });
  const html = page(r);
  assert.ok(html.includes('src="/assets/photos/hero.png" alt="Alt text" width="40" height="50" fetchpriority="high"'));
  assert.ok(html.includes('id="printed-book"'));
  assert.ok(html.includes('Open at a plate. Photograph of the printed proof copy (interior R-1).'));
  assert.ok(!html.includes('Not a photograph'));
  assert.ok(html.includes('og:image" content="/assets/photos/hero.png'));
  assert.ok(existsSync(join(r.outDir, 'assets/photos/open.png')));
  assert.ok(!html.includes('this photograph is not yet approved'));
  assert.equal(r.books[0].purchase.enabled, false, 'photos never unlock purchase');
});

test('bad slots are rejected with a warning', () => {
  const { photos, warnings } = resolvePhotos({ slots: [
    slot({ id: 'a', file: '../escape.png', ...OK }), slot({ id: 'b', file: 'missing.png', ...OK }),
    slot({ id: 'c', file: 'hero.png', alt: '', ...OK }), slot({ id: 'd', file: 'hero.png', role: 'banner', ...OK }),
  ] }, { photosDir: join(setup([]), ID), mode: 'public' });
  assert.equal(photos.length, 0);
  assert.equal(warnings.length, 4);
});

test('no unapproved photo file is tracked in git (repository is public)', () => {
  let tracked = [];
  try { tracked = execFileSync('git', ['ls-files', 'content/photos'], { cwd: ROOT, encoding: 'utf8' }).split('\n').filter((f) => /\.(jpe?g|webp|png)$/i.test(f)); } catch { return; }
  for (const f of tracked) {
    const [, id, file] = f.match(/content\/photos\/([^/]+)\/(.+)$/) || [];
    const m = JSON.parse(readFileSync(join(ROOT, 'content/photos', `${id}.json`), 'utf8'));
    const s = m.slots.find((x) => x.file === file);
    assert.ok(s && isApproved(s), `${f} is committed but not an approved slot`);
  }
});

test('digital illustrations: each one marked as an illustration (visible mark and alt text), never in the photo system, gone once a real photo is approved', () => {
  const r = build({ out: mkdtempSync(join(tmpdir(), 'il-')) });
  const home = readFileSync(join(r.outDir, 'index.html'), 'utf8');
  const dark = readFileSync(join(r.outDir, `go/${ID}/dark/index.html`), 'utf8');
  for (const [name, html] of [['home', home], ['dark campaign page', dark], ['book page', readFileSync(join(r.outDir, `books/${ID}/index.html`), 'utf8')]]) {
    const shown = (html.match(/<img src="\/assets\/illustration\//g) || []).length;
    assert.ok(shown > 0, `${name}: shows an illustration`);
    assert.equal((html.match(/class="illus-tag">Digital illustration</g) || []).length, shown, `${name}: every illustration carries the visible tag`);
    for (const m of html.matchAll(/<img src="\/assets\/illustration\/[^>]*? alt="([^"]*)"/g)) assert.match(m[1], /^Illustration: /, `${name}: alt text says it is an illustration`);
    assert.ok(!/Photograph of the printed/.test(html), `${name}: nothing is called a photograph`);
    for (const m of html.matchAll(/\/assets\/illustration\/([a-z0-9-]+\.webp)/g)) assert.ok(existsSync(join(r.outDir, 'assets/illustration', m[1])), `${m[1]} is shipped`);
  }
  assert.ok(home.includes('Show generated images as photographs of a book.'), 'the promise on the home page stands');
  assert.ok(!existsSync(join(r.outDir, 'assets/photos')), 'illustrations do not go through the photo system');
  // source files: registered, and only the ones the content file names
  const named = JSON.parse(readFileSync(join(ROOT, 'content/books', `${ID}.json`), 'utf8')).illustrations.flatMap((i) => [i.file, i.small]).filter(Boolean).sort();
  assert.deepEqual(readdirSync(join(ROOT, 'src/assets/illustration')).sort(), named);
  const register = readFileSync(join(ROOT, 'assets-register.md'), 'utf8');
  for (const f of named.filter((n) => !/-\d+\.webp$/.test(n))) assert.ok(register.includes(f.replace(/\.webp$/, '')), `${f} is in the asset register`);

  // one approved photograph of a printed copy: the illustrations are gone everywhere
  const env = { EMFAU_PHOTOS_DIR: setup([slot({ id: 'hero', role: 'hero', file: 'hero.png', ...OK }), slot({ id: 'open', file: 'open.png', ...OK })]) };
  const real = build({ out: mkdtempSync(join(tmpdir(), 'ir-')), env });
  for (const p of ['index.html', `go/${ID}/dark/index.html`, `books/${ID}/index.html`]) assert.ok(!/assets\/illustration\/|illus-tag|Digital illustration/.test(readFileSync(join(real.outDir, p), 'utf8')), `${p}: no illustration next to real photographs`);
  assert.ok(!existsSync(join(real.outDir, 'assets/illustration')));
});
