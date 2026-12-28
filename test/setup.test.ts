// A shop that is already open gets the new products, and keeps its own prices and stock.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { query, start, stop } from './client.js';
import { SAMPLE_PRODUCTS } from '../server/products.js';
import { setupDatabase } from '../server/setup.js';

before(start);
after(stop);

test('a newer catalogue adds what is missing and changes nothing the shop set itself', async () => {
  await query("DELETE FROM product_changes WHERE product_id = 'prod-ac-07'");
  await query("DELETE FROM products WHERE id = 'prod-ac-07'");
  await query("UPDATE products SET price = 150000, stock = 41, images = '{old.png}' WHERE id = 'prod-sp-01'");
  await query("UPDATE app_settings SET value = '3' WHERE key = 'catalogue_version'");

  await setupDatabase();

  const products = await query('SELECT id, price, stock, images FROM products');
  assert.equal(products.length, SAMPLE_PRODUCTS.length);
  assert.ok(products.some((p) => p.id === 'prod-ac-07'));
  const kept = products.find((p) => p.id === 'prod-sp-01')!;
  assert.deepEqual([kept.price, kept.stock, kept.images], [150000, 41, ['/products/prod-sp-01.svg']]);
});
