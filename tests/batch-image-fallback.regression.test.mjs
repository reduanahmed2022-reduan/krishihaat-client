import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

test('BatchImage does not reference removed fresh-fish.jpg fallback', () => {
  const src = fs.readFileSync(new URL('../src/components/shared/batch-image.tsx', import.meta.url), 'utf8');
  assert.doesNotMatch(src, /fresh-fish\.jpg/);
  assert.match(src, /fallback:\s*'\/images\/harvest-fallback\.svg'/);
});
