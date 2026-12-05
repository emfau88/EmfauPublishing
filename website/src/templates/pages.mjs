import { esc } from './layout.mjs';

const STATUS_TEXT = {
  in_preparation: 'In preparation · not yet available to order',
  available: 'Available · printed to order',
  link_pending: 'Printed to order · ordering link to follow',
};

const TAG = { provisional: 'Provisional', pending: 'Pending', confirmed: 'Confirmed' };

function statusPill(book) {
  const cls = book.availability === 'available' ? ' status--available' : '';
  return `<span class="status${cls}">${esc(STATUS_TEXT[book.availability] || book.availability)}</span>`;
}

export function buyBox(book) {
  const p = book.purchase;
  const price = book.price.display
    ? `<div><div class="buy-price">${esc(book.price.display)}</div>${book.price.others?.length ? `<div class="buy-price-alt">${book.price.others.map(esc).join(' · ')}</div>` : ''}<div class="buy-price-label">${esc(book.price.label)}${book.price.status === 'confirmed' ? ' · plus shipping and any tax, shown by Lulu before you pay' : ''}</div></div>`
    : `<div><div class="buy-price">—</div><div class="buy-price-label">${esc(book.price.label)}</div></div>`;
  const cta = p.enabled
    ? `<a class="btn" href="${esc(p.url)}" rel="noopener" data-track="outbound_lulu" data-product="${esc(book.id)}">${esc(p.label)} <span aria-hidden="true">→</span></a>
       <p class="buy-note">You will continue to Lulu, our print-on-demand partner, where payment, printing and delivery are handled.</p>`
    : `<button class="btn" type="button" aria-disabled="true" disabled data-purchase-state="disabled" data-reasons="${esc(p.reasons.join(' '))}">${esc(book.availability === 'link_pending' ? 'Order link coming soon' : p.label)}</button>
       <p class="buy-note">${book.availability === 'link_pending'
    ? 'The edition is printed and sold to order through Lulu. The direct link appears here once we have checked it. No payment is taken on this site.'
    : 'Orders are not open yet. Nothing can be bought on this site, and no payment is taken here.'}</p>`;
  return `<aside class="buy" aria-label="Price and availability">${statusPill(book)}${price}${cta}<p class="buy-note"><a href="/ordering/">How ordering works</a></p></aside>`;
}

function record(rows) {
  return `<dl class="record">${rows.filter((r) => r[1] != null && r[1] !== '').map(([k, v, tag]) => `<div><dt>${esc(k)}</dt><dd>${v}${tag ? ` <span class="tag tag--${tag}">${TAG[tag]}</span>` : ''}</dd></div>`).join('')}</dl>`;
}

// ---------------------------------------------------------------- cover (digital artwork) and photos
export function coverFigure(b, { priority = false, caption = true, alt = true } = {}) {
  const c = b.cover;
  return `<figure class="cover-art">
      <img src="/assets/${esc(c.front)}" srcset="/assets/${esc(c.front540)} 540w, /assets/${esc(c.front)} ${c.width}w" sizes="(min-width: 56rem) 40vw, 90vw" alt="${alt ? esc(c.alt) : ''}" width="${c.width}" height="${c.height}"${priority ? ' fetchpriority="high"' : ' loading="lazy"'}>
      ${caption ? `<figcaption>${esc(b.coverNote)}</figcaption>` : ''}
    </figure>`;
}

// ---------------------------------------------------------------- product photos
const INTERNAL_PHOTO = '<p class="internal-flag" role="note">Internal preview: this photograph is not yet approved for publication.</p>';
export function photoFigure(p, { priority = false, cls = 'photo' } = {}) {
  return `<figure class="${cls}">
      <img src="/assets/${esc(p.src)}" alt="${esc(p.alt)}" width="${p.width}" height="${p.height}"${priority ? ' fetchpriority="high"' : ' loading="lazy"'}>
      <figcaption>${esc(p.caption)}</figcaption>${p.internal ? INTERNAL_PHOTO : ''}
    </figure>`;
}

// ---------------------------------------------------------------- home
export function home(ctx, books) {
  const first = books[0];
  return `
<section class="hero">
  <div class="wrap hero-grid">
    <div>
      <span class="label label--rubric">An independent press for historical books</span>
      <h1>Old books, <em>kept honest</em> and made to be read again.</h1>
      <p class="lede">We reproduce significant historical books from identified source copies, change only what the scan damaged, and record every change. The result is a physical edition you can trust and keep.</p>
      <p><a class="btn" href="/books/${esc(first.slug)}/">See the first edition</a> <a class="btn btn--ghost" href="/edition-standards/">Our edition standards</a></p>
    </div>
    ${first.heroPhoto ? photoFigure(first.heroPhoto, { priority: true }) : first.cover ? coverFigure(first, { priority: true }) : `<figure class="plate">
      <img src="/assets/${esc(first.heroImage)}" alt="${esc(first.heroImageAlt)}" width="1083" height="1600" fetchpriority="high">
      <figcaption>${esc(first.originalEdition.publisher)}, ${esc(first.originalEdition.place)}, ${esc(first.originalEdition.year)}. Title page from the source scan.</figcaption>
    </figure>`}
  </div>
</section>

<section class="section section--tint">
  <div class="wrap">
    <div class="section-head"><span class="label">What we promise</span><h2>Three rules for every edition</h2></div>
    <div class="two-col" style="grid-template-columns:repeat(auto-fit,minmax(15rem,1fr))">
      <div><h3>The source is named</h3><p class="muted">Every book states which physical copy it reproduces and where that copy is held, with a link you can check.</p></div>
      <div><h3>The history is not rewritten</h3><p class="muted">No re-typesetting, no modernised spelling, no redrawn plates and no generated imagery. We clean the scan, not the book.</p></div>
      <div><h3>Every change is on record</h3><p class="muted">Interventions are logged page by page and published with the edition, so you know exactly what you are holding.</p></div>
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="section-head"><span class="label">The list</span><h2>Catalogue</h2></div>
    ${catalogueGrid(books)}
  </div>
</section>`;
}

function catalogueGrid(books) {
  const cards = books.map((b) => `
    <a class="card" href="/books/${esc(b.slug)}/">
      ${b.heroPhoto && !b.heroPhoto.internal ? `<figure class="photo"><img src="/assets/${esc(b.heroPhoto.src)}" alt="" width="${b.heroPhoto.width}" height="${b.heroPhoto.height}" loading="lazy"></figure>` : b.cover ? coverFigure(b, { caption: false, alt: false }) : `<figure class="plate"><img src="/assets/${esc(b.heroImage)}" alt="" width="1083" height="1600" loading="lazy"></figure>`}
      <div>
        <span class="card-meta">${esc(b.originalEdition.year)} · ${esc(b.creator)}</span>
        <h3>${esc(b.title)}</h3>
        <p class="muted" style="margin:.4rem 0 .6rem">${esc(b.editionLine)}</p>
        ${statusPill(b)}
      </div>
    </a>`).join('');
  return `<div class="catalogue">${cards}
    <div class="empty-slot"><p class="label">Further titles</p><p>New editions are announced here only when they are ready to order. We do not list books we have not made.</p></div>
  </div>`;
}

export function catalogue(ctx, books) {
  return `
<section class="section">
  <div class="wrap">
    <div class="section-head"><span class="label">Catalogue</span><h1>The list</h1>
    <p class="lede">${books.length === 1 ? 'One title is in preparation.' : `${books.length} titles.`} Every edition is printed to order from a documented historical source.</p></div>
    ${catalogueGrid(books)}
  </div>
</section>`;
}

// ---------------------------------------------------------------- product
function fold(id, title, inner, { openWide = false } = {}) {
  return `<details class="fold" id="${id}"${openWide ? ' data-open-wide' : ''}><summary><span class="fold-title">${esc(title)}</span></summary><div class="fold-body">${inner}</div></details>`;
}

function heroVisual(b) {
  if (b.heroPhoto) return photoFigure(b.heroPhoto, { priority: true });
  if (b.cover) return coverFigure(b, { priority: true });
  const imgs = b.editionImages || [];
  const left = imgs.find((i) => i.name === 'title-page.webp');
  const right = imgs.find((i) => i.meta.kind === 'plate');
  if (left && right) {
    return `<figure class="spread">
      <div class="spread-pages">
        <img src="/assets/${esc(left.src)}" alt="${esc(left.meta.alt || '')}" width="1101" height="1573" fetchpriority="high">
        <img src="/assets/${esc(right.src)}" alt="${esc(right.meta.alt || '')}" width="1101" height="1573">
      </div>
      <figcaption>Pages from the print-ready interior, shown digitally. Not a photograph: ${esc(b.coverNote.toLowerCase())}</figcaption>
    </figure>`;
  }
  return `<figure class="plate">
      <img src="/assets/${esc(b.heroImage)}" alt="${esc(b.heroImageAlt)}" width="1083" height="1600" fetchpriority="high">
      <figcaption>${esc(b.coverNote)}</figcaption>
    </figure>`;
}

export function product(ctx, b) {
  const o = b.originalEdition;
  const pages = b.specs.find((x) => x.key === 'pages')?.value;
  const printing = b.specs.find((x) => x.key === 'printing')?.value;
  const chips = (b.keyFacts || []).map((k) => (k === '{pages}' ? (pages ? `${pages} pages` : null) : k === '{printing}' ? (printing || null) : k)).filter(Boolean);
  const specRows = b.specs.map((s) => [s.label, s.value ? esc(s.value) : '<span class="muted">To be confirmed</span>', s.status]);
  const imgs = b.editionImages || [];
  const compares = imgs.filter((i) => i.meta.kind === 'compare');
  const insidePages = imgs.filter((i) => i.meta.kind === 'page' || i.meta.kind === 'plate');
  const internalFlag = b.editionPreview && !b.editionPreview.approved && imgs.length
    ? '<p class="internal-flag" role="note">Internal preview: images from the restored interior are not yet approved for publication and appear only in the local preview build.</p>' : '';

  const strip = insidePages.length
    ? insidePages.map((p) => `<figure class="strip-item"><a href="/assets/${esc(p.src)}"><img src="/assets/${esc(p.src)}" alt="${esc(p.meta.alt || '')}" loading="lazy" width="1101" height="1573"></a><figcaption>${esc(p.meta.caption || '')}</figcaption></figure>`).join('')
    : b.preview.map((p) => `<figure class="strip-item"><a href="/assets/${esc(p.src)}"><img src="/assets/${esc(p.src)}" alt="${esc(p.alt)}" loading="lazy" width="1100" height="1600"></a><figcaption>${esc(p.caption)} · source scan, 1889</figcaption></figure>`).join('');
  const stripNote = insidePages.length ? 'Pages from the restored edition, shown digitally (not photographs). Tap a page to see it larger.' : b.previewNote;
  const credit = imgs.length && b.editionImagesCredit ? `<p class="muted credit"><small>${esc(b.editionImagesCredit)}</small></p>` : '';

  const proof = compares.length ? `
<section class="section section--tint" id="difference">
  <div class="wrap">
    <div class="section-head"><span class="label">See the difference</span><h2>Cleaned scan, untouched history</h2>
    <p class="muted">What changed, shown rather than claimed. The text, the Hebrew and the pentacles are not retouched.</p></div>
    ${internalFlag}
    <div class="compare-grid">
      ${compares.map((c) => `<figure class="compare"><a href="/assets/${esc(c.src)}"><img src="/assets/${esc(c.src)}" alt="${esc(c.meta.alt || '')}" loading="lazy"></a><figcaption>${esc(c.meta.caption || '')}</figcaption></figure>`).join('')}
    </div>
    ${credit}
    ${b.restoration.verifiedClaims.length ? `<ul class="is-list claims">${b.restoration.verifiedClaims.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>` : ''}
  </div>
</section>` : '';

  const faq = b.faq.map((f) => `<details class="qa"><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('');
  const restorationBody = `<p class="status-line"><strong>${esc(b.restoration.statusLabel)}.</strong> The <a href="/edition-standards/">edition standards</a> apply to every title.</p>
    <ol class="principles">${b.restoration.principles.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>
    ${b.restoration.verifiedClaims.length ? `<p class="label">Documented interventions</p><ul class="is-list">${b.restoration.verifiedClaims.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>` : `<p class="callout">${esc(b.restoration.pendingNote)}</p>`}`;

  return `
<article>
<section class="product-hero">
  <div class="wrap">
    <nav class="breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/books/">Catalogue</a> / <span aria-current="page">${esc(b.title)}</span></nav>
    <div class="product-grid">
      <div class="pg-title">
        <span class="label label--rubric">${esc(b.editionLine)}</span>
        <h1 class="product-title">${esc(b.title)}<span class="sub">${esc(b.subtitle)}</span></h1>
        <p class="byline">${esc(b.creatorRole)}: ${esc(b.creator)}</p>
      </div>
      <div class="pg-visual">${heroVisual(b)}</div>
      <div class="pg-buy">
        <ul class="chips" aria-label="Key facts">${chips.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
        <p class="lede">${esc(b.shortDescription)}</p>
        ${b.limitationStatement ? `<p class="limitation">${esc(b.limitationStatement)}</p>` : ''}
        ${buyBox(b)}
      </div>
    </div>
  </div>
</section>
${(b.galleryPhotos || []).length ? `
<section class="section" id="printed-book">
  <div class="wrap">
    <div class="section-head"><span class="label">The printed book</span><h2>Photographs of the copy</h2><p class="muted">Unretouched photographs of a printed copy: cropping and exposure only.</p></div>
    <div class="photo-grid" tabindex="0" role="region" aria-label="Photographs of the printed copy, scroll sideways on small screens">${b.galleryPhotos.map((p) => photoFigure(p)).join('')}</div>
  </div>
</section>` : ''}
${proof}
<section class="section" id="preview">
  <div class="wrap">
    <div class="section-head"><span class="label">Look inside</span><h2>Preview pages</h2><p class="muted">${esc(stripNote)}</p></div>
    ${compares.length ? '' : internalFlag}
    <div class="strip" tabindex="0" role="region" aria-label="Preview pages, scroll sideways">${strip}</div>
    ${credit}
  </div>
</section>

<section class="section section--tint details-section">
  <div class="wrap narrow">
    <span class="label">Details</span>
    ${fold('specifications', 'Specifications', `${record(specRows)}<p class="muted"><small>Confirmed values are the print specification sent to Lulu. Provisional values may still change.</small></p>`, { openWide: true })}
    ${fold('original', `The original edition: ${o.place}, ${o.year}`, `${record([
      ['Title', esc(o.title)],
      ['Title page', o.statement ? `<em>${esc(o.statement)}</em>` : null],
      ['Translator & editor', esc(o.editor)],
      ['Publisher', `${esc(o.publisher)}, ${esc(o.place)}, ${esc(o.year)}`],
      ['Extent', esc(o.extent)],
      ['Print run', o.printRun ? esc(o.printRun) : null],
      ['Source copy', esc(o.sourceCopy)],
      ['Rights', esc(o.rights)],
    ])}<p class="sources">Sources: ${o.sources.map((s) => `<a href="${esc(s.url)}" rel="noopener">${esc(s.label)}</a> (checked ${esc(s.checked)})`).join('; ')}</p>`)}
    ${b.productSafety ? fold('safety', 'Publisher and product safety', `${record([
      ['Publisher', ctx.imprint ? `${esc(ctx.config.brand.name)}, a publishing name of ${esc(ctx.config.brand.operator)}, ${esc(ctx.imprint.street)}, ${esc(ctx.imprint.city)}, Germany` : `${esc(ctx.config.brand.name)}, a publishing name of ${esc(ctx.config.brand.operator)}, Germany. Full address in the <a href="/legal/imprint/">legal notice</a>.`],
      ['Contact', ctx.config.contact.email ? `<a href="mailto:${esc(ctx.config.contact.email)}">${esc(ctx.config.contact.email)}</a>` : `<span class="placeholder">${esc(ctx.config.contact.emailPlaceholder)}</span>`],
      ['Printed by', esc(b.productSafety.printer)],
      ['EU representative (printer)', esc(b.productSafety.euRepresentative)],
      ['Safety', esc(b.productSafety.notes)],
    ])}<p class="sources">Source: <a href="${esc(b.productSafety.source.url)}" rel="noopener">${esc(b.productSafety.source.label)}</a> (checked ${esc(b.productSafety.source.checked)})</p>`) : ''}
    ${fold('context', 'Historical context', b.context.map((p) => `<p>${esc(p)}</p>`).join(''))}
    ${fold('what', 'What this edition is, and is not', `<ul class="is-list">${b.whatItIs.map((x) => `<li>${esc(x)}</li>`).join('')}</ul><ul class="not-list">${b.whatItIsNot.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`)}
    ${fold('restoration', 'How this book was restored', restorationBody)}
    ${fold('questions', 'Questions', `<div class="faq">${faq}</div>`)}
  </div>
</section>
</article>`;
}

export function productJsonLd(ctx, b) {
  // Book schema without offers until purchase is enabled: no invented price or availability.
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Book',
    name: b.title,
    alternateName: b.subtitle,
    translator: { '@type': 'Person', name: b.creator },
    inLanguage: 'en',
    bookFormat: 'https://schema.org/Hardcover',
    publisher: { '@type': 'Organization', name: ctx.config.brand.name },
    isBasedOn: {
      '@type': 'Book',
      name: b.originalEdition.title,
      datePublished: String(b.originalEdition.year),
      publisher: { '@type': 'Organization', name: b.originalEdition.publisher },
      sameAs: b.originalEdition.sources.map((s) => s.url),
    },
  };
  const shots = (b.photos || []).filter((p) => !p.internal && p.role !== 'og').map((p) => p.src);
  if (b.cover) shots.push(b.cover.front);
  if (shots.length) data.image = shots.map((src) => `${ctx.config.site.baseUrl || ''}/assets/${src}`);
  data.numberOfPages = Number(b.specs.find((x) => x.key === 'pages')?.value) || undefined;
  if (b.purchase.enabled && b.price.status === 'confirmed') {
    const amount = Number(String(b.price.display).replace(/[^0-9.]/g, ''));
    data.offers = { '@type': 'Offer', url: b.purchase.url, price: amount.toFixed(2), priceCurrency: b.pricing.currency, availability: 'https://schema.org/InStock' };
  }
  return data;
}

// ---------------------------------------------------------------- campaign landing page
// One product, one action. Reached from ads/newsletters (/go/<slug>/), always noindex.
export function landing(ctx, b) {
  const pages = b.specs.find((x) => x.key === 'pages')?.value;
  const imgs = b.editionImages || [];
  const compares = imgs.filter((i) => i.meta.kind === 'compare');
  const visual = b.heroPhoto ? photoFigure(b.heroPhoto, { priority: true }) : b.cover ? coverFigure(b, { priority: true }) : heroVisual(b);
  const points = [
    b.claimPlates || 'Historical plates, pentacles and illustrations reproduced from the original 1889 edition.',
    'Cleaned, never redrawn: no letter, Hebrew word or seal is retouched or reconstructed, and no AI imagery is used.',
    `Hardcover, ${b.specs.find((x) => x.key === 'format')?.value || '7 × 10 in'}${pages ? `, ${pages} pages` : ''}, ${(b.specs.find((x) => x.key === 'printing')?.value || 'black and white').toLowerCase()} on cream paper.`,
    'Reproduced from a documented copy of the first edition, named and linked on the book page.',
  ];
  const pick = ['Is this an original 1889 copy?', 'Who prints and ships it?', 'What exactly was restored?'];
  const faq = b.faq.filter((f) => pick.includes(f.q)).map((f) => `<details class="qa"><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('');
  const internalFlag = b.editionPreview && !b.editionPreview.approved
    ? '<p class="internal-flag" role="note">Internal preview: images from the restored interior are not yet approved for publication.</p>' : '';
  return `
<article class="landing" data-landing="${esc(b.id)}">
<section class="product-hero">
  <div class="wrap landing-grid">
    <div class="landing-visual">${visual}</div>
    <div>
      <span class="label label--rubric">${esc(b.editionLine)}</span>
      <h1 class="product-title">${esc(b.title)}<span class="sub">${esc(b.subtitle)}</span></h1>
      <p class="lede">${esc(b.shortDescription)}</p>
      <ul class="is-list landing-points">${points.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
      ${buyBox(b)}
      ${b.limitationStatement ? `<p class="limitation">${esc(b.limitationStatement)}</p>` : ''}
    </div>
  </div>
</section>
${compares.length ? `
<section class="section section--tint">
  <div class="wrap">
    <div class="section-head"><span class="label">See the difference</span><h2>Cleaned scan, untouched history</h2></div>
    ${internalFlag}
    <div class="compare-grid">${compares.map((c) => `<figure class="compare"><img src="/assets/${esc(c.src)}" alt="${esc(c.meta.alt || '')}" loading="lazy"><figcaption>${esc(c.meta.caption || '')}</figcaption></figure>`).join('')}</div>
    ${imgs.length && b.editionImagesCredit ? `<p class="muted credit"><small>${esc(b.editionImagesCredit)}</small></p>` : ''}
  </div>
</section>` : ''}
<section class="section">
  <div class="wrap narrow">
    <span class="label">Is it for you?</span>
    <h2>For readers who want the 1889 book on the shelf</h2>
    <p>If you only need the text, a free scan or an inexpensive paperback will do. This edition is for readers who want Mathers’ first edition as a physical hardcover, with clean pages and plates and a documented source.</p>
    ${b.restoration.verifiedClaims.length ? `<p class="label">Documented interventions</p><ul class="is-list">${b.restoration.verifiedClaims.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>` : ''}
    ${faq}
    <div class="landing-cta">${buyBox(b)}</div>
    <p class="muted"><a href="/books/${esc(b.slug)}/">Full details, specifications and preview pages</a></p>
  </div>
</section>
</article>`;
}
