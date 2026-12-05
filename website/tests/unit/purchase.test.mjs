import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolvePurchase, validateLuluUrl } from '../../lib/purchase.mjs';

const ID = 'key-of-solomon-1889';
const goodSales = { product_id: ID, revision: 's-r5', status: 'verified', checkout_enabled: true, product_facts_revision: 'f-r3', lulu_product_url: 'https://www.lulu.com/shop/example/paperback/product-abc.html' };
const goodFacts = { product_id: ID, revision: 'f-r3', status: 'print_files_ready' };
const goodApproval = { [ID]: { purchase_link_approved: true, approved_by: 'owner', approved_at: '2027-01-10', sales_config_revision: 's-r5', product_facts_revision: 'f-r3' } };

test('disabled when no hand-offs exist (current state)', () => {
  const r = resolvePurchase({ productId: ID, salesConfig: null, productFacts: null, approvals: {} });
  assert.equal(r.enabled, false);
  assert.equal(r.url, null);
  assert.equal(r.label, 'Not yet available');
  assert.ok(r.reasons.includes('sales_config_missing'));
  assert.ok(r.reasons.includes('url_no_url'));
});

test('disabled with the real Agent 02 r1 config (provisional, no URL)', () => {
  const r1 = { product_id: ID, revision: '2026-12-05.r1', status: 'provisional', product_facts_revision: null, lulu_product_url: null, checkout_enabled: false };
  const r = resolvePurchase({ productId: ID, salesConfig: r1, productFacts: null, approvals: {} });
  assert.equal(r.enabled, false);
  for (const reason of ['sales_config_not_verified', 'checkout_not_enabled', 'url_no_url', 'owner_approval_missing']) assert.ok(r.reasons.includes(reason), reason);
});

test('enabled only when every gate passes', () => {
  const r = resolvePurchase({ productId: ID, salesConfig: goodSales, productFacts: goodFacts, approvals: goodApproval });
  assert.equal(r.enabled, true, r.reasons.join());
  assert.equal(r.url, goodSales.lulu_product_url);
  assert.equal(r.label, 'Buy on Lulu');
});

test('revision mismatch between sales-config and product-facts blocks', () => {
  const r = resolvePurchase({ productId: ID, salesConfig: { ...goodSales, product_facts_revision: 'f-r2' }, productFacts: goodFacts, approvals: goodApproval });
  assert.equal(r.enabled, false);
  assert.ok(r.reasons.includes('revision_mismatch'));
});

test('owner approval for an older revision blocks (stale approval)', () => {
  const stale = { [ID]: { ...goodApproval[ID], sales_config_revision: 's-r4' } };
  const r = resolvePurchase({ productId: ID, salesConfig: goodSales, productFacts: goodFacts, approvals: stale });
  assert.equal(r.enabled, false);
  assert.ok(r.reasons.includes('approval_stale_sales_config'));
});

test('URL present but owner has not approved publication blocks', () => {
  const r = resolvePurchase({ productId: ID, salesConfig: goodSales, productFacts: goodFacts, approvals: { [ID]: { purchase_link_approved: false } } });
  assert.equal(r.enabled, false);
  assert.deepEqual(r.reasons, ['owner_approval_missing']);
});

test('checkout_enabled=false blocks even with everything else valid', () => {
  const r = resolvePurchase({ productId: ID, salesConfig: { ...goodSales, checkout_enabled: false }, productFacts: goodFacts, approvals: goodApproval });
  assert.equal(r.enabled, false);
  assert.ok(r.reasons.includes('checkout_not_enabled'));
});

test('product files not print-ready blocks', () => {
  const r = resolvePurchase({ productId: ID, salesConfig: goodSales, productFacts: { ...goodFacts, status: 'audit_complete' }, approvals: goodApproval });
  assert.equal(r.enabled, false);
  assert.ok(r.reasons.includes('product_not_print_ready'));
});

test('hand-off for a different product blocks', () => {
  const r = resolvePurchase({ productId: ID, salesConfig: { ...goodSales, product_id: 'other' }, productFacts: goodFacts, approvals: goodApproval });
  assert.ok(r.reasons.includes('sales_config_wrong_product'));
});

test('URL validation: only https lulu.com product pages', () => {
  assert.equal(validateLuluUrl('https://www.lulu.com/shop/x/product-1.html').ok, true);
  assert.equal(validateLuluUrl('http://www.lulu.com/shop/x').reason, 'not_https');
  assert.equal(validateLuluUrl('https://whop.com/checkout/plan_Gy9zOq08m5NUr/').reason, 'not_lulu_host');
  assert.equal(validateLuluUrl('https://lulu.com.evil.example/shop').reason, 'not_lulu_host');
  assert.equal(validateLuluUrl('https://www.lulu.com/').reason, 'not_product_page');
  assert.equal(validateLuluUrl('javascript:alert(1)').reason, 'not_https');
  assert.equal(validateLuluUrl('').reason, 'no_url');
  assert.equal(validateLuluUrl(null).reason, 'no_url');
});

test('legacy Whop link can never enable purchase', () => {
  const r = resolvePurchase({ productId: ID, salesConfig: { ...goodSales, lulu_product_url: 'https://whop.com/checkout/plan_Gy9zOq08m5NUr/' }, productFacts: goodFacts, approvals: goodApproval });
  assert.equal(r.enabled, false);
  assert.ok(r.reasons.includes('url_not_lulu_host'));
});
