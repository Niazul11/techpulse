import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { SAMPLE_PRODUCTS } from '../server/products.js';
import { modelName, onePerModel, versionName, versionsOf } from '../src/lib/versions.js';

test('every product has its own picture', () => {
  for (const p of SAMPLE_PRODUCTS) {
    assert.deepEqual(p.images, [`/products/${p.id}.svg`]);
    assert.ok(existsSync(new URL(`../public${p.images[0]}`, import.meta.url)), `${p.id} has no picture`);
  }
});

test('versions of one model share a card, different models do not', () => {
  const find = (id: string) => SAMPLE_PRODUCTS.find((p) => p.id === id)!;
  assert.equal(versionsOf(find('prod-sp-02'), SAMPLE_PRODUCTS).length, 3);
  assert.equal(versionName(find('prod-sp-02')), '12GB/256GB, Titanium Gray');
  // The brackets in "Phone (2)" and "Phone (2a)" are part of the model name.
  assert.notEqual(modelName(find('prod-sp-04')), modelName(find('prod-sp-04b')));
  assert.equal(onePerModel(SAMPLE_PRODUCTS).length, 65);
});

test('a card shows a version that is in stock when there is one', () => {
  const [first, second] = SAMPLE_PRODUCTS;
  assert.equal(onePerModel([{ ...first, stock: 0 }, second])[0].id, second.id);
});
