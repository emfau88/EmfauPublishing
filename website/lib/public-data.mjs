// Merge hand-off data into public book data through an explicit allowlist.
// Internal fields (print cost, revenue, hashes, paths, unresolved notes,
// tax/seller notes) are never copied into the site.

import { resolvePurchase } from './purchase.mjs';

export const SALES_PUBLIC_FIELDS = ['product_id', 'price_amount', 'currency', 'channel', 'lulu_product_url', 'checkout_enabled'];
export const FACTS_PUBLIC_FIELDS = ['product_id', 'revision', 'bibliographic_title', 'translator_editor', 'publisher_original', 'original_year', 'page_count', 'trim_width_in', 'trim_height_in', 'binding', 'paper', 'ink', 'status', 'verifiable_interventions', 'preview_assets_approved_for_public', 'preview_asset_paths', 'limitation_statement'];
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
    if (salesConfig?.status === 'verified') {
      price = { display: formatPrice(amount, currency), label: 'Price', status: 'confirmed' };
    } else if (mode === 'preview') {
      price = { display: formatPrice(amount, currency), label: 'Provisional price, not confirmed', status: 'provisional' };
    }
  }

  // --- specs: product-facts overrides content defaults only when confirmed
  // published_lulu_bookstore = print files validated and accepted by Lulu -> same as print_files_ready.
  const READY = ['interior_ready', 'print_files_ready', 'published_lulu_bookstore'];
  const CONFIRMED = ['print_files_ready', 'published_lulu_bookstore'];
  const specs = book.specs.map((spec) => ({ ...spec }));
  const pages = specs.find((x) => x.key === 'pages');
  if (pages && f?.page_count && READY.includes(f.status)) {
    pages.value = String(f.page_count);
    // interior_ready = technical candidate; only print_files_ready (after Lulu validation) counts as confirmed.
    pages.status = CONFIRMED.includes(f.status) ? 'confirmed' : 'provisional';
  }

  // --- physical specs: book/product-facts.json is the single source once present
  if (f && READY.includes(f.status)) {
    const st = CONFIRMED.includes(f.status) ? 'confirmed' : 'provisional';
    const set = (key, value) => { const x = specs.find((y) => y.key === key); if (x && value) { x.value = value; x.status = st; } };
    if (f.trim_width_in && f.trim_height_in) {
      const mm = (v) => Math.round(v * 25.4);
      set('format', `${f.trim_width_in} × ${f.trim_height_in} in (${mm(f.trim_width_in)} × ${mm(f.trim_height_in)} mm)`.replace(/\.0 /g, ' ').replace(/\.0 ×/g, ' ×'));
    }
    set('binding', { hardcover_casewrap: 'Hardcover, printed case wrap, matte' }[f.binding]);
    if (typeof f.paper === 'string') set('paper', /cream/i.test(f.paper) ? `Cream, uncoated${/60#/.test(f.paper) ? ' (60#)' : ''}` : null);
    if (typeof f.ink === 'string' && /^(premium_)?black_and_white/.test(f.ink)) set('printing', /^premium_/.test(f.ink) ? 'Premium black and white' : 'Black and white');
  }

  // --- restoration claims: only Agent 03's verifiable_interventions are publishable statements
  const restoration = { ...book.restoration };
  if (Array.isArray(f?.verifiable_interventions) && f.verifiable_interventions.length) {
    restoration.verifiedClaims = f.verifiable_interventions;
    restoration.claimsSource = `Restoration record ${f.revision || ''}`.trim();
    if (READY.includes(f.status)) restoration.statusLabel = 'Restoration complete, awaiting printed proof';
  }

  // --- edition preview images from the restored interior (Agent 03)
  // Public build: only when the owner/Agent 03 approved them. Preview build: always, flagged as internal.
  let editionPreview = null;
  const approved = f?.preview_assets_approved_for_public === true;
  if (Array.isArray(f?.preview_asset_paths) && f.preview_asset_paths.length && (approved || mode === 'preview')) {
    editionPreview = { approved, paths: f.preview_asset_paths };
  }

  if (salesConfig && productFacts && salesConfig.product_facts_revision !== productFacts.revision) {
    warnings.push(`stale revisions: sales-config expects product-facts ${salesConfig.product_facts_revision}, found ${productFacts.revision}`);
  }
  if (!salesConfig) warnings.push('sales-config.json not found: purchase disabled, price pending');
  if (!productFacts) warnings.push('product-facts.json not found: page count pending, purchase disabled');

  const availability = purchase.enabled ? 'available' : book.availability;

  // --- limitation wording: product-facts is the single source; content file is the fallback
  let limitationStatement = book.limitationStatement || null;
  if (typeof f?.limitation_statement === 'string' && f.limitation_statement.trim()) {
    if (limitationStatement && limitationStatement !== f.limitation_statement) warnings.push('limitationStatement in content differs from product-facts; using product-facts');
    limitationStatement = f.limitation_statement;
  }

  return { ...book, limitationStatement, price, specs, restoration, editionPreview, purchase, availability, warnings };
}
