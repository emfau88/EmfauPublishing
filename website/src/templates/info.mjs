import { esc } from './layout.mjs';

const draftBox = (what) => `<div class="draft" role="note"><strong>Draft · not legally reviewed</strong>${what} Placeholders in <span class="placeholder">[brackets]</span> must be completed by the operator, and the text must be checked by a qualified person before this page is published.</div>`;

function contactLine(config) {
  return config.contact.email
    ? `<a href="mailto:${esc(config.contact.email)}">${esc(config.contact.email)}</a>`
    : `<span class="placeholder">${esc(config.contact.emailPlaceholder)}</span>`;
}

function page(label, title, inner, lede) {
  return `<section class="section"><div class="wrap"><div class="prose">
  <span class="label">${esc(label)}</span><h1>${esc(title)}</h1>${lede ? `<p class="lede">${esc(lede)}</p>` : ''}
  ${inner}
  </div></div></section>`;
}

export function about(ctx) {
  const b = ctx.config.brand;
  return page('About', 'About the press', `
  <p>${esc(b.name)} is a small, independent press run by ${esc(b.operator)}, a sole proprietorship registered in ${esc(b.country)} with publishing as part of its business.</p>
  <p>We start from a simple observation. Many important historical books are now freely available as scans, yet reading a 400-page grimoire, treatise or travel account on a screen is a poor substitute for the book. Cheap reprints solve the price but often lose the evidence: the source is unnamed, the plates are muddy, the text has been re-typed with new errors.</p>
  <p>We do the opposite. We pick one identified copy, reproduce it faithfully, document what we changed, and print it as a book that is pleasant to read and worth keeping.</p>
  <h2>What we publish</h2>
  <p>Historical texts in philosophy, religion, the history of science and magic, and the Western esoteric tradition, as well as other books that deserve a second life. We choose titles for their historical significance, not to promote any belief or practice.</p>
  <h2>How the books are made</h2>
  <p>Our editions are printed on demand by Lulu, a print-on-demand company. There is no warehouse and no remainder pile: each copy is printed for the person who ordered it. This keeps the press independent and the books in print.</p>
  <h2>What we will not do</h2>
  <ul>
    <li>Invent reviews, sales figures, scarcity or discounts.</li>
    <li>Call a print-on-demand book a limited edition.</li>
    <li>Use generated images to show products that do not exist yet.</li>
  </ul>`, b.description);
}

export function standards(ctx) {
  return page('Edition standards', 'How we reproduce a book', `
  <p>These standards apply to every title. Each book page states how far its own restoration has progressed.</p>
  <h2>1. One identified source</h2>
  <p>Each edition reproduces a specific physical copy, named with its holding institution and catalogue link. Where we combine copies to replace a damaged page, we say which page and why.</p>
  <h2>2. Facsimile, not re-setting</h2>
  <p>We reproduce the pages as images of the original printing. We do not re-type the text, modernise spelling or punctuation, or redraw figures and plates.</p>
  <h2>3. What we may change</h2>
  <ul>
    <li>Damage introduced by digitisation: dust, shadows at the gutter, uneven exposure, skew, colour casts.</li>
    <li>Library and digitisation marks added after publication, such as shelf stamps or colour targets. Where such a mark is historically interesting (for example a former owner’s signature), we keep it and say so.</li>
    <li>Page size and margins, so that the book prints safely. Any scaling is stated.</li>
  </ul>
  <h2>4. What we never change</h2>
  <ul>
    <li>The words, letterforms and numbers of the original printing.</li>
    <li>The shapes in figures, diagrams and plates.</li>
    <li>Blank pages that belong to the original book.</li>
  </ul>
  <p>We do not use generative AI or “enhancement” tools that create detail not present in the source.</p>
  <h2>5. A public record</h2>
  <p>Every intervention is logged page by page. The documented interventions are listed on each book page.</p>
  <h2>6. Our print quality process</h2>
  <p>Before release, the print files are checked page by page for page order, margins, resolution and embedded fonts. Printed copies are then checked for legibility, margins, binding and page order. If a fault is found, we correct the print files and note the change on the book page.</p>`, 'Clean the scan, not the history.');
}

export function ordering(ctx, books, shipping) {
  const live = (books || []).filter((b) => b.availability === 'available');
  const pending = (books || []).filter((b) => b.availability === 'link_pending');
  const state = live.length
    ? `<p class="callout">${live.map((b) => `<a href="/books/${esc(b.slug)}/">${esc(b.title)}</a>`).join(', ')} can be ordered now. The order button is on the book page.</p>`
    : pending.length
      ? `<p class="callout">${pending.map((b) => `<a href="/books/${esc(b.slug)}/">${esc(b.title)}</a>`).join(', ')} is printed and sold to order through the Lulu Bookstore. The direct link appears on the book page once we have checked it.</p>`
      : '<p class="callout">No title can be ordered yet. This page explains how ordering will work once an edition has been approved for sale.</p>';
  const ship = shipping?.length
    ? `<div class="table-wrap"><table><thead><tr><th>Destination</th><th>Standard mail, from</th><th>Typical time</th></tr></thead><tbody>${shipping.map((s) => `<tr><td>${esc(s.country)}</td><td>${esc(s.amount)}</td><td>${esc(s.days)} days</td></tr>`).join('')}</tbody></table></div>
       <p class="muted"><small>Indicative rates for one copy as quoted by Lulu on ${esc(shipping[0].date)}, before tax. Lulu sets the final shipping price and options at checkout.</small></p>`
    : '<p class="muted">Shipping rates will be listed here once confirmed.</p>';
  return page('Ordering & shipping', 'How ordering works', `
  ${state}
  <h2>Where you buy</h2>
  <p>Our books are sold through the Lulu bookstore. When you choose the order button on a book page, you leave this website and continue on lulu.com. Checkout, payment, printing, delivery and customer service for the order are handled by Lulu, under Lulu’s terms. We never see or store your payment details.</p>
  <h2>Printing and delivery</h2>
  <p>Each copy is printed and bound after you order. Production usually takes a few working days, then the book ships from Lulu’s print partner nearest to you. Delivery times depend on the destination and the shipping method you choose at checkout.</p>
  <h2>Shipping costs</h2>
  ${ship}
  <h2>Taxes</h2>
  <p>Lulu calculates and collects any sales tax or VAT and shows the total before you pay. According to Lulu’s help pages, prices shown to customers in the European Union and the United Kingdom include VAT, and sales tax in the United States is added at checkout depending on the destination. We have not yet confirmed this with an order of our own.</p>
  <h2>Problems with an order</h2>
  <p>If a copy arrives damaged or misprinted, contact Lulu’s support through your order. You are also welcome to write to us at ${contactLine(ctx.config)} and we will help.</p>
  <h2>Why not order here directly?</h2>
  <p>Running our own checkout would add cost and complexity without making the book better. Lulu already prints, ships and handles payments in many countries. If that changes, this page will say so.</p>`, 'Printed to order, delivered by Lulu.');
}

export function contact(ctx) {
  return page('Contact', 'Write to us', `
  <p>For questions about an edition, corrections to our restoration records, or suggestions for books we should consider, write to ${contactLine(ctx.config)}.</p>
  <p>We read every message. We do not use a contact form, so nothing you write is stored on this website.</p>
  <h2>Corrections</h2>
  <p>If you find a fault in one of our editions, such as a missing page, an unclear plate or a mistake in our notes, please tell us the title and page. Confirmed corrections are added to the edition’s public record.</p>
  <h2>Postal address</h2>
  <p>See the <a href="/legal/imprint/">legal notice</a>.</p>`);
}

// Owner identity for imprint/privacy comes from the build environment (EMFAU_IMPRINT_JSON),
// never from the repository: {"name","street","city","phone?","vatId?"}.
const imp = (ctx) => ctx.imprint || null;

export function imprint(ctx) {
  const b = ctx.config.brand;
  return page('Legal', 'Legal notice (Impressum)', `
  ${draftBox('This notice follows § 5 of the German Digital Services Act (DDG).')}
  <h2>Service provider</h2>
  ${imp(ctx) ? `<p>${esc(imp(ctx).name)}<br>trading as ${esc(b.operator)}<br>${esc(imp(ctx).street)}<br>${esc(imp(ctx).city)}<br>Germany</p>` : `<p><span class="placeholder">[Full name of the proprietor]</span><br>trading as ${esc(b.operator)}<br><span class="placeholder">[Street and number]</span><br><span class="placeholder">[Postcode and city]</span><br>Germany</p>`}
  <p>${esc(b.name)} is a publishing name used by ${esc(b.operator)}.</p>
  <h2>Contact</h2>
  <p>Email: ${contactLine(ctx.config)}<br>Phone or other direct contact: ${imp(ctx)?.phone ? esc(imp(ctx).phone) : '<span class="placeholder">[if applicable]</span>'}</p>
  ${imp(ctx)?.vatId ? `<h2>VAT</h2><p>VAT identification number under § 27a UStG: ${esc(imp(ctx).vatId)}</p>` : imp(ctx) ? '' : `<h2>VAT</h2>
  <p><span class="placeholder">[VAT identification number under § 27a UStG, if assigned; otherwise remove this section]</span></p>`}
  <h2>Editorially responsible</h2>
  <p><span class="placeholder">[Check whether § 18(2) MStV applies; if so, name and address]</span></p>
  <h2>Consumer dispute resolution</h2>
  <p><span class="placeholder">[State whether the operator is willing or obliged to take part in dispute resolution proceedings before a consumer arbitration board (VSBG). Check whether the EU ODR platform notice is still required.]</span></p>`);
}

export function privacy(ctx) {
  return page('Legal', 'Privacy policy', `
  ${draftBox(`This draft describes the website as it is currently built: static pages, no cookies, ${ctx.analytics?.enabled ? 'cookie-free analytics' : 'no analytics'}, no forms, no embedded third-party content.`)}
  <h2>1. Controller</h2>
  <p>${imp(ctx) ? `${esc(imp(ctx).name)}, trading as ${esc(ctx.config.brand.operator)}, ${esc(imp(ctx).street)}, ${esc(imp(ctx).city)}, Germany.` : `<span class="placeholder">[Full name]</span>, trading as ${esc(ctx.config.brand.operator)}, <span class="placeholder">[address]</span>, Germany.`} Email: ${contactLine(ctx.config)}.</p>
  <h2>2. Hosting and server logs</h2>
  <p>This website is delivered by <span class="placeholder">[hosting provider, e.g. Cloudflare, Inc. (Cloudflare Pages)]</span>. When you open a page, the provider necessarily processes technical data such as your IP address, the requested address, date and time, and browser information, in order to deliver the page and protect the service. Legal basis: Art. 6(1)(f) GDPR (secure and reliable delivery of the website). <span class="placeholder">[Insert retention period, data processing agreement and transfer safeguards for the chosen provider.]</span></p>
  <h2>3. Fonts and assets</h2>
  <p>All fonts, images and scripts are served from this website itself. No requests are made to Google Fonts or other font services.</p>
  <h2>4. Cookies and analytics</h2>
  ${ctx.analytics?.enabled ? `<p>This website sets no cookies. To understand which pages are useful and how many visitors continue to Lulu, we use the cookie-free analytics service ${ctx.analytics.provider === 'umami' ? 'Umami' : 'Cloudflare Web Analytics'}. It records the page address, referrer, campaign parameters in the address (such as utm_source), browser type, device type and approximate country, without cookies and without building a personal profile. ${ctx.analytics.provider === 'umami' ? 'Visitors whose browser sends a “Do Not Track” signal are not counted. ' : ''}Legal basis: Art. 6(1)(f) GDPR. <span class="placeholder">[Insert provider details, data region, retention and data processing agreement.]</span></p>` : `<p>This website sets no cookies and uses no analytics or tracking at present.</p>`}
  <h2>5. Links to Lulu</h2>
  <p>Book pages link to the Lulu bookstore. Once you follow such a link, you are on Lulu’s website and Lulu’s privacy policy applies. We receive no personal data about your purchase, only aggregated sales reports.</p>
  <h2>6. Email</h2>
  <p>If you email us, we use your message and address only to reply. Legal basis: Art. 6(1)(b) or (f) GDPR. <span class="placeholder">[Email provider and retention period]</span></p>
  <h2>7. Your rights</h2>
  <p>You have the right to access, rectification, erasure, restriction of processing, data portability and objection under Articles 15 to 21 GDPR, and the right to lodge a complaint with a supervisory authority.</p>`);
}

export function terms(ctx) {
  return page('Legal', 'Terms & consumer information', `
  ${draftBox('Purchases are made on lulu.com, not on this website. This page summarises that arrangement for customers.')}
  <h2>Who you buy from</h2>
  <p>Orders are placed in the Lulu bookstore. <span class="placeholder">[Confirm from Lulu’s current terms who is the contractual seller to the consumer, and name it here.]</span> Lulu’s terms of sale, withdrawal and returns policy apply to the purchase.</p>
  <h2>Prices</h2>
  <p>Prices shown on this website are the list prices in the Lulu bookstore. Shipping and applicable taxes are added or shown by Lulu at checkout.</p>
  <h2>Product information</h2>
  <p>Each book page lists the specifications of the printed edition. Specifications marked provisional may change before an edition goes on sale.</p>
  <h2>Product safety information (GPSR)</h2>
  <p>Publisher: ${esc(ctx.config.brand.name)}, a publishing name of ${esc(ctx.config.brand.operator)}${imp(ctx) ? `, ${esc(imp(ctx).street)}, ${esc(imp(ctx).city)}, Germany` : ', <span class="placeholder">[postal address]</span>'}. Printer: Lulu Press, Inc., Durham, North Carolina, USA; Lulu names Easy Access System Europe, Tallinn, Estonia (gpsr.requests@easproject.com) as its EU representative. <span class="placeholder">[Confirm whether the publisher must also be named as responsible person under Regulation (EU) 2023/988.]</span></p>`);
}

export function notFound() {
  return page('404', 'Page not found', `<p>This page does not exist. Try the <a href="/books/">catalogue</a> or the <a href="/">home page</a>.</p>`);
}
