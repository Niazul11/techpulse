import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { call, query, start, stop } from './client.js';

const A = 'prod-sp-01';
const B = 'prod-sp-01b';
const address = {
  fullName: 'Test Customer', phone: '01712345678', address: 'House 1, Road 2', district: 'Dhaka', division: 'Dhaka', deliveryZone: 'dhaka',
};
let token = '';
let other = '';

before(async () => {
  await start();
  const join = async (name: string) =>
    (await call('POST', '/auth/register', { body: { name, email: `${name}@example.com`, password: 'secret1' } })).body.token;
  token = await join('first');
  other = await join('second');
});
after(stop);

const setStock = (id: string, stock: number) => query('UPDATE products SET stock = $2 WHERE id = $1', [id, stock]);
const stockOf = async (id: string) => (await call('GET', `/products/${id}`)).body.stock;
const priceOf = async (id: string) => (await call('GET', `/products/${id}`)).body.price;
const order = (items: unknown, changes: object = {}, by = token) => call('POST', '/orders', { token: by, body: { ...address, items, ...changes } });

test('the catalogue is open and an unknown product gives 404', async () => {
  const { status, body } = await call('GET', '/products');
  assert.equal(status, 200);
  assert.ok(body.length > 0);
  assert.equal((await call('GET', '/products/none')).status, 404);
});

test('registration checks the details and refuses a second account with the same email', async () => {
  const join = (body: object) => call('POST', '/auth/register', { body: { name: 'New', email: 'new@example.com', password: 'secret1', ...body } });
  assert.equal((await join({ email: 'not-an-email' })).status, 400);
  assert.equal((await join({ password: '12345' })).status, 400);
  assert.equal((await join({})).status, 201);
  assert.equal((await join({ email: 'NEW@example.com' })).status, 409);
});

test('login accepts only the right password', async () => {
  assert.equal((await call('POST', '/auth/login', { body: { email: 'first@example.com', password: 'nope' } })).status, 401);
  const { status, body } = await call('POST', '/auth/login', { body: { email: 'first@example.com', password: 'secret1' } });
  assert.equal(status, 200);
  assert.deepEqual(Object.keys(body.customer).sort(), ['demo', 'email', 'id', 'name', 'role']);
});

test('orders and wishlists need a signed-in customer', async () => {
  assert.equal((await call('GET', '/orders')).status, 401);
  assert.equal((await call('GET', '/wishlist', { token: 'made-up' })).status, 401);
});

test('the total uses the price in the database, not the one sent by the browser', async () => {
  await setStock(A, 5);
  const price = await priceOf(A);
  const { status, body } = await order([{ productId: A, quantity: 2, price: 1 }], { total: 1 });
  assert.equal(status, 201);
  const [saved] = await query('SELECT subtotal, delivery_fee, total FROM orders WHERE id = $1', [body.id]);
  assert.equal(saved.subtotal, price * 2);
  assert.equal(saved.total, saved.subtotal + saved.delivery_fee);
  assert.equal(await stockOf(A), 3);
});

test('bad order details are refused', async () => {
  const one = [{ productId: A, quantity: 1 }];
  assert.equal((await order([])).status, 400);
  assert.equal((await order([{ productId: A, quantity: -1 }])).status, 400);
  assert.equal((await order([...one, ...one])).status, 400);
  assert.equal((await order(one, { phone: '12345' })).status, 400);
  assert.equal((await order(one, { deliveryZone: 'moon' })).status, 400);
});

test('if one item is out of stock the whole order is undone', async () => {
  await setStock(A, 5);
  await setStock(B, 0);
  assert.equal((await order([{ productId: A, quantity: 1 }, { productId: B, quantity: 1 }])).status, 409);
  assert.equal(await stockOf(A), 5);
});

test('two customers cannot buy the last item at the same moment', async () => {
  await setStock(A, 1);
  const results = await Promise.all([token, other, token, other].map((by) => order([{ productId: A, quantity: 1 }], {}, by)));
  assert.deepEqual(results.map((r) => r.status).sort(), [201, 409, 409, 409]);
  assert.equal(await stockOf(A), 0);
});

test('customers see only their own orders and wishlist', async () => {
  await setStock(B, 3);
  const { body } = await order([{ productId: B, quantity: 1 }]);
  const ids = async (by: string) => (await call('GET', '/orders', { token: by })).body.map((o: { id: number }) => o.id);
  assert.ok((await ids(token)).includes(body.id));
  assert.ok(!(await ids(other)).includes(body.id));

  await call('PUT', `/wishlist/${A}`, { token });
  await call('PUT', `/wishlist/${A}`, { token }); // saving twice keeps one entry
  assert.deepEqual((await call('GET', '/wishlist', { token })).body, [A]);
  assert.deepEqual((await call('GET', '/wishlist', { token: other })).body, []);
  await call('DELETE', `/wishlist/${A}`, { token });
  assert.deepEqual((await call('GET', '/wishlist', { token })).body, []);
});

test('cancelling returns the stock once, only for the owner and only before packing', async () => {
  await setStock(A, 5);
  const cancel = (id: number, by = token) => call('POST', `/orders/${id}/cancel`, { token: by });
  const { body } = await order([{ productId: A, quantity: 2 }]);
  assert.equal(await stockOf(A), 3);
  assert.equal((await cancel(body.id, other)).status, 404);

  const clicks = await Promise.all([cancel(body.id), cancel(body.id), cancel(body.id)]);
  assert.deepEqual(clicks.map((r) => r.status).sort(), [200, 409, 409]);
  assert.equal(await stockOf(A), 5);

  const packed = (await order([{ productId: A, quantity: 1 }])).body.id;
  await query("UPDATE orders SET status = 'processing' WHERE id = $1", [packed]);
  assert.equal((await cancel(packed)).status, 409);
  assert.equal(await stockOf(A), 4);
});

test('broken JSON and a huge quantity are refused as bad requests', async () => {
  assert.equal((await call('POST', '/auth/login', { raw: '{"email":' })).status, 400);
  assert.equal((await order([{ productId: A, quantity: 9_000_000_000 }])).status, 400);
});

test('the same email registered twice at once makes one account', async () => {
  const body = { name: 'Twin', email: 'twin@example.com', password: 'secret1' };
  const results = await Promise.all([1, 2, 3].map(() => call('POST', '/auth/register', { body })));
  assert.deepEqual(results.map((r) => r.status).sort(), [201, 409, 409]);
});

test('after 10 wrong passwords even the right one has to wait', async () => {
  const login = (password: string) => call('POST', '/auth/login', { body: { email: 'second@example.com', password } });
  for (let i = 0; i < 10; i++) assert.equal((await login('wrong')).status, 401);
  assert.equal((await login('secret1')).status, 429);
});
