import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = (relative) => fs.readFileSync(new URL(relative, import.meta.url), 'utf8');

test('buyer order details stores and renders the fetched order', () => {
  const src = read('../src/app/dashboard/user/orders/details/user-order-details-content.tsx');
  assert.doesNotMatch(src, /\{\}\s+as\s+OrderDetail/);
  assert.match(src, /setState\(\{\s*status:\s*'ready',\s*order\s*\}\)/);
  assert.match(src, /onClick=\{\(\)\s*=>\s*setRetryKey/);
  assert.match(src, /labelPaymentStatus\(order\.paymentStatus\)/);
  assert.match(src, /paymentTone\(order\.paymentStatus\)/);
  assert.match(src, /formatDateTime\(order\.createdAt\)/);
  assert.match(src, /formatBdt\(order\.totalAmount\)/);
  assert.match(src, /src=\{order\.image\}/);
});

test('operator order details reads tranId and renders the fetched order', () => {
  const src = read('../src/app/dashboard/operator/orders/details/order-details-content.tsx');
  assert.doesNotMatch(src, /\{\}\s+as\s+OrderDetails/);
  assert.match(src, /searchParams\.get\('tranId'\)/);
  assert.match(src, /details\?tranId=\$\{encodeURIComponent\(tranId\)\}/);
  assert.match(src, /setState\(\{\s*status:\s*'ready',\s*order\s*\}\)/);
  assert.match(src, /onClick=\{\(\)\s*=>\s*setRetryKey/);
  assert.match(src, /formatDateTime\(order\.createdAt\)/);
  assert.match(src, /formatDate\(order\.harvestDate\)/);
  assert.match(src, /formatBdt\(order\.totalAmount\)/);
});

test('operator orders list links to details with tranId', () => {
  const src = read('../src/app/dashboard/operator/orders/page.tsx');
  assert.match(src, /details\?tranId=\$\{encodeURIComponent\(order\.tranId\)\}/);
  assert.doesNotMatch(src, /details\?id=/);
});
