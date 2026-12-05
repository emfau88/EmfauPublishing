// Central purchase adapter.
//
// The buy button is enabled ONLY when every gate below passes. Any missing,
// stale or inconsistent input keeps it disabled and returns the reason.
// This runs at build time; the browser never reads hand-off files.

// Agent 02 marks checked commerce data as 'verified'; 'live' = verified and the listing is public at Lulu.
export const VERIFIED_SALES_STATES = new Set(['verified', 'live']);
export const ALLOWED_LULU_HOSTS = new Set(['www.lulu.com', 'lulu.com']);
// print_files_ready: Lulu-validated files. published_lulu_bookstore: live in the Lulu Bookstore (owner decision).
export const READY_FACT_STATES = new Set(['print_files_ready', 'published_lulu_bookstore']);

export function validateLuluUrl(url) {
  if (typeof url !== 'string' || url.trim() === '') return { ok: false, reason: 'no_url' };
  let u;
  try { u = new URL(url); } catch { return { ok: false, reason: 'invalid_url' }; }
  if (u.protocol !== 'https:') return { ok: false, reason: 'not_https' };
  if (!ALLOWED_LULU_HOSTS.has(u.hostname)) return { ok: false, reason: 'not_lulu_host' };
  if (u.username || u.password) return { ok: false, reason: 'invalid_url' };
  // Must point at a product page, not the shop root.
  if (u.pathname === '/' || u.pathname === '') return { ok: false, reason: 'not_product_page' };
  return { ok: true, url: u.toString() };
}

const DISABLED_LABEL = 'Not yet available';

/**
 * @param {object} args
 * @param {string} args.productId
 * @param {object|null} args.salesConfig   commerce/sales-config.json (Agent 02)
 * @param {object|null} args.productFacts  book/product-facts.json (Agent 03)
 * @param {object|null} args.approvals     website/release/approvals.json (owner)
 * @returns {{enabled:boolean, url:string|null, label:string, reasons:string[]}}
 */
export function resolvePurchase({ productId, salesConfig, productFacts, approvals }) {
  const reasons = [];

  if (!salesConfig) reasons.push('sales_config_missing');
  if (!productFacts) reasons.push('product_facts_missing');

  if (salesConfig) {
    if (salesConfig.product_id !== productId) reasons.push('sales_config_wrong_product');
    if (!VERIFIED_SALES_STATES.has(salesConfig.status)) reasons.push('sales_config_not_verified');
    if (salesConfig.checkout_enabled !== true) reasons.push('checkout_not_enabled');
  }
  if (productFacts) {
    if (productFacts.product_id !== productId) reasons.push('product_facts_wrong_product');
    if (!READY_FACT_STATES.has(productFacts.status)) reasons.push('product_not_print_ready');
  }
  if (salesConfig && productFacts) {
    if (!salesConfig.product_facts_revision || salesConfig.product_facts_revision !== productFacts.revision) {
      reasons.push('revision_mismatch');
    }
  }

  const urlCheck = validateLuluUrl(salesConfig?.lulu_product_url);
  if (!urlCheck.ok) reasons.push(`url_${urlCheck.reason}`);

  const approval = approvals?.[productId];
  if (!approval || approval.purchase_link_approved !== true) {
    reasons.push('owner_approval_missing');
  } else {
    if (!approval.approved_by || !approval.approved_at) reasons.push('owner_approval_incomplete');
    if (salesConfig && approval.sales_config_revision !== salesConfig.revision) reasons.push('approval_stale_sales_config');
    if (productFacts && approval.product_facts_revision !== productFacts.revision) reasons.push('approval_stale_product_facts');
  }

  const enabled = reasons.length === 0;
  return {
    enabled,
    url: enabled ? urlCheck.url : null,
    label: enabled ? 'Buy on Lulu' : DISABLED_LABEL,
    reasons,
  };
}
