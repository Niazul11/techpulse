// How the shop finds products: search, budget, order of the first page, similar products, and the steps of an order.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NEXT, type Status } from '../server/order-steps.js';
import { SAMPLE_PRODUCTS } from '../server/products.js';
import { amountAt, bestWithin, priceRange, stepOf } from '../src/lib/budget.js';
import { searchProducts } from '../src/lib/search.js';
import { nearestInPrice, sortSpecs } from '../src/lib/specs.js';
import { nextSteps } from '../src/lib/steps.js';
import { mixCategories } from '../src/lib/versions.js';

const phones = SAMPLE_PRODUCTS.filter((p) => p.category === 'smartphones');

test('search needs every word and also looks at the brand and the category', () => {
  const names = searchProducts(SAMPLE_PRODUCTS, 'samsung  WATCH').map((p) => p.name);
  assert.ok(names.length > 0);
  assert.ok(names.every((n) => /samsung/i.test(n) && /watch/i.test(n)));
  assert.equal(searchProducts(SAMPLE_PRODUCTS, 'laptops').length, SAMPLE_PRODUCTS.filter((p) => p.category === 'laptops').length);
  assert.deepEqual(searchProducts(SAMPLE_PRODUCTS, 'samsung zzz'), []);
  assert.equal(searchProducts(SAMPLE_PRODUCTS, '  '), SAMPLE_PRODUCTS);
});

test('the budget slider reaches both ends and never goes down on the way', () => {
  const range = priceRange(phones);
  assert.ok(range.max >= Math.max(...phones.map((p) => p.price)));
  const amounts = Array.from({ length: 101 }, (_, step) => amountAt(step, range));
  assert.equal(amounts[0], range.min);
  assert.equal(amounts[100], range.max);
  assert.ok(amounts.every((a, i) => i === 0 || a >= amounts[i - 1]));
  assert.equal(stepOf(range.min, range), 0);
  assert.equal(stepOf(range.max, range), 100);
});

test('the best for a budget fits it, is in stock and is the dearest of those', () => {
  const [first, ...others] = phones.map((p) => ({ ...p, stock: 5 })).sort((a, b) => b.price - a.price);
  const picks = bestWithin([{ ...first, stock: 0 }, ...others], first.price, 3);
  assert.deepEqual(picks.map((p) => p.id), others.slice(0, 3).map((p) => p.id));
  assert.deepEqual(bestWithin(phones, 100, 3), []);
});

test('the first page mixes the categories and leaves nothing out', () => {
  const mixed = mixCategories(SAMPLE_PRODUCTS);
  const kinds = new Set(SAMPLE_PRODUCTS.map((p) => p.category)).size;
  assert.equal(new Set(mixed.slice(0, kinds).map((p) => p.category)).size, kinds);
  assert.deepEqual(mixed.map((p) => p.id).sort(), SAMPLE_PRODUCTS.map((p) => p.id).sort());
});

test('similar products start with the nearest price, and specs with what people ask first', () => {
  const [one, ...rest] = phones;
  const gaps = nearestInPrice(one, rest).map((p) => Math.abs(p.price - one.price));
  assert.deepEqual(gaps, [...gaps].sort((a, b) => a - b));
  assert.deepEqual(sortSpecs(['weight', 'battery', 'colour', 'display']), ['display', 'battery', 'weight', 'colour']);
});

test('the order board expects the same next steps as the server', () => {
  for (const status of Object.keys(NEXT) as Status[]) assert.deepEqual(nextSteps(status), NEXT[status], status);
});
