import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { call, query, start, stop } from './client.js';
import { DEMO_LOGINS } from '../src/data/demo.js';

const A = 'prod-sp-01';
let customer = '';
let demoCustomer = '';
let demoOwner = '';
let realOwner = '';

before(async () => {
  await start();
  const login = async (email: string, password: string) => (await call('POST', '/auth/login', { body: { email, password } })).body.token;
  const join = async (name: string) =>
    (await call('POST', '/auth/register', { body: { name, email: `${name}@example.com`, password: 'secret1' } })).body.token;
  customer = await join('buyer');
  realOwner = await join('boss');
  await query("UPDATE customers SET role = 'owner' WHERE email = 'boss@example.com'");
  demoCustomer = await login(DEMO_LOGINS.customer.email, DEMO_LOGINS.password);
  demoOwner = await login(DEMO_LOGINS.owner.email, DEMO_LOGINS.password);
});
after(stop);

const stockOf = async (id: string) => (await call('GET', `/products/${id}`)).body.stock;
const setStock = (id: string, stock: number) => query('UPDATE products SET stock = $2 WHERE id = $1', [id, stock]);
const buy = async (token: string, quantity = 1) =>
  (await call('POST', '/orders', {
    token,
    body: {
      fullName: 'Real Person', phone: '01898765432', address: 'Secret Road 1', district: 'Khulna', division: 'Khulna', deliveryZone: 'dhaka',
      items: [{ productId: A, quantity }],
    },
  })).body.id as number;
const ordersOf = async (token: string) => (await call('GET', '/owner/orders', { token })).body as any[];
const move = async (id: number, status: string, token = realOwner) => (await call('POST', `/owner/orders/${id}/status`, { token, body: { status } })).status;

test('only an owner can open the shop side', async () => {
  for (const path of ['/owner/summary', '/owner/orders', `/owner/products/${A}/changes`]) {
    assert.equal((await call('GET', path)).status, 401);
    assert.equal((await call('GET', path, { token: customer })).status, 403);
    assert.equal((await call('GET', path, { token: demoOwner })).status, 200);
  }
  assert.equal((await call('PUT', `/owner/products/${A}/price`, { token: customer, body: { price: 1 } })).status, 403);
});

test('taking the role away works at once', async () => {
  await query("UPDATE customers SET role = 'customer' WHERE email = 'boss@example.com'");
  assert.equal((await call('GET', '/owner/orders', { token: realOwner })).status, 403);
  await query("UPDATE customers SET role = 'owner' WHERE email = 'boss@example.com'");
  assert.equal((await call('GET', '/owner/orders', { token: realOwner })).status, 200);
});

test('a demo owner never sees or changes the order of a real customer', async () => {
  await setStock(A, 10);
  const id = await buy(customer);
  const seen = await ordersOf(demoOwner);
  assert.ok(seen.length > 20);
  assert.ok(!JSON.stringify(seen).includes('01898765432'));
  assert.equal(await move(id, 'confirmed', demoOwner), 404);
  assert.deepEqual((await ordersOf(realOwner)).map((o) => o.id), [id]);
  assert.ok(!JSON.stringify((await call('GET', `/owner/products/${A}/changes`, { token: demoOwner })).body).includes('Real Person'));
});

test('the shared demo account never keeps a typed name or address', async () => {
  const id = await buy(demoCustomer);
  const order = (await ordersOf(demoOwner)).find((o) => o.id === id);
  assert.equal(order.customerName, 'Demo Customer');
  assert.ok(!JSON.stringify(order).includes('Secret Road'));
  assert.ok(!JSON.stringify(order).includes('01898765432'));
});

test('an order moves one step at a time and the customer can follow it', async () => {
  const id = await buy(customer);
  assert.equal(await move(id, 'shipped'), 409);
  assert.equal(await move(id, 'nonsense'), 400);
  assert.equal(await move(id, 'toString'), 400);
  for (const step of ['confirmed', 'processing', 'shipped', 'delivered']) assert.equal(await move(id, step), 200);
  assert.equal(await move(id, 'cancelled'), 409);

  const mine = (await call('GET', '/orders', { token: customer })).body.find((o: any) => o.id === id);
  assert.deepEqual(mine.events.map((e: any) => e.kind), ['pending', 'confirmed', 'processing', 'shipped', 'delivered']);
  assert.ok(mine.events.every((e: any) => !('person' in e)));
});

test('two people pressing the same button move the order once', async () => {
  const id = await buy(customer);
  const clicks = await Promise.all([move(id, 'confirmed'), move(id, 'confirmed'), move(id, 'confirmed')]);
  assert.deepEqual(clicks.sort(), [200, 409, 409]);
});

test('a refused delivery puts the pieces back once', async () => {
  await setStock(A, 5);
  const id = await buy(customer, 2);
  assert.equal(await stockOf(A), 3);
  for (const step of ['confirmed', 'processing', 'shipped', 'returned']) await move(id, step);
  assert.equal(await stockOf(A), 5);
  assert.equal(await move(id, 'returned'), 409);
  assert.equal(await stockOf(A), 5);
});

test('the customer cancelling and the shop packing at the same moment cannot both win', async () => {
  await setStock(A, 5);
  const id = await buy(customer);
  await move(id, 'confirmed');
  const [packed, cancelled] = await Promise.all([move(id, 'processing'), call('POST', `/orders/${id}/cancel`, { token: customer }).then((r) => r.status)]);
  assert.deepEqual([packed, cancelled].sort(), [200, 409]);
  assert.equal(await stockOf(A), cancelled === 200 ? 5 : 4);
});

test('a call without an answer is remembered but does not move the order', async () => {
  const id = await buy(customer);
  const noAnswer = () => call('POST', `/owner/orders/${id}/no-answer`, { token: realOwner });
  assert.equal((await noAnswer()).status, 200);
  const order = (await ordersOf(realOwner)).find((o) => o.id === id);
  assert.equal(order.status, 'pending');
  assert.equal(order.events.filter((e: any) => e.kind === 'no_answer').length, 1);
  await move(id, 'confirmed');
  assert.equal((await noAnswer()).status, 409);
});

test('stock changes need a reason, never go below zero and do not lose a sale', async () => {
  const add = (change: unknown, reason = 'delivery') => call('POST', `/owner/products/${A}/stock`, { token: realOwner, body: { change, reason } });
  await setStock(A, 5);
  assert.equal((await add(3, 'because')).status, 400);
  assert.equal((await add(0)).status, 400);
  assert.equal((await add(1.5)).status, 400);
  assert.equal((await add(-6, 'damaged')).status, 409);
  await Promise.all([add(10), buy(customer), buy(customer)]);
  assert.equal(await stockOf(A), 13);

  const { body } = await call('GET', `/owner/products/${A}/changes`, { token: realOwner });
  assert.equal(body[0].now, 13);
  assert.deepEqual(body.slice(0, 3).map((c: any) => c.change).sort((a: number, b: number) => a - b), [-1, -1, 10]);
});

test('a new price is used for the next order, and old orders keep theirs', async () => {
  const price = (value: unknown) => call('PUT', `/owner/products/${A}/price`, { token: realOwner, body: { price: value } });
  const before = await buy(customer);
  const old = (await call('GET', `/products/${A}`)).body.price;
  assert.equal((await price(-5)).status, 400);
  assert.equal((await price('100')).status, 400);
  assert.equal((await price(150000)).status, 200);
  const after = await buy(customer);
  const orders = await ordersOf(realOwner);
  assert.equal(orders.find((o) => o.id === before).subtotal, old);
  assert.equal(orders.find((o) => o.id === after).subtotal, 150000);
});

test('the summary counts sales without cancelled and refused orders', async () => {
  await query('DELETE FROM orders WHERE customer_id IN (SELECT id FROM customers WHERE NOT demo)');
  await query('UPDATE products SET price = 1000 WHERE id = $1', [A]);
  const [, cancelled, refused] = [await buy(customer), await buy(customer), await buy(customer)];
  await move(cancelled, 'cancelled');
  for (const step of ['confirmed', 'processing', 'shipped', 'returned']) await move(refused, step);
  const { body } = await call('GET', '/owner/summary', { token: realOwner });
  assert.equal(body.days.length, 14);
  assert.deepEqual(body.days.at(-1), { date: new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Dhaka' }), orders: 1, sales: 1080 });
  assert.equal(body.toCall, 1);
  assert.equal(body.refusedPercent, 100);
});

test('the demo starts fresh each day and leaves real orders alone', async () => {
  const { refreshDemo } = await import('../server/demo.js');
  const real = await buy(customer);
  const demo = await buy(demoCustomer);
  const tomorrow = new Date(Date.now() + 24 * 3_600_000);
  await Promise.all([refreshDemo(tomorrow), refreshDemo(tomorrow)]);
  assert.deepEqual((await query('SELECT id FROM orders WHERE id = ANY($1)', [[real, demo]])).map((o) => o.id), [real]);
  assert.equal((await ordersOf(demoOwner)).length, 25);
  assert.equal(await stockOf(A), 8);
});
