// Merge hand-off data into public book data through an explicit allowlist.
// Internal fields (print cost, revenue, hashes, paths, unresolved notes,
// tax/seller notes) are never copied into the site.

import { resolvePurchase, VERIFIED_SALES_STATES } from './purchase.mjs';

export const SALES_PUBLIC_FIELDS = ['product_id', 'price_amount', 'currency', 'channel', 'lulu_product_url', 'checkout_enabled'];
export const FACTS_PUBLIC_FIELDS = ['product_id', 'revision', 'bibliographic_title', 'translator_editor', 'publisher_original', 'original_year', 'page_count', 'trim_width_in', 'trim_height_in', 'binding', 'paper', 'ink', 'status', 'verifiable_interventions', 'preview_assets_approved_for_public', 'preview_asset_paths', 'limitation_statement', 'approved_marketing_plate_claim', 'isbn', 'cover_finish'];
// edition_note is deliberately NOT public yet: it states owner decisions (signature, I-009) that are still open.

export function pick(obj, fields) {
  if (!obj) return null;
  const out = {};
  for (const f of fields) if (f in obj) out[f] = obj[f];
  return out;
}

const PRICE_SYMBOL = { USD: '$', EUR: '€', GBP: '£' };

export function formatPrice(amount, currency) {
  if (typeof amount !== 'number' || !Number.isFinite(amount)) return null;
  const sym = PRICE_SYMBOL[currency];
  return sym ? `${sym}${amount.toFixed(2)}` : `${amount.toFixed(2)} ${currency}`;
}

/**
 * Build the public view model of one book.
 * mode: 'public' hides provisional prices; 'preview' shows them labelled.
 */
export function buildPublicBook(book, { salesConfig, productFacts, approvals, mode = 'public' }) {
  const warnings = [];
  const purchase = resolvePurchase({ productId: book.id, salesConfig, productFacts, approvals });

  const s = pick(salesConfig, SALES_PUBLIC_FIELDS);
  const f = pick(productFacts, FACTS_PUBLIC_FIELDS);

  // --- price
  let price = { display: null, label: 'Price to be announced', status: 'pending' };
  const currency = s?.currency || book.pricing?.currency || 'USD';
  const amountRaw = s?.price_amount;
  const amount = typeof amountRaw === 'number' ? amountRaw : (amountRaw && typeof amountRaw === 'object' ? amountRaw[currency] : null);
  if (amount != null) {
    if (VERIFIED_SALES_STATES.has(salesConfig?.status)) {
      price = { display: formatPrice(amount, currency), label: 'Price', status: 'confirmed', others: otherPrices(s.price_amount, currency) };
    } else if (mode === 'preview') {
      price = { display: formatPrice(amount, currency), label: 'Provisional price, not confirmed', status: 'provisional', others: otherPrices(s.price_amount, currency) };
    }
  }

  // --- specs: book/product-facts.json is the single source once present.
  // interior_ready = technical candidate (provisional); print_files_ready / published_* = files as sent to the printer (confirmed).
  // "confirmed" means confirmed print specification, NOT a passed physical inspection.
  const FACT_LEVEL = { interior_ready: 'provisional', print_files_ready: 'confirmed', published_lulu_bookstore: 'confirmed' };
  const specs = book.specs.map((spec) => ({ ...spec }));
  const st = f ? FACT_LEVEL[f.status] : null;
  if (st) {
    const set = (key, value) => { const x = specs.find((y) => y.key === key); if (x && value) { x.value = value; x.status = st; } };
    if (f.page_count) set('pages', String(f.page_count));
    if (f.trim_width_in && f.trim_height_in) {
      const mm = (v) => Math.round(v * 25.4);
      set('format', `${f.trim_width_in} × ${f.trim_height_in} in (${mm(f.trim_width_in)} × ${mm(f.trim_height_in)} mm)`.replace(/\.0 /g, ' ').replace(/\.0 ×/g, ' ×'));
    }
    const finish = typeof f.cover_finish === 'string' ? `, ${f.cover_finish}` : ', matte';
    set('binding', { hardcover_casewrap: `Hardcover, printed case wrap${finish}` }[f.binding]);
    if (typeof f.paper === 'string') set('paper', /cream/i.test(f.paper) ? `Cream, uncoated${/60#/.test(f.paper) ? ' (60#)' : ''}` : null);
    if ('isbn' in f) set('isbn', f.isbn ? String(f.isbn) : 'None (sold through the Lulu Bookstore)');
    if (f.status !== 'interior_ready') set('production', 'Printed and bound on demand by Lulu');
    if (typeof f.ink === 'string') set('printing', /^premium_black_and_white/.test(f.ink) ? 'Premium black and white' : /^black_and_white/.test(f.ink) ? 'Black and white' : null);
  }

  // --- restoration claims: only Agent 03's verifiable_interventions are publishable statements
  const restoration = { ...book.restoration };
  if (Array.isArray(f?.verifiable_interventions) && f.verifiable_interventions.length) {
    restoration.verifiedClaims = f.verifiable_interventions;
    restoration.claimsSource = `Restoration record ${f.revision || ''}`.trim();
    restoration.statusLabel = {
      interior_ready: 'Restoration complete, awaiting printed proof',
      print_files_ready: 'Restoration complete, print files checked',
      published_lulu_bookstore: 'Restoration complete, print files checked',
    }[f.status] || restoration.statusLabel;
  }

  // --- edition images (interior pages, before/after), committed under src/assets/edition/.
  // Public only with an approval: Agent 03's flag in product-facts, or the owner's entry in
  // release/approvals.json (preview_images_approved + approved_by + approved_at). Preview build: always, flagged.
  let editionPreview = null;
  const ownerOk = (a) => a?.preview_images_approved === true && !!a.preview_images_approved_by && !!a.preview_images_approved_at;
  const approved = f?.preview_assets_approved_for_public === true || ownerOk(approvals?.[book.id]);
  if (Array.isArray(book.editionImages) && book.editionImages.length && (approved || mode === 'preview')) {
    editionPreview = { approved, images: book.editionImages };
  }

  if (salesConfig && productFacts && salesConfig.product_facts_revision !== productFacts.revision) {
    warnings.push(`stale revisions: sales-config expects product-facts ${salesConfig.product_facts_revision}, found ${productFacts.revision}`);
  }
  if (!salesConfig) warnings.push('sales-config.json not found: purchase disabled, price pending');
  if (!productFacts) warnings.push('product-facts.json not found: page count pending, purchase disabled');

  // On sale at Lulu but our link not yet verified/approved: say so, never show a dead button as "available".
  const availability = purchase.enabled ? 'available' : (f?.status === 'published_lulu_bookstore' ? 'link_pending' : book.availability);

  // --- limitation wording: product-facts is the single source; content file is the fallback
  let limitationStatement = book.limitationStatement || null;
  if (typeof f?.limitation_statement === 'string' && f.limitation_statement.trim()) {
    if (limitationStatement && limitationStatement !== f.limitation_statement) warnings.push('limitationStatement in content differs from product-facts; using product-facts');
    limitationStatement = f.limitation_statement;
  }

  const claimPlates = (typeof f?.approved_marketing_plate_claim === 'string' && f.approved_marketing_plate_claim.trim()) || book.claimPlates || null;

  return { ...book, limitationStatement, claimPlates, price, specs, restoration, editionPreview, purchase, availability, warnings };
}

function otherPrices(map, primary) {
  if (!map || typeof map !== 'object') return [];
  return Object.entries(map).filter(([c, v]) => c !== primary && typeof v === 'number').map(([c, v]) => formatPrice(v, c));
}
