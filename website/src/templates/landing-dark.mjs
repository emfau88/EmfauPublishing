import { esc } from './layout.mjs';
import { buyBox, buyBar, photoFigure, illustrationsOf, illustrationFigure, illustrationRow, spec, shortFormat, sheet, mainVisual, pagesOf, comparesOf, compareBlock, detailFigure, internalFlag, credit } from './pages.mjs';

// Campaign landing page, dark variant (/go/<slug>/dark/). One product, one action, always noindex.
// It is an additional page: the light campaign page (/go/<slug>/, pages.mjs: landing) is not changed by it.
// Structure follows the earlier one-page sales site; every fact comes from the content file or the hand-off files,
// and price, order link and the purchase lock come from the same buyBox as everywhere else.

const fill = (text, b) => String(text || '')
  .replace('{format}', shortFormat(b) || '')
  .replace('{pages}', spec(b, 'pages') || '');

// The printed book as an object: a real photograph once one is approved; until then a labelled digital illustration,
// or two pages from the print files.
function holdVisual(b) {
  if (b.galleryPhotos?.length) return photoFigure(b.galleryPhotos[0]);
  const ill = illustrationsOf(b);
  const hand = ill.find((i) => i.id === 'hand') || ill[0];
  if (hand) return illustrationFigure(b, hand, { sizes: '(min-width: 56rem) 28rem, 80vw' });
  const pages = pagesOf(b);
  const title = pages.find((i) => i.name === 'title-page.webp') || pages[0];
  const plate = pages.find((i) => i.meta.kind === 'plate' && i.name === b.motif?.plate) || pages.find((i) => i.meta.kind === 'plate');
  if (title && plate && title !== plate) return `<div class="fan">${sheet(title, { caption: false })}${sheet(plate, { caption: false })}</div>`;
  return mainVisual(b, { caption: false });
}

function specGrid(b) {
  const o = b.originalEdition;
  const pages = spec(b, 'pages');
  const rows = [
    [shortFormat(b), 'Hardcover format'],
    [pages ? `${pages} pages` : null, 'Facsimile interior'],
    [spec(b, 'paper'), 'Paper'],
    [spec(b, 'printing'), 'Printing'],
    [(spec(b, 'binding') || '').replace(/^Hardcover,\s*/i, '').replace(/^./, (c) => c.toUpperCase()) || null, 'Binding'],
    [`${o.publisher}, ${o.year}`, `${o.place} source edition`],
  ].filter((r) => r[0]);
  return `<dl class="dk-specs">${rows.map(([v, k]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;
}

export function landingDark(ctx, b) {
  const c = b.campaign;
  const ship = ctx.shipping || [];
  const plates = pagesOf(b).filter((i) => i.meta.kind === 'plate').slice(0, 3);
  const compares = comparesOf(b);
  const o = b.originalEdition;
  const faq = b.faq.map((f) => `<details class="qa"><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('');
  const strip = ['Printed to order', 'Payment and delivery by Lulu', ship[0] ? `${ship[0].country}: ${ship[0].days} days by standard mail` : null].filter(Boolean);

  return `
<article class="landing dk" data-landing="${esc(b.id)}" data-variant="dark">
<section class="dk-hero">
  <div class="wrap dk-hero-grid">
    <div class="dk-v">${mainVisual(b, { priority: true })}</div>
    <div class="dk-t">
      <span class="label label--rubric">${esc(b.editionLine)}</span>
      <h1 class="dk-title">${esc(b.title)}<span class="sub">${esc(c.tagline)}</span></h1>
    </div>
    <div class="dk-b">
      ${buyBox(b, { id: 'buy', ship })}
      ${b.cover && !b.heroPhoto ? `<p class="dk-note">${esc(b.coverNote)}</p>` : ''}
    </div>
    <div class="dk-c">
      <p class="lede">${esc(b.pitch || b.shortDescription)}</p>
    </div>
    <div class="dk-f">
      <ul class="dk-facts">${(c.facts || []).map((x) => `<li>${esc(fill(x, b))}</li>`).join('')}</ul>
    </div>
  </div>
</section>

<div class="dk-mantra"><ul class="wrap">${(c.mantra || []).map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
<div class="dk-strip"><ul class="wrap">${strip.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>

<section class="section">
  <div class="wrap split">
    <div class="dk-hold-visual">${holdVisual(b)}</div>
    <div>
      <span class="label label--rubric">${esc(c.holdLabel)}</span>
      <h2>${c.holdHeadline}</h2>
      <p class="muted">${esc(fill(c.holdText, b))}</p>
      ${specGrid(b)}
    </div>
  </div>
  ${illustrationRow(b, ['desk', 'window', 'detail']) ? `<div class="wrap dk-hold-more">${illustrationRow(b, ['desk', 'window', 'detail'])}</div>` : ''}
</section>

${plates.length ? `<section class="section dk-paper" id="inside">
  <div class="wrap">
    <div class="plate-head">
      <div class="section-head">
        <span class="label label--rubric">${esc(c.insideLabel)}</span>
        <h2>${c.insideHeadline}</h2>
        ${(c.insideText || []).map((t) => `<p class="muted">${esc(t)}</p>`).join('')}
      </div>
      ${detailFigure(b)}
    </div>
    ${internalFlag(b)}
    <div class="strip strip--3" tabindex="0" role="region" aria-label="Plates, scroll sideways">${plates.map((p) => sheet(p)).join('')}</div>
    ${credit(b)}
  </div>
</section>` : ''}

${compares.length ? `<section class="section" id="difference">
  <div class="wrap">
    <div class="section-head"><span class="label label--rubric">See the difference</span><h2>Cleaned scan, <em>untouched history</em></h2>
    <p class="muted">What changed, shown rather than claimed. The text, the Hebrew and the pentacles are not retouched.</p></div>
    ${compareBlock(b)}
    ${b.restoration.verifiedClaims.length ? `<p class="label" style="margin-top:2.5rem">Documented interventions</p><ul class="is-list">${b.restoration.verifiedClaims.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
  </div>
</section>` : ''}

<section class="section section--tint dk-history">
  <div class="wrap split">
    <blockquote class="dk-quote">
      <p>“${esc(o.statement)}”</p>
      <footer>${esc(c.quoteSource)}</footer>
    </blockquote>
    <div>
      <span class="label label--rubric">${esc(c.historyLabel)}</span>
      <h2>${c.historyHeadline}</h2>
      ${(c.historyText || []).map((t) => `<p class="muted">${esc(t)}</p>`).join('')}
      ${b.limitationStatement ? `<p class="limitation">${esc(b.limitationStatement)}</p>` : ''}
      <p class="sources">Source: ${o.sources.map((s) => `<a href="${esc(s.url)}" rel="noopener">${esc(s.label)}</a> (checked ${esc(s.checked)})`).join('; ')}</p>
    </div>
  </div>
</section>

${(c.compareRows || []).length ? `<section class="section" id="compare">
  <div class="wrap dk-compare">
    <div>
      <span class="label label--rubric">${esc(c.compareLabel)}</span>
      <h2>${c.compareHeadline}</h2>
      <p class="muted">${esc(c.compareIntro)}</p>
    </div>
    <div>
      <table class="dk-table">
        <thead><tr><th scope="col">What matters</th><th scope="col">This edition</th><th scope="col">What to check elsewhere</th></tr></thead>
        <tbody>${c.compareRows.map((r) => `<tr><th scope="row">${esc(r.what)}</th><td class="here" data-label="This edition">${esc(fill(r.here, b))}</td><td class="check" data-label="What to check elsewhere">${esc(r.check)}</td></tr>`).join('')}</tbody>
      </table>
      <p class="dk-compare-note">${esc(c.compareNote)}</p>
    </div>
  </div>
</section>` : ''}

<section class="section section--tint" id="questions">
  <div class="wrap narrow">
    <span class="label label--rubric">Questions</span>
    <h2>Before you order</h2>
    <div class="faq">${faq}</div>
  </div>
</section>

<section class="section dk-final">
  <div class="wrap">
    <h2>${c.closingHeadline}</h2>
    <p class="muted">${esc(b.whyAside || 'Made for readers who want the book itself, not a file on a screen.')}</p>
    <div class="dk-final-buy">${buyBox(b, { compact: true })}</div>
    <p class="muted dk-more"><a href="/books/${esc(b.slug)}/">Full details, specifications and preview pages</a></p>
  </div>
</section>
</article>
${buyBar(b)}`;
}
