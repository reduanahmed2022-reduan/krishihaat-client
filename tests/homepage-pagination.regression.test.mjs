import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

test('harvest page uses 24 products per page', () => {
  const src = fs.readFileSync(new URL('../src/lib/batch-query.ts', import.meta.url), 'utf8');
  assert.match(src, /export const BATCH_PAGE_SIZE = 24;/);
});

test('homepage latest harvests requests 24 products', () => {
  const src = fs.readFileSync(new URL('../src/components/home/latest-harvests.tsx', import.meta.url), 'utf8');
  assert.match(src, /const HOME_BATCH_LIMIT = 24;/);
  assert.match(src, /limit: HOME_BATCH_LIMIT/);
});
