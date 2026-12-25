import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = (relative) => fs.readFileSync(new URL(relative, import.meta.url), 'utf8');

test('payment success page never claims success for an unpaid/pending order', () => {
  const src = read('../src/app/(site)/payment/success/page.tsx');
  assert.match(src, /const paid = order\.paymentStatus === 'paid';/);
  assert.match(src, /const confirmed = paid &&/);
  assert.match(src, /const awaitingVerification = !refundPending && !confirmed;/);
  assert.match(src, /:\s*'Payment verification pending'/);
  assert.match(src, /awaitingVerification \? \(/);
  assert.match(src, /We have not confirmed this payment yet\./);
});

test('payment history matches the API contract and normalizes status casing', () => {
  const src = read('../src/app/dashboard/user/payments/page.tsx');
  assert.match(src, /cropName: string/);
  assert.doesNotMatch(src, /batchTitle/);
  assert.doesNotMatch(src, /paidAt/);
  assert.match(src, /function normalizeStatus\(status: string\)/);
  assert.match(src, /normalizeStatus\(status\)/);
  assert.match(src, /\{payment\.cropName\}/);
  assert.match(src, /formatDateTime\(payment\.createdAt\)/);
});
