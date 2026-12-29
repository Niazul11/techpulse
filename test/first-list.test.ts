import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SAMPLE_PRODUCTS } from '../server/products.js';
import { parseList } from '../src/lib/first-list.js';

test('the list of the last visit is used only when it is a list of products', () => {
  assert.deepEqual(parseList(JSON.stringify(SAMPLE_PRODUCTS)), SAMPLE_PRODUCTS);
  for (const bad of [null, '', 'no json', '{}', '[]', '[null]', '[{"id":"a"}]']) assert.equal(parseList(bad), null);
});
