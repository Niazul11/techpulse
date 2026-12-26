import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseCart, refreshCart } from '../src/lib/refresh-cart.js';
import type { Product } from '../src/types.js';

const product = (id: string, price: number, stock: number) => ({ id, price, stock }) as Product;

test('an old cart gets the current price and stock, and sold-out or removed items leave it', () => {
  const cart = [
    { product: product('a', 100, 9), quantity: 5 },
    { product: product('b', 200, 9), quantity: 1 },
    { product: product('gone', 300, 9), quantity: 1 },
  ];
  const { items, changed } = refreshCart(cart, [product('a', 120, 3), product('b', 200, 0)]);
  assert.equal(changed, true);
  assert.deepEqual(items.map((i) => [i.product.id, i.product.price, i.quantity]), [['a', 120, 3]]);
});

test('a cart that is still correct is not reported as changed', () => {
  const cart = [{ product: product('a', 100, 9), quantity: 2 }];
  assert.equal(refreshCart(cart, [product('a', 100, 4)]).changed, false);
});

test('a damaged saved cart does not break the shop', () => {
  assert.deepEqual(parseCart(null), []);
  assert.deepEqual(parseCart('{not json'), []);
  assert.deepEqual(parseCart('{"a":1}'), []);
  assert.deepEqual(parseCart('[null, {"quantity":2}, {"product":{"id":"a"},"quantity":-1}]'), []);
});
