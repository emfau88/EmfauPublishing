#!/usr/bin/env node
// Static site build. Zero runtime dependencies.
//
//   node scripts/build.mjs            -> public build into dist/
//   node scripts/build.mjs --preview  -> preview build into dist-preview/ (adds
//                                        internal brand page, shows provisional price)
//   --fixtures                         -> also render test fixtures (tests only)
//   --out <dir>                        -> custom output directory
//
// Hand-off files are read from paths in site.config.json (relative to website/),
// overridable with EMFAU_COMMERCE_DIR / EMFAU_BOOK_DIR.
// EMFAU_BASE_PATH=/name builds for a host that serves the site below the domain root
// (GitHub Pages project site). Unset: root deployment, output unchanged.

import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, cpSync, rmSync } from 'node:fs';
import { dirname, join, resolve, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { layout } from '../src/templates/layout.mjs';
import * as P from '../src/templates/pages.mjs';
import * as I from '../src/templates/info.mjs';
import { brandPage } from '../src/templates/brand.mjs';
import { landingDark } from '../src/templates/landing-dark.mjs';
import { buildPublicBook } from '../lib/public-data.mjs';
import { loadPhotoManifest, resolvePhotos } from '../lib/photos.mjs';
import { analyticsSetup } from '../lib/analytics.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

export function readJson(p) {
  if (!p || !existsSync(p)) return null;
  return JSON.parse(readFileSync(p, 'utf8'));
}

export function loadHandoffs(config, env = process.env) {
  const commerceDir = env.EMFAU_COMMERCE_DIR;
  const bookDir = env.EMFAU_BOOK_DIR;
  const salesPath = commerceDir ? join(commerceDir, 'sales-config.json') : resolve(ROOT, config.handoffs.salesConfig);
  const factsPath = bookDir ? join(bookDir, 'product-facts.json') : resolve(ROOT, config.handoffs.productFacts);
  return {
    salesConfig: readJson(salesPath),
    productFacts: readJson(factsPath),
    paths: { salesPath, factsPath },
  };
}

// Path prefix for hosts that serve the site below the domain root. '' means root.
export function normaliseBasePath(value) {
  const s = String(value || '').trim().replace(/^\/+|\/+$/g, '');
  if (!s) return '';
  if (!/^[A-Za-z0-9._~-]+(\/[A-Za-z0-9._~-]+)*$/.test(s)) throw new Error(`EMFAU_BASE_PATH invalid: ${value}`);
  return `/${s}`;
}

// Templates write root-relative addresses (/assets/..., /books/...). For a prefixed deployment
// every such address in the finished page gets the prefix: link and image attributes, srcset lists, JSON-LD images.
export function withBasePath(html, basePath) {
  if (!basePath) return html;
  const one = (u) => u.replace(/^(\s*)\/(?!\/)/, `$1${basePath}/`);
  return html
    .replace(/\b(href|src|content|poster)="\/(?!\/)/g, `$1="${basePath}/`)
    .replace(/\b(srcset|imagesrcset)="([^"]*)"/g, (m, attr, list) => `${attr}="${list.split(',').map(one).join(',')}"`)
    .replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/g, (m, a, json, z) => a + json.replace(/"\/assets\//g, `"${basePath}/assets/`) + z);
}

export function loadBooks({ fixtures = false } = {}) {
  const dirs = [join(ROOT, 'content/books')];
  if (fixtures) dirs.push(join(ROOT, 'content/fixtures'));
  const books = [];
  for (const d of dirs) {
    for (const f of readdirSync(d).filter((x) => x.endsWith('.json')).sort()) {
      const b = JSON.parse(readFileSync(join(d, f), 'utf8'));
      if (!fixtures && (b.public !== true || b.fixture)) continue;
      books.push(b);
    }
  }
  return books.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

export function build({ preview = false, fixtures = false, out, env = process.env, configOverride, approvalsPath } = {}) {
  const config = structuredClone(configOverride || JSON.parse(readFileSync(join(ROOT, 'site.config.json'), 'utf8')));
  const approvals = readJson(approvalsPath || join(ROOT, 'release/approvals.json')) || {};
  const mode = preview ? 'preview' : 'public';
  const outDir = resolve(ROOT, out || (preview ? 'dist-preview' : 'dist'));
  const { salesConfig, productFacts, paths } = loadHandoffs(config, env);
  const analytics = analyticsSetup(config.analytics);
  let imprint = null;
  if (env.EMFAU_IMPRINT_JSON) {
    try {
      const j = JSON.parse(env.EMFAU_IMPRINT_JSON);
      if (j.name && j.street && j.city) imprint = j; else throw new Error('name, street and city are required');
    } catch (e) { throw new Error(`EMFAU_IMPRINT_JSON invalid: ${e.message}`); }
  }
  // Contact email may also come from the environment so no personal address sits in git.
  if (env.EMFAU_CONTACT_EMAIL) config.contact = { ...config.contact, email: env.EMFAU_CONTACT_EMAIL };
  const basePath = normaliseBasePath(env.EMFAU_BASE_PATH);
  const ctx = { config, mode, analytics, imprint };
  const log = [...analytics.warnings.map((w) => `analytics: ${w}`)];
  log.push(`analytics: ${analytics.enabled ? analytics.provider : 'off'}`);
  if (basePath) log.push(`base path: ${basePath}`);

  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(outDir, { recursive: true });

  const books = loadBooks({ fixtures }).map((b) => {
    // Hand-off files describe one product each; apply only to the matching id.
    const sc = salesConfig?.product_id === b.id ? salesConfig : null;
    const pf = productFacts?.product_id === b.id ? productFacts : null;
    const pb = buildPublicBook(b, { salesConfig: sc, productFacts: pf, approvals, mode });
    for (const w of pb.warnings) log.push(`[${b.id}] ${w}`);
    pb.editionImages = [];
    pb.editionExtras = [];
    if (pb.editionPreview) {
      for (const img of pb.editionPreview.images) {
        const from = join(ROOT, 'src/assets/edition', img.file);
        if (!existsSync(from)) { log.push(`[${b.id}] edition image missing: ${img.file}`); continue; }
        pb.editionImages.push({ name: img.file, src: `edition/${img.file}`, from, meta: img, small: null });
        // Crops of the same approved image (scan half / edition half), shown stacked on phones.
        for (const part of [img.parts?.scan, img.parts?.edition].filter(Boolean)) pb.editionExtras.push(part);
      }
      // Small versions for the gallery thumbnails.
      pb.editionThumbs = {};
      for (const img of pb.editionImages) {
        if (existsSync(join(ROOT, 'src/assets/edition', `thumb-${img.name}`))) { pb.editionThumbs[img.name] = `thumb-${img.name}`; pb.editionExtras.push(`thumb-${img.name}`); }
        if (existsSync(join(ROOT, 'src/assets/edition', `w640-${img.name}`))) { img.small = `edition/w640-${img.name}`; pb.editionExtras.push(`w640-${img.name}`); }
      }
      // Detail crop of an approved plate, used as line art (home page).
      if (b.motif) pb.editionExtras.push(b.motif.small);
      pb.editionExtras = pb.editionExtras.filter((f) => existsSync(join(ROOT, 'src/assets/edition', f)));
      log.push(`[${b.id}] edition images: ${pb.editionImages.length} (${pb.editionPreview.approved ? 'approved for public' : 'NOT approved, preview build only'})`);
    }
    // Real photographs of the printed copy (empty until the proof exists).
    const photosRoot = env.EMFAU_PHOTOS_DIR || join(ROOT, 'content/photos');
    const photosDir = join(photosRoot, b.id);
    const ph = resolvePhotos(loadPhotoManifest(photosRoot, b.id), { photosDir, mode, currentRevision: pf?.revision || null });
    for (const w of ph.warnings) log.push(`[${b.id}] ${w}`);
    pb.photos = ph.photos;
    // Planned photo positions that are still empty (rendered as labelled frames in the preview build only).
    pb.photoSlotsOpen = (loadPhotoManifest(photosRoot, b.id)?.slots || []).filter((x) => !x.file && x.role !== 'og').map((x) => ({ id: x.id, shot: x.shot }));
    pb.heroPhoto = ph.photos.find((x) => x.role === 'hero') || null;
    pb.galleryPhotos = ph.photos.filter((x) => x.role === 'gallery');
    // Digital illustrations are placeholders: dropped as soon as one approved photograph of a printed copy exists.
    pb.illustrations = ph.photos.some((x) => !x.internal) ? [] : (b.illustrations || []);
    const og = ph.photos.find((x) => x.role === 'og' && !x.internal) || (pb.heroPhoto && !pb.heroPhoto.internal ? pb.heroPhoto : null);
    pb.ogImagePath = og ? `/assets/${og.src}` : b.cover?.og ? `/assets/${b.cover.og}` : `/assets/${b.heroImage}`;
    log.push(`[${b.id}] product photos: ${ph.photos.length}${ph.photos.some((x) => x.internal) ? ' (some NOT approved, preview build only)' : ''}`);
    log.push(`[${b.id}] purchase ${pb.purchase.enabled ? 'ENABLED' : 'disabled'}${pb.purchase.enabled ? '' : ': ' + pb.purchase.reasons.join(', ')}`);
    return pb;
  });

  const shipping = (salesConfig?.shipping_examples || [])
    .filter((s) => s.method === 'Mail')
    .map((s) => ({ country: { US: 'United States', DE: 'Germany', GB: 'United Kingdom', AT: 'Austria', FR: 'France' }[s.country] || s.country, amount: `${s.amount.toFixed(2)} ${s.currency}`, days: s.days, date: (salesConfig.checked_at || '').slice(0, 10) }));
  ctx.shipping = shipping;
  const lead = books.find((x) => !x.fixture);
  ctx.navCta = lead ? { href: `/books/${lead.slug}/`, label: 'See the book' } : null;

  const pages = [];
  const add = (path, opts) => pages.push({ path, html: layout(ctx, { path, ...opts }) });
  const ogDefault = books[0] ? books[0].ogImagePath : null;

  const coverPreload = (b) => (b?.cover && !b.heroPhoto ? { href: `/assets/${b.cover.front}`, srcset: `/assets/${b.cover.front540} 540w, /assets/${b.cover.front} ${b.cover.width}w`, sizes: '(min-width: 56rem) 24rem, 58vw' } : null);
  add('/', { title: config.brand.name, description: config.brand.description, body: P.home(ctx, books), ogImage: ogDefault, preloadImage: coverPreload(books[0]) });
  add('/books/', { title: 'Catalogue', description: `Editions published by ${config.brand.name}.`, body: P.catalogue(ctx, books), ogImage: ogDefault });
  for (const b of books) {
    add(`/books/${b.slug}/`, {
      title: `${b.title} (${b.originalEdition.year} facsimile)`,
      description: b.shortDescription,
      body: P.product(ctx, b),
      ogImage: b.ogImagePath,
      ogImageAlt: b.cover?.alt,
      jsonLd: P.productJsonLd(ctx, b),
      noindex: !!b.fixture,
      after: ' ',
      preloadImage: coverPreload(b),
    });
  }

  // Campaign landing pages: one per public book, never indexed, not in the sitemap.
  for (const b of books.filter((x) => !x.fixture)) {
    add(`/go/${b.slug}/`, {
      title: `${b.title}: ${b.editionLine}`,
      description: b.shortDescription,
      body: P.landing(ctx, b),
      ogImage: b.ogImagePath,
      ogImageAlt: b.cover?.alt,
      noindex: true,
      bare: true,
      after: ' ',
      preloadImage: coverPreload(b),
    });
  }

  // Dark variant of the campaign page (/go/<slug>/dark/): an additional page with its own stylesheet.
  // The light page above stays as it is, so either one can be used or dropped without touching the other.
  for (const b of books.filter((x) => !x.fixture && x.campaign)) {
    add(`/go/${b.slug}/dark/`, {
      title: `${b.title}: ${b.editionLine}`,
      description: b.shortDescription,
      body: landingDark(ctx, b),
      ogImage: b.ogImagePath,
      ogImageAlt: b.cover?.alt,
      noindex: true,
      bare: true,
      after: ' ',
      preloadImage: coverPreload(b),
      styles: ['/styles/landing-dark.css'],
      bodyClass: 'theme-dark',
      themeColor: '#0b0a08',
    });
  }

  add('/about/', { title: 'About', description: `About ${config.brand.name}.`, body: I.about(ctx) });
  add('/edition-standards/', { title: 'Edition standards', description: 'How we reproduce historical books: one identified source, facsimile not re-setting, every change on record.', body: I.standards(ctx) });
  add('/ordering/', { title: 'Ordering & shipping', description: 'How ordering, printing and delivery work.', body: I.ordering(ctx, books, shipping) });
  add('/contact/', { title: 'Contact', description: `Contact ${config.brand.name}.`, body: I.contact(ctx) });
  add('/legal/imprint/', { title: 'Legal notice', description: 'Legal notice (Impressum).', body: I.imprint(ctx), noindex: true });
  add('/legal/privacy/', { title: 'Privacy policy', description: 'Privacy policy.', body: I.privacy(ctx), noindex: true });
  add('/legal/terms/', { title: 'Terms & consumer information', description: 'Terms and consumer information.', body: I.terms(ctx), noindex: true });
  if (preview) add('/internal/brand/', { title: 'Brand concepts (internal)', description: 'Internal brand comparison.', body: brandPage(ctx), noindex: true });

  for (const p of pages) {
    const dir = join(outDir, p.path);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, 'index.html'), withBasePath(p.html, basePath));
  }
  writeFileSync(join(outDir, '404.html'), withBasePath(layout(ctx, { path: '/404', title: 'Page not found', description: 'Page not found.', body: I.notFound(), noindex: true }), basePath));

  // Static assets: copy only what the site needs (no legacy, no PDFs).
  cpSync(join(ROOT, 'src/styles'), join(outDir, 'styles'), { recursive: true });
  // Provider bridge scripts ship only when that provider is enabled.
  cpSync(join(ROOT, 'src/js'), join(outDir, 'js'), { recursive: true, filter: (f) => !/track-umami\.js$/.test(f) || analytics.provider === 'umami' });
  cpSync(join(ROOT, 'src/assets/fonts'), join(outDir, 'assets/fonts'), { recursive: true, filter: (s) => !/\.(woff2|txt)$/.test(s) || /EB-Garamond-OFL\.txt$/.test(s) || /eb-garamond-latin(-ext)?-(400-normal|400-italic|500-normal)\.woff2$/.test(s) });
  cpSync(join(ROOT, 'src/assets/preview'), join(outDir, 'assets/preview'), { recursive: true });
  cpSync(join(ROOT, 'src/assets/cover'), join(outDir, 'assets/cover'), { recursive: true });
  for (const b of books) for (const img of b.editionImages || []) {
    mkdirSync(join(outDir, 'assets/edition'), { recursive: true });
    if (img.meta.parts) continue; // shown as two crops (editionExtras), the side-by-side original is not shipped
    cpSync(img.from, join(outDir, 'assets', img.src));
  }
  for (const b of books) for (const f of b.editionExtras || []) cpSync(join(ROOT, 'src/assets/edition', f), join(outDir, 'assets/edition', f));
  // Digital illustrations (placeholders, always labelled as such by the templates).
  for (const b of books) for (const i of b.illustrations || []) for (const f of [i.file, i.small].filter(Boolean)) {
    mkdirSync(join(outDir, 'assets/illustration'), { recursive: true });
    cpSync(join(ROOT, 'src/assets/illustration', f), join(outDir, 'assets/illustration', f));
  }
  for (const b of books) for (const ph of b.photos || []) {
    mkdirSync(join(outDir, 'assets/photos'), { recursive: true });
    cpSync(ph.from, join(outDir, 'assets', ph.src));
  }
  const brandSrc = join(ROOT, 'src/assets/brand');
  if (preview) cpSync(brandSrc, join(outDir, 'assets/brand'), { recursive: true });
  else cpSync(join(brandSrc, config.brand.concept), join(outDir, 'assets/brand', config.brand.concept), { recursive: true });

  // robots / sitemap: sitemap only with a real domain; robots blocks all until launch.
  const base = config.site.baseUrl ? config.site.baseUrl.replace(/\/$/, '') : null;
  if (config.site.launchReady && base) {
    writeFileSync(join(outDir, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${base}/sitemap.xml\n`);
    const urls = pages.filter((p) => !p.path.startsWith('/legal/') && !p.path.startsWith('/internal/') && !p.path.startsWith('/go/')).map((p) => `<url><loc>${base}${p.path}</loc></url>`).join('');
    writeFileSync(join(outDir, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>\n`);
  } else {
    writeFileSync(join(outDir, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
  }
  // Cloudflare Pages / Netlify compatible security headers.
  writeFileSync(join(outDir, '_headers'), `/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()\n  Content-Security-Policy: default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; font-src 'self'; script-src ${['\'self\'', ...analytics.csp.script].join(' ')}; connect-src ${['\'self\'', ...analytics.csp.connect].join(' ')}; object-src 'none'; base-uri 'self'; frame-ancestors 'none'\n${config.site.launchReady ? '' : '  X-Robots-Tag: noindex, nofollow\n'}`);

  return { outDir, pages: pages.map((p) => p.path), books, log, paths, basePath };
}

// CLI
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const outIdx = args.indexOf('--out');
  const res = build({ preview: args.includes('--preview'), fixtures: args.includes('--fixtures'), out: outIdx >= 0 ? args[outIdx + 1] : undefined });
  console.log(`Built ${res.pages.length} pages into ${res.outDir}`);
  console.log(`Hand-offs: sales-config=${existsSync(res.paths.salesPath) ? res.paths.salesPath : 'MISSING'} · product-facts=${existsSync(res.paths.factsPath) ? res.paths.factsPath : 'MISSING'}`);
  for (const l of res.log) console.log('  ' + l);
}
