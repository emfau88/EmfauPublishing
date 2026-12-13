import { esc } from './layout.mjs';

// V2 templates. Order of persuasion on every sales page:
// the object (what it is) -> price and one action -> why this edition -> inside -> proof -> how ordering works -> record.
// Nothing here states a fact that is not in the content file or a hand-off file.

const STATUS_TEXT = {
  in_preparation: 'In preparation · not yet available to order',
  available: 'In print · printed to order',
  link_pending: 'Printed to order · ordering link to follow',
};

const TAG = { provisional: 'Provisional', pending: 'Pending', confirmed: 'Confirmed' };

export const spec = (b, key) => b.specs.find((x) => x.key === key)?.value || null;
export const shortFormat = (b) => (spec(b, 'format') || '').replace(/\s*\(.*\)$/, '') || null;

function statusPill(book) {
  const cls = book.availability === 'available' ? ' status--available' : '';
  return `<span class="status${cls}">${esc(STATUS_TEXT[book.availability] || book.availability)}</span>`;
}

function shipLine(ship) {
  if (!ship?.length) return null;
  return `Standard delivery from ${ship.slice(0, 3).map((s) => `${esc(s.amount)} (${esc(s.country)})`).join(', ')}, as quoted by Lulu on ${esc(ship[0].date)}.`;
}

// ---------------------------------------------------------------- price and the one action
export function buyBox(book, { id = null, ship = null, compact = false } = {}) {
  const p = book.purchase;
  const confirmed = book.price.status === 'confirmed';
  const price = book.price.display
    ? `<div><div class="buy-price">${esc(book.price.display)}</div><div class="buy-price-label">${esc(book.price.label)}${confirmed ? ' · plus shipping and any tax, shown by Lulu before you pay' : ''}</div></div>${book.price.others?.length ? `<div class="buy-price-alt">${book.price.others.slice(0, 2).map(esc).join(' · ')}</div>` : ''}`
    : `<div><div class="buy-price">—</div><div class="buy-price-label">${esc(book.price.label)}</div></div>`;
  const cta = p.enabled
    ? `<a class="btn" href="${esc(p.url)}" rel="noopener" data-track="outbound_lulu" data-product="${esc(book.id)}">Order the hardcover at Lulu <span aria-hidden="true">→</span></a>
       <p class="buy-note">The button opens this edition in the Lulu Bookstore. Lulu prints your copy to order, takes payment and ships it.</p>`
    : `<button class="btn" type="button" aria-disabled="true" disabled data-purchase-state="disabled" data-reasons="${esc(p.reasons.join(' '))}">${esc(book.availability === 'link_pending' ? 'Order link coming soon' : p.label)}</button>
       <p class="buy-note">${book.availability === 'link_pending'
    ? 'The edition is printed and sold to order through the Lulu Bookstore. The direct link appears here once we have checked it. No payment is taken on this site.'
    : 'Orders are not open yet. Nothing can be bought on this site, and no payment is taken here.'}</p>`;
  const assure = compact ? '' : `<ul class="assure">
      <li>Printed and bound for you, one copy at a time</li>
      <li>Payment, delivery and order support by Lulu</li>
      ${shipLine(ship) ? `<li>${shipLine(ship)}</li>` : ''}
    </ul>`;
  return `<aside class="buy"${id ? ` id="${id}"` : ''} aria-label="Price and ordering">
    <div class="buy-top">${price}</div>
    ${cta}
    ${assure}
    <p class="buy-note">${statusPill(book)} · <a href="/ordering/">How ordering works</a></p>
  </aside>`;
}

// Fixed bar with price and action. Shown by site.js while the main buy box is out of view.
export function buyBar(book) {
  const p = book.purchase;
  const action = p.enabled
    ? `<a class="btn" href="${esc(p.url)}" rel="noopener" data-track="outbound_lulu" data-product="${esc(book.id)}" data-placement="bar">Order at Lulu</a>`
    : `<a class="btn btn--ghost" href="#buy">Price &amp; ordering</a>`;
  return `<div class="buybar" data-buybar hidden>
  <div class="wrap">
    <div class="buybar-info"><span class="buybar-title">${esc(book.title)}</span><span class="buybar-price">${book.price.display ? `${esc(book.price.display)} · ` : ''}${esc(spec(book, 'binding') ? 'Hardcover' : 'Edition')}${book.price.status === 'provisional' ? ' · provisional' : ''}</span></div>
    ${action}
  </div>
</div>`;
}

function record(rows) {
  return `<dl class="record">${rows.filter((r) => r[1] != null && r[1] !== '').map(([k, v, tag]) => `<div><dt>${esc(k)}</dt><dd>${v}${tag && tag !== 'confirmed' ? ` <span class="tag tag--${tag}">${TAG[tag]}</span>` : ''}</dd></div>`).join('')}</dl>`;
}

// ---------------------------------------------------------------- the book as an object (digital mock-up of the cover artwork)
export function coverFigure(b, { priority = false, caption = true, alt = true, small = false } = {}) {
  const c = b.cover;
  return `<figure class="book${small ? ' book--sm' : ''}">
      <div class="book-stage"><span class="book-obj">
        <img src="/assets/${esc(c.front)}" srcset="/assets/${esc(c.front540)} 540w, /assets/${esc(c.front)} ${c.width}w" sizes="${small ? '13rem' : '(min-width: 56rem) 24rem, 58vw'}" alt="${alt ? esc(c.alt) : ''}" width="${c.width}" height="${c.height}"${priority ? ' fetchpriority="high"' : ' loading="lazy"'}>
        <span class="book-gloss" aria-hidden="true"></span>
      </span></div>
      ${caption ? `<figcaption>${esc(b.coverNote)}</figcaption>` : ''}
    </figure>`;
}

// ---------------------------------------------------------------- real photographs of the printed copy
const INTERNAL_PHOTO = '<p class="internal-flag" role="note">Internal preview: this photograph is not yet approved for publication.</p>';
export function photoFigure(p, { priority = false, cls = 'photo' } = {}) {
  return `<figure class="${cls}">
      <img src="/assets/${esc(p.src)}" alt="${esc(p.alt)}" width="${p.width}" height="${p.height}"${priority ? ' fetchpriority="high"' : ' loading="lazy"'}>
      <figcaption>${esc(p.caption)}</figcaption>${p.internal ? INTERNAL_PHOTO : ''}
    </figure>`;
}

// ---------------------------------------------------------------- digital illustrations (placeholders until photographs exist)
// Generated pictures of the book as an object. They are never shown as photographs: every one carries a small
// "Digital illustration" mark in its corner (one mark per picture, no second caption), its alt text says so too,
// and they disappear as soon as an approved photograph of a printed copy exists.
export const illustrationsOf = (b) => ((b.photos || []).some((p) => !p.internal) ? [] : (b.illustrations || []));
export function illustrationFigure(b, i, { sizes = '(min-width: 56rem) 40rem, 92vw' } = {}) {
  const ar = i.width / i.height;
  return `<figure class="illus${ar > 1.2 ? ' illus--wide' : ''}" style="--ar:${ar.toFixed(3)}">
      <span class="illus-frame"><img src="/assets/illustration/${esc(i.file)}"${i.small ? ` srcset="/assets/illustration/${esc(i.small)} ${i.smallWidth}w, /assets/illustration/${esc(i.file)} ${i.width}w" sizes="${sizes}"` : ''} alt="${esc(i.alt)}" width="${i.width}" height="${i.height}" loading="lazy"><span class="illus-tag">Digital illustration</span></span>
    </figure>`;
}
// Several illustrations in one row at a common height: each takes width in proportion to its shape.
export function illustrationRow(b, ids) {
  const all = illustrationsOf(b);
  const list = ids ? ids.map((id) => all.find((i) => i.id === id)).filter(Boolean) : all;
  if (!list.length) return '';
  return `<div class="illus-row" role="group" aria-label="Digital illustrations of the edition">${list.map((i) => illustrationFigure(b, i, { sizes: '(min-width: 44rem) 36vw, 92vw' })).join('')}</div>`;
}

// A page of the edition, shown as a sheet of cream paper.
export function sheet(img, { link = false, caption = true, eager = false, sizes = '(min-width: 64rem) 16rem, 70vw' } = {}) {
  const src = img.small ? `src="/assets/${esc(img.small)}" srcset="/assets/${esc(img.small)} 640w, /assets/${esc(img.src)} 1101w" sizes="${sizes}"` : `src="/assets/${esc(img.src)}"`;
  const inner = `<img ${src} alt="${esc(img.meta.alt || '')}" width="1101" height="1573"${eager ? '' : ' loading="lazy"'}>`;
  return `<figure class="sheet">${link ? `<a class="sheet-page" href="/assets/${esc(img.src)}">${inner}</a>` : `<span class="sheet-page">${inner}</span>`}${caption && img.meta.caption ? `<figcaption>${esc(img.meta.caption)}</figcaption>` : ''}</figure>`;
}

function plainVisual(b, { priority = false } = {}) {
  return `<figure class="sheet"><span class="sheet-page"><img src="/assets/${esc(b.heroImage)}" alt="${esc(b.heroImageAlt)}" width="1083" height="1600"${priority ? ' fetchpriority="high"' : ' loading="lazy"'}></span><figcaption>${esc(b.coverNote)}</figcaption></figure>`;
}

export function mainVisual(b, opts = {}) {
  if (b.heroPhoto) return photoFigure(b.heroPhoto, { priority: opts.priority });
  if (b.cover) return coverFigure(b, opts);
  return plainVisual(b, opts);
}

export const pagesOf = (b) => (b.editionImages || []).filter((i) => i.meta.kind === 'page' || i.meta.kind === 'plate');
export const comparesOf = (b) => (b.editionImages || []).filter((i) => i.meta.kind === 'compare');
export const internalFlag = (b) => (b.editionPreview && !b.editionPreview.approved && (b.editionImages || []).length
  ? '<p class="internal-flag" role="note">Internal preview: images from the restored interior are not yet approved for publication and appear only in the local preview build.</p>' : '');
export const credit = (b) => ((b.editionImages || []).length && b.editionImagesCredit ? `<p class="credit">${esc(b.editionImagesCredit)}</p>` : '');

// The plate that carries the cover motif, shown large, and a close detail of one of its figures.
function featuredPlate(b) {
  const plates = pagesOf(b).filter((i) => i.meta.kind === 'plate');
  return plates.find((i) => i.name === b.motif?.plate) || plates[0] || null;
}
export function detailFigure(b) {
  const m = b.motif;
  if (!m?.small || !(b.editionExtras || []).includes(m.small)) return '';
  return `<figure class="detail"><span class="sheet-page"><img src="/assets/edition/${esc(m.small)}" alt="${esc(m.alt || '')}" width="480" height="480" loading="lazy"></span>${m.caption ? `<figcaption>${esc(m.caption)}</figcaption>` : ''}</figure>`;
}

// Before / after: the library scan next to the same page in this edition.
export function compareBlock(b, { limit = 2 } = {}) {
  const list = comparesOf(b).slice(0, limit);
  if (!list.length) return '';
  return `<div class="ba">${list.map((c) => {
    const m = c.meta;
    const pair = m.parts
      ? `<div class="ba-pair">
          <figure class="sheet ba-scan"><span class="ba-tag">Library scan</span><span class="sheet-page"><img src="/assets/edition/${esc(m.parts.scan)}" alt="${esc(m.parts.scanAlt || '')}" width="${m.parts.w}" height="${m.parts.h}" loading="lazy"></span></figure>
          <figure class="sheet"><span class="ba-tag ba-tag--after">This edition</span><span class="sheet-page"><img src="/assets/edition/${esc(m.parts.edition)}" alt="${esc(m.parts.editionAlt || '')}" width="${m.parts.w}" height="${m.parts.h}" loading="lazy"></span></figure>
        </div>`
      : `<figure class="sheet"><span class="sheet-page"><img src="/assets/${esc(c.src)}" alt="${esc(m.alt || '')}" loading="lazy"></span></figure>`;
    return `<div>${pair}<p class="ba-cap">${esc(m.caption || '')}</p></div>`;
  }).join('')}</div>`;
}

// Who does what, and the three steps of an order.
function orderingBlock(ctx, b) {
  const ship = ctx.shipping || [];
  const brand = ctx.config.brand;
  const days = ship.length ? ` Typical standard delivery: ${ship.slice(0, 3).map((s) => `${esc(s.country)} ${esc(s.days)} days`).join(', ')} (Lulu’s quote of ${esc(ship[0].date)}).` : '';
  return `<ol class="steps">
      <li><h3>Look through the edition</h3><p>Take your time with the pages and plates here. Nothing is sold on this website.</p></li>
      <li><h3>Order at Lulu</h3><p>The order button opens this edition in the Lulu Bookstore. You see the price, shipping and any tax before you pay.</p></li>
      <li><h3>Printed for you, sent to you</h3><p>Lulu prints and binds your copy and ships it to your door.${days}</p></li>
    </ol>
    <dl class="who">
      <div><dt>Publisher</dt><dd>${esc(brand.name)}, a publishing name of ${esc(brand.operator)}, ${esc(brand.country)}</dd></div>
      <div><dt>Printing</dt><dd>${esc(spec(b, 'production') || 'Printed and bound on demand by Lulu')}</dd></div>
      <div><dt>Payment</dt><dd>Lulu checkout. We never see your payment details.</dd></div>
      <div><dt>Delivery</dt><dd>Shipped by Lulu, with order support through your Lulu order</dd></div>
    </dl>`;
}

function factline(b, { price = true } = {}) {
  const pages = spec(b, 'pages');
  const items = [spec(b, 'binding') ? 'Hardcover' : null, shortFormat(b), pages ? `${pages} pages` : null, spec(b, 'paper') && /cream/i.test(spec(b, 'paper')) ? 'Cream paper' : null, price && b.price.status === 'confirmed' ? b.price.display : null].filter(Boolean);
  return `<ul class="factline">${items.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
}

// ---------------------------------------------------------------- home
export function home(ctx, books) {
  const first = books[0];
  const brand = ctx.config.brand;
  const [t1, ...rest] = String(brand.tagline || brand.name).split(/(?<=\.)\s+/);
  const t2 = rest.join(' ');
  const pages = pagesOf(first);
  const title = pages.find((i) => i.name === 'title-page.webp') || pages[0];
  const plate = pages.find((i) => i.meta.kind === 'plate' && /15/.test(i.name)) || pages.find((i) => i.meta.kind === 'plate');
  const compares = comparesOf(first);
  const href = `/books/${esc(first.slug)}/`;
  const glance = first.campaign ? `/go/${esc(first.slug)}/dark/` : null;
  const illus = illustrationsOf(first);
  const priceLine = first.price.display ? `<p class="feature-price num">${esc(first.price.display)} <small>${first.price.status === 'confirmed' ? 'plus shipping · printed to order' : esc(first.price.label)}</small></p>` : '';
  // The home page leads with the book: what it is, what it costs, one action. The press introduces itself right below.
  return `
<section class="hero hero--book">
  ${first.motif && first.editionPreview ? `<img class="hero-art" src="/assets/edition/${esc(first.motif.small)}" alt="" width="480" height="480">` : ''}
  <div class="wrap hero-grid">
    <div class="hero-copy">
      <span class="label label--rubric">${esc(first.editionLine)}</span>
      <h1>${esc(first.title)}</h1>
      <p class="lede">${esc(first.campaign?.tagline || first.shortDescription)}</p>
      ${factline(first, { price: false })}
      ${priceLine}
      <div class="actions"><a class="btn" href="${href}">View the edition</a>${glance ? ` <a class="textlink" href="${glance}">The edition at a glance</a>` : ''}</div>
    </div>
    <div class="hero-visual"><a href="${href}" style="text-decoration:none">${mainVisual(first, { priority: true })}</a></div>
  </div>
</section>

<section class="press-band">
  <div class="wrap">
    <p class="press-line">${esc(t1)}${t2 ? ` <em>${esc(t2)}</em>` : ''}</p>
    <div>
      <p>${esc(brand.name)} restores landmark historical books page by page from documented originals and prints them as hardcovers made to be read, shelved and kept.</p>
      <p><a class="textlink" href="/edition-standards/">How we restore a book</a></p>
    </div>
  </div>
</section>

${illus.length ? `<section class="section" id="in-the-hand">
  <div class="wrap">
    <div class="section-head"><span class="label">The book as an object</span><h2>Made for the shelf and the desk, <em>not the browser tab.</em></h2>
    <p class="muted">${esc(shortFormat(first) || 'A')} hardcover with a matte black case wrap and cream, uncoated paper. Each copy is printed and bound for the reader who ordered it.</p></div>
    ${illustrationRow(first, ['desk', 'hand', 'window'])}
  </div>
</section>` : ''}

<section class="section${illus.length ? ' section--tint' : ''}" id="first-edition">
  <div class="wrap feature">
    ${title && plate ? `<div class="fan">${sheet(title, { caption: false })}${sheet(plate, { caption: false })}</div>` : `<div>${mainVisual(first, { caption: false })}</div>`}
    <div>
      <span class="label">Inside the edition · ${esc(first.originalEdition.place)}, ${esc(first.originalEdition.year)}</span>
      <h2>The ${esc(first.originalEdition.year)} pages, <em>as they were printed.</em></h2>
      <p class="lede">${esc(first.pitch || first.shortDescription)}</p>
      ${first.claimPlates ? `<p class="muted">${esc(first.claimPlates)}</p>` : ''}
      <div class="actions"><a class="btn btn--ghost" href="${href}#preview">See the pages and plates</a></div>
      ${title && plate ? `<p class="credit" style="margin-top:1.5rem">Title page and ${esc(plate.meta.caption || 'a plate')}, from the print files of this edition.</p>${internalFlag(first)}` : ''}
    </div>
  </div>
</section>

<section class="section section--tint">
  <div class="wrap">
    <div class="section-head"><span class="label">Why our editions</span><h2>The book itself, <em>not a retyping.</em></h2></div>
    <div class="reasons">
      <div class="reason"><h3>The original pages</h3><p>Each edition is a facsimile: the pages as they left the press, with their typography, figures and plates. Nothing is re-typed, modernised or redrawn.</p></div>
      <div class="reason"><h3>A source you can check</h3><p>Every book names the copy it reproduces and the library that holds it, and lists every change we made.</p></div>
      <div class="reason"><h3>Made to be kept</h3><p>Hardcovers on cream paper, printed one copy at a time for the reader who ordered it.</p></div>
    </div>
  </div>
</section>

${compares.length ? `<section class="section">
  <div class="wrap split">
    <div>
      <span class="label">Restoration</span>
      <h2>We clean the scan, <em>not the history.</em></h2>
      <p class="muted">Library scans carry a century of stains, stamps and shadows. We remove what digitisation and storage added. The words, the figures and the plates stay exactly as printed.</p>
      <p><a class="textlink" href="/edition-standards/">Our edition standards</a></p>
      ${internalFlag(first)}
    </div>
    ${compareBlock(first, { limit: 1 }).replace('class="ba"', 'class="ba" style="grid-template-columns:1fr"')}
  </div>
</section>` : ''}

<section class="section section--tint">
  <div class="wrap">
    <div class="section-head"><span class="label">Ordering</span><h2>Printed for you, delivered by Lulu</h2><p class="muted">We make the editions. Lulu, a print-on-demand company, prints each copy, takes payment and ships it.</p></div>
    ${orderingBlock(ctx, first)}
  </div>
</section>

<section class="section">
  <div class="wrap promise">
    <div>
      <span class="label">The list</span>
      <h2>What we publish</h2>
      <p class="muted">Historical books in philosophy, religion, the history of science and magic, and the Western esoteric tradition, along with other works that deserve a second life. We choose titles for their historical significance, not to promote any belief or practice.</p>
      <p class="muted">${esc(catalogueSummary(books))} New editions are announced only when they are ready to order.</p>
      <p><a class="textlink" href="/books/">The catalogue</a></p>
    </div>
    <div>
      <span class="label">Our word</span>
      <h2>What we will not do</h2>
      <ul class="not-list">
        <li>Invent reviews, sales figures, scarcity or discounts.</li>
        <li>Call a print-on-demand book a limited edition.</li>
        <li>Show generated images as photographs of a book.</li>
        <li>Re-type, modernise or redraw a historical page.</li>
      </ul>
    </div>
  </div>
</section>

<section class="section section--tint home-close">
  <div class="wrap closing">
    ${first.cover && !first.heroPhoto ? coverFigure(first, { caption: false, alt: false, small: true }) : '<span></span>'}
    <div>
      <span class="label">${esc(first.editionLine)}</span>
      <h2>${esc(first.title)}</h2>
      ${factline(first, { price: false })}
      ${priceLine}
      <div class="actions"><a class="btn" href="${href}">View the edition</a> <a class="textlink" href="/ordering/">How ordering works</a></div>
    </div>
  </div>
</section>`;
}

function catalogueGrid(books) {
  const cards = books.map((b) => `
    <a class="card" href="/books/${esc(b.slug)}/">
      <div class="card-visual">${b.heroPhoto && !b.heroPhoto.internal ? `<figure class="photo"><img src="/assets/${esc(b.heroPhoto.src)}" alt="" width="${b.heroPhoto.width}" height="${b.heroPhoto.height}" loading="lazy"></figure>` : b.cover ? coverFigure(b, { caption: false, alt: false, small: true }) : `<figure class="sheet" style="width:60%"><span class="sheet-page"><img src="/assets/${esc(b.heroImage)}" alt="" width="1083" height="1600" loading="lazy"></span></figure>`}</div>
      <div>
        <span class="card-meta">${esc(b.originalEdition.year)} · ${esc(b.creator)}</span>
        <h3>${esc(b.title)}</h3>
        <p class="muted" style="margin:.4rem 0 .5rem">${esc(b.editionLine)}</p>
        ${b.price.display && b.price.status === 'confirmed' ? `<p class="card-price num">${esc(b.price.display)} · Hardcover</p>` : ''}
        ${statusPill(b)}
      </div>
    </a>`).join('');
  return `<div class="catalogue">${cards}
    <div class="empty-slot"><p class="label">Further titles</p><p>New editions appear here when they are ready to order.</p></div>
  </div>`;
}

// One sentence that is true whatever the state of the list (never "in preparation" once a title is on sale).
export function catalogueSummary(books) {
  const onSale = books.filter((b) => b.availability === 'available' || b.availability === 'link_pending').length;
  const n = books.length;
  const count = n === 1 ? 'One title' : `${n} titles`;
  if (onSale === n) return `${count}, printed to order.`;
  if (onSale === 0) return `${count} in preparation.`;
  return `${count}: ${onSale} printed to order, ${n - onSale} in preparation.`;
}

export function catalogue(ctx, books) {
  return `
<section class="section">
  <div class="wrap">
    <div class="section-head"><span class="label">Catalogue</span><h1>The list</h1>
    <p class="lede">${esc(catalogueSummary(books))} Every edition is reproduced from a documented historical source.</p></div>
    ${catalogueGrid(books)}
  </div>
</section>`;
}

// ---------------------------------------------------------------- product
function fold(id, title, inner, { openWide = false } = {}) {
  return `<details class="fold" id="${id}"${openWide ? ' data-open-wide' : ''}><summary><span class="fold-title">${esc(title)}</span></summary><div class="fold-body">${inner}</div></details>`;
}

// Gallery: the cover (or hero photograph) on the stage; thumbnails put a page of the edition there instead.
// Without JS every thumbnail is a plain link to its image.
function gallery(b) {
  const first = b.heroPhoto
    ? { html: photoFigure(b.heroPhoto, { priority: true, cls: 'photo gallery-fig' }), thumb: b.heroPhoto.src, label: 'Photograph of the printed copy', cover: false }
    : b.cover ? { html: coverFigure(b, { priority: true }), thumb: b.cover.front540, label: 'Front cover', cover: true }
      : { html: plainVisual(b, { priority: true }), thumb: b.heroImage, label: 'Title page', cover: false };
  const pages = pagesOf(b);
  const thumbs = pages.length ? `<ul class="thumbs" aria-label="Views of the book">
      <li><a href="/assets/${esc(first.thumb)}" class="${first.cover ? 'is-cover' : ''}" data-gallery-thumb="0" aria-current="true" aria-label="Show: ${esc(first.label)}"><img src="/assets/${esc(first.thumb)}" alt="" width="82" height="117" loading="lazy"></a></li>
      ${pages.map((p, i) => `<li><a href="/assets/${esc(p.src)}" data-gallery-thumb="${i + 1}" data-alt="${esc(p.meta.alt || '')}" data-caption="${esc(`${p.meta.caption || 'Page'}. From the print files of this edition.`)}" aria-label="Show: ${esc(p.meta.caption || 'Page')}"><img src="/assets/${esc(b.editionThumbs?.[p.name] ? `edition/${b.editionThumbs[p.name]}` : p.src)}" alt="" width="84" height="120" loading="lazy"></a></li>`).join('')}
    </ul>` : '';
  return `<div class="gallery" data-gallery><div class="gallery-stage">
      <div class="gallery-item" data-gallery-item="0">${first.html}</div>
      <div class="gallery-item" data-gallery-item="page" hidden><figure class="sheet"><a class="sheet-page" href=""><img alt="" width="1101" height="1573"></a><figcaption></figcaption></figure></div>
    </div>${thumbs}</div>`;
}

// Planned positions for photographs of the printed copy. Preview build only: the public site never shows an empty frame.
function photoSlots(ctx, b) {
  if (ctx.mode !== 'preview' || !(b.photoSlotsOpen || []).length) return '';
  return `<p class="internal-flag" role="note">Internal preview: planned positions for photographs of the printed copy. This section stays hidden on the public site until approved photographs exist.</p>
    <div class="photo-grid" tabindex="0" role="region" aria-label="Planned photo positions, scroll sideways on small screens">${b.photoSlotsOpen.map((s) => `<div class="slot"><strong>Photo slot · ${esc(s.id)}</strong><span>${esc(s.shot)}</span></div>`).join('')}</div>`;
}

export function product(ctx, b) {
  const o = b.originalEdition;
  const pages = spec(b, 'pages');
  const specRows = b.specs.map((s) => [s.label, s.value ? esc(s.value) : '<span class="muted">To be confirmed</span>', s.status]);
  const inside = pagesOf(b);
  const compares = comparesOf(b);
  const ship = ctx.shipping || [];
  const photos = b.galleryPhotos || [];
  const slots = photoSlots(ctx, b);
  const illus = photos.length ? [] : illustrationsOf(b);
  const hasObj = photos.length || slots || illus.length;

  const feature = featuredPlate(b);
  const rest = inside.filter((p) => p !== feature);
  const strip = inside.length
    ? rest.map((p) => sheet(p, { link: true })).join('')
    : b.preview.map((p) => `<figure class="sheet"><a class="sheet-page" href="/assets/${esc(p.src)}"><img src="/assets/${esc(p.src)}" alt="${esc(p.alt)}" loading="lazy" width="1100" height="1600"></a><figcaption>${esc(p.caption)} · source scan, ${esc(o.year)}</figcaption></figure>`).join('');
  const stripNote = inside.length ? 'Pages as they appear in this edition, taken from its print files. Select one to see it larger.' : b.previewNote;

  const faq = b.faq.map((f) => `<details class="qa"><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('');
  const restorationBody = `<p class="status-line"><strong>${esc(b.restoration.statusLabel)}.</strong> The <a href="/edition-standards/">edition standards</a> apply to every title.</p>
    <ol class="principles">${b.restoration.principles.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>
    ${b.restoration.verifiedClaims.length ? `<p class="label">Documented interventions</p><ul class="is-list">${b.restoration.verifiedClaims.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>` : `<p class="callout">${esc(b.restoration.pendingNote)}</p>`}`;

  const reasons = (b.reasons || []).map((r) => `<li><strong>${esc(r.title)}</strong><span>${esc(r.text.replace('{claimPlates}', b.claimPlates || '').replace('{pages}', pages || '').replace('{format}', shortFormat(b) || '').replace('{printing}', (spec(b, 'printing') || '').toLowerCase()))}</span></li>`).join('');

  return `
<article>
<section class="p-hero">
  <div class="wrap">
    <nav class="breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/books/">Catalogue</a> / <span aria-current="page">${esc(b.title)}</span></nav>
    <div class="p-grid">
      <div class="p-title">
        <span class="label label--rubric">${esc(b.editionLine)}</span>
        <h1 class="product-title">${esc(b.title)}<span class="sub">${esc(b.subtitle)}</span></h1>
        <p class="byline">${esc(b.creatorRole)}: ${esc(b.creator)}</p>
      </div>
      <div class="p-gallery">${gallery(b)}</div>
      <div class="p-buy">
        <p class="pitch">${esc(b.pitch || b.shortDescription)}</p>
        ${buyBox(b, { id: 'buy', ship })}
        <ul class="specline" aria-label="Key facts">
          ${[['Format', spec(b, 'binding') ? `Hardcover, ${shortFormat(b) || ''}` : shortFormat(b)], ['Extent', pages ? `${pages} pages` : null], ['Paper', spec(b, 'paper')], ['Printing', spec(b, 'printing')]].filter((r) => r[1]).map(([k, v]) => `<li><span>${esc(k)}</span>${esc(v)}</li>`).join('')}
        </ul>
        ${b.limitationStatement ? `<p class="limitation">${esc(b.limitationStatement)}</p>` : ''}
      </div>
    </div>
  </div>
</section>

<section class="section section--baize" id="preview">
  <div class="wrap">
    ${feature ? `<div class="plate-feature">
      <div class="pf-head">
        <span class="label">Look inside</span>
        <h2>The plates, <em>as they were printed.</em></h2>
        <p class="muted">${esc(b.claimPlates || '')} Scan damage is cleaned; no line, letter or seal is redrawn.</p>
      </div>
      <div class="pf-plate">${sheet(feature, { link: true, sizes: '(min-width: 56rem) 34rem, 88vw' })}</div>
      <div class="pf-detail">${detailFigure(b)}</div>
    </div>
    ${compares.length ? '' : internalFlag(b)}
    ${rest.length ? `<div class="section-head section-head--sub"><h3>More pages of the edition</h3><p class="muted">${esc(stripNote)}</p></div>
    <div class="strip strip--${rest.length}" tabindex="0" role="region" aria-label="Preview pages, scroll sideways">${strip}</div>` : ''}` : `<div class="section-head"><span class="label">Look inside</span><h2>Preview pages</h2><p class="muted">${esc(stripNote)}</p></div>
    ${compares.length ? '' : internalFlag(b)}
    <div class="strip" tabindex="0" role="region" aria-label="Preview pages, scroll sideways">${strip}</div>`}
    ${credit(b)}
  </div>
</section>

${compares.length ? `<section class="section" id="difference">
  <div class="wrap">
    <div class="section-head"><span class="label">See the difference</span><h2>Cleaned scan, <em>untouched history</em></h2>
    <p class="muted">What changed, shown rather than claimed. The text, the Hebrew and the pentacles are not retouched.</p></div>
    ${internalFlag(b)}
    ${compareBlock(b)}
  </div>
</section>` : ''}

${photos.length || slots ? `<section class="section section--tint" id="printed-book">
  <div class="wrap">
    <div class="section-head"><span class="label">The printed book</span><h2>Photographs of the copy</h2><p class="muted">Unretouched photographs of a printed copy: cropping and exposure only.</p></div>
    ${photos.length ? `<div class="photo-grid" tabindex="0" role="region" aria-label="Photographs of the printed copy, scroll sideways on small screens">${photos.map((p) => photoFigure(p)).join('')}</div>` : slots}
  </div>
</section>` : ''}

${illus.length ? `<section class="section section--tint" id="object">
  <div class="wrap">
    <div class="section-head"><span class="label">The book as an object</span><h2>On the desk, <em>up close.</em></h2></div>
    ${illustrationRow(b, ['desk', 'detail', 'hand', 'window'])}
  </div>
</section>` : ''}

${reasons ? `<section class="section${hasObj ? '' : ' section--tint'}" id="why">
  <div class="wrap why">
    <div>
      <span class="label">Why this edition</span>
      <h2>${b.whyHeadline || 'The book itself, <em>not a retyping.</em>'}</h2>
      ${(b.whyText || []).map((t) => `<p class="muted">${esc(t)}</p>`).join('')}
      ${b.whyAside ? `<p class="aside-note">${esc(b.whyAside)}</p>` : ''}
    </div>
    <ul class="checks">${reasons}</ul>
  </div>
</section>` : ''}

<section class="section${hasObj ? ' section--tint' : ''}" id="ordering">
  <div class="wrap">
    <div class="section-head"><span class="label">How to order</span><h2>Printed for you, delivered by Lulu</h2></div>
    ${orderingBlock(ctx, b)}
  </div>
</section>

<section class="section details-section${hasObj ? '' : ' section--tint'}">
  <div class="wrap narrow">
    <span class="label">The record</span>
    ${fold('specifications', 'Specifications', `${record(specRows)}${b.specs.some((s) => s.status !== 'confirmed') ? '<p class="muted"><small>Values marked provisional or pending may still change.</small></p>' : ''}`, { openWide: true })}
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
    ${fold('context', 'Historical context', b.context.map((p) => `<p>${esc(p)}</p>`).join(''))}
    ${fold('what', 'What this edition is, and is not', `<ul class="is-list">${b.whatItIs.map((x) => `<li>${esc(x)}</li>`).join('')}</ul><ul class="not-list">${b.whatItIsNot.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`)}
    ${fold('restoration', 'How this book was restored', restorationBody)}
    ${b.productSafety ? fold('safety', 'Publisher and product safety', `${record([
      ['Publisher', ctx.imprint ? `${esc(ctx.config.brand.name)}, a publishing name of ${esc(ctx.config.brand.operator)}, ${esc(ctx.imprint.street)}, ${esc(ctx.imprint.city)}, Germany` : `${esc(ctx.config.brand.name)}, a publishing name of ${esc(ctx.config.brand.operator)}, Germany. Full address in the <a href="/legal/imprint/">legal notice</a>.`],
      ['Contact', ctx.config.contact.email ? `<a href="mailto:${esc(ctx.config.contact.email)}">${esc(ctx.config.contact.email)}</a>` : `<span class="placeholder">${esc(ctx.config.contact.emailPlaceholder)}</span>`],
      ['Printed by', esc(b.productSafety.printer)],
      ['EU representative (printer)', esc(b.productSafety.euRepresentative)],
      ['Safety', esc(b.productSafety.notes)],
    ])}<p class="sources">Source: <a href="${esc(b.productSafety.source.url)}" rel="noopener">${esc(b.productSafety.source.label)}</a> (checked ${esc(b.productSafety.source.checked)})</p>`) : ''}
    ${fold('questions', 'Questions', `<div class="faq">${faq}</div>`)}
  </div>
</section>

<section class="section${hasObj ? ' section--tint' : ''}">
  <div class="wrap closing">
    ${b.cover && !b.heroPhoto ? coverFigure(b, { caption: false, alt: false, small: true }) : '<span></span>'}
    <div>
      <h2>${esc(b.title)}</h2>
      <p class="lede" style="margin-bottom:1.5rem">${esc(b.editionLine)}.</p>
      ${buyBox(b, { compact: true })}
    </div>
  </div>
</section>
</article>
${buyBar(b)}`;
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
  const pages = spec(b, 'pages');
  const inside = pagesOf(b).filter((i) => i.meta.kind === 'plate').slice(0, 3);
  const compares = comparesOf(b);
  const ship = ctx.shipping || [];
  const points = [
    b.claimPlates || 'Historical plates, pentacles and illustrations reproduced from the original 1889 edition.',
    'Cleaned, never redrawn: no letter, Hebrew word or seal is retouched or reconstructed, and no AI imagery is used.',
    `Hardcover, ${spec(b, 'format') || '7 × 10 in'}${pages ? `, ${pages} pages` : ''}, ${(spec(b, 'printing') || 'black and white').toLowerCase()} on cream paper.`,
    'Reproduced from a documented copy of the first edition, named and linked on the book page.',
  ];
  const pick = ['Is this an original 1889 copy?', 'Who prints and ships it?', 'What exactly was restored?'];
  const faq = b.faq.filter((f) => pick.includes(f.q)).map((f) => `<details class="qa"><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('');
  return `
<article class="landing" data-landing="${esc(b.id)}">
<section class="p-hero">
  <div class="wrap l-grid">
    <div class="l-visual">${mainVisual(b, { priority: true })}</div>
    <div class="l-title">
      <span class="label label--rubric">${esc(b.editionLine)}</span>
      <h1 class="product-title">${esc(b.title)}<span class="sub">${esc(b.subtitle)}</span></h1>
    </div>
    <div class="l-buy">
      <p class="pitch">${esc(b.pitch || b.shortDescription)}</p>
      ${buyBox(b, { id: 'buy', ship })}
      ${b.limitationStatement ? `<p class="limitation">${esc(b.limitationStatement)}</p>` : ''}
      ${b.cover && !b.heroPhoto ? `<p class="l-note">${esc(b.coverNote)}</p>` : ''}
    </div>
  </div>
</section>

${inside.length ? `<section class="section section--baize">
  <div class="wrap">
    <div class="plate-head">
      <div class="section-head"><span class="label">Look inside</span><h2>The plates, <em>as they were printed.</em></h2><p class="muted">${esc(b.claimPlates || 'Plates as they appear in this edition.')} Scan damage is cleaned; no line, letter or seal is redrawn.</p></div>
      ${detailFigure(b)}
    </div>
    ${internalFlag(b)}
    <div class="strip strip--3" tabindex="0" role="region" aria-label="Plates, scroll sideways">${inside.map((p) => sheet(p)).join('')}</div>
    ${credit(b)}
  </div>
</section>` : ''}

${compares.length ? `<section class="section">
  <div class="wrap">
    <div class="section-head"><span class="label">See the difference</span><h2>Cleaned scan, <em>untouched history</em></h2></div>
    ${compareBlock(b)}
    ${b.restoration.verifiedClaims.length ? `<p class="label" style="margin-top:2.5rem">Documented interventions</p><ul class="is-list">${b.restoration.verifiedClaims.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>` : ''}
  </div>
</section>` : ''}

<section class="section section--tint">
  <div class="wrap why">
    <div>
      <span class="label">What you get</span>
      <h2>${b.whyHeadline || 'The book itself, <em>not a retyping.</em>'}</h2>
    </div>
    <ul class="is-list landing-points">${points.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="section-head"><span class="label">How to order</span><h2>Printed for you, delivered by Lulu</h2></div>
    ${orderingBlock(ctx, b)}
  </div>
</section>

<section class="section section--tint">
  <div class="wrap narrow">
    <span class="label">Is it for you?</span>
    <h2>A book to study, to use and to keep</h2>
    <p>${esc(b.whyAside || 'Made for readers who want the book itself, not a file on a screen.')}</p>
    ${faq}
    <div class="landing-cta" style="margin:2.5rem 0 1rem;max-width:30rem">${buyBox(b, { compact: true })}</div>
    <p class="muted"><a href="/books/${esc(b.slug)}/">Full details, specifications and preview pages</a></p>
  </div>
</section>
</article>
${buyBar(b)}`;
}
