// The demo shop: two accounts anyone can try, and two weeks of made-up orders counted from today.
// Runs only where DEMO is "on", because everybody knows the password.
import bcrypt from 'bcryptjs';
import { Query, transaction } from './db.js';
import { DELIVERY_FEE } from '../src/data/categories.js';
import { DEMO_LOGINS } from '../src/data/demo.js';
import type { Status } from './order-steps.js';
import { SAMPLE_PRODUCTS } from './products.js';

const VERSION = 1; // raise it to refresh the demo before the next day
const HOUR = 3_600_000;

// The people below cannot sign in: "-" is not a password hash.
const PEOPLE = [
  { name: 'Nusrat Jahan', phone: '01700000002', address: 'Flat 4B, Sector 7, Uttara', district: 'Dhaka', division: 'Dhaka' },
  { name: 'Rakib Hasan', phone: '01700000003', address: '22 Agrabad Commercial Area', district: 'Chattogram', division: 'Chattogram' },
  { name: 'Sumaiya Akter', phone: '01700000004', address: 'House 9, Zindabazar', district: 'Sylhet', division: 'Sylhet' },
  { name: 'Tanvir Ahmed', phone: '01700000005', address: 'House 31, Road 11, Banani', district: 'Dhaka', division: 'Dhaka' },
  { name: 'Mehedi Hasan', phone: '01700000006', address: '5 Shaheb Bazar', district: 'Rajshahi', division: 'Rajshahi' },
];

type Sample = [hoursAgo: number, person: number, status: Status, items: [product: string, quantity: number][], noAnswer?: number];
const ORDERS: Sample[] = [
  [1, 0, 'pending', [['prod-au-02', 1]]],
  [3, 3, 'pending', [['prod-ac-03', 1], ['prod-ac-02', 1]]],
  [7, 4, 'pending', [['prod-sp-05', 1]], 2],
  [9, 1, 'confirmed', [['prod-pc-ssd-02', 2]]],
  [20, 2, 'confirmed', [['prod-sp-02e', 1]]],
  [26, 0, 'processing', [['prod-mon-04', 1]]],
  [30, 3, 'shipped', [['prod-lp-01', 1]]],
  [44, 4, 'shipped', [['prod-au-04', 2]]],
  [50, 1, 'shipped', [['prod-sp-04b', 1], ['prod-ac-01', 1]]],
  [71, 2, 'delivered', [['prod-pc-ram-03', 2]]],
  [76, 0, 'delivered', [['prod-wa-02', 1]]],
  [95, 3, 'delivered', [['prod-sp-02d', 1]]],
  [99, 4, 'returned', [['prod-au-04', 1]]],
  [118, 1, 'delivered', [['prod-pc-cpu-02', 1], ['prod-pc-ram-01', 1]]],
  [125, 0, 'cancelled', [['prod-sp-07b', 1]]],
  [143, 2, 'delivered', [['prod-sp-05b', 1]]],
  [148, 3, 'delivered', [['prod-ac-03', 1]]],
  [168, 4, 'delivered', [['prod-mon-02', 1]]],
  [192, 1, 'delivered', [['prod-au-01', 1]]],
  [199, 0, 'delivered', [['prod-ac-01', 2]]],
  [218, 2, 'delivered', [['prod-sp-06b', 1]]],
  [240, 3, 'delivered', [['prod-pc-gpu-02', 1]]],
  [266, 4, 'delivered', [['prod-au-04', 1], ['prod-ac-02', 1]]],
  [290, 1, 'delivered', [['prod-sp-02e', 2]]],
  [309, 0, 'delivered', [['prod-pc-ssd-01', 1]]],
];

// What the shelf looks like today, so there is something to restock.
const NEARLY_GONE: Record<string, number> = { 'prod-lp-02': 1, 'prod-pc-gpu-01': 0, 'prod-sp-01b': 2, 'prod-mon-05': 3 };

const PATH: Record<Status, Status[]> = {
  pending: [],
  confirmed: ['confirmed'],
  processing: ['confirmed', 'processing'],
  shipped: ['confirmed', 'processing', 'shipped'],
  delivered: ['confirmed', 'processing', 'shipped', 'delivered'],
  returned: ['confirmed', 'processing', 'shipped', 'returned'],
  cancelled: ['cancelled'],
};
const HOURS_AFTER: Partial<Record<Status, number>> = { confirmed: 1, processing: 3, shipped: 20, delivered: 44, returned: 46, cancelled: 2 };

async function account(q: Query, name: string, email: string, hash: string, role: string): Promise<number> {
  const [row] = await q(
    `INSERT INTO customers (name, email, password_hash, role, demo) VALUES ($1, $2, $3, $4, true)
     ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name, password_hash = EXCLUDED.password_hash, role = EXCLUDED.role, demo = true RETURNING id`,
    [name, email, hash, role],
  );
  return row.id;
}

// Only demo orders are deleted. Accounts and orders of real customers stay.
export async function replaceDemo(q: Query, now = Date.now()) {
  const hash = await bcrypt.hash(DEMO_LOGINS.password, 10);
  await account(q, DEMO_LOGINS.customer.name, DEMO_LOGINS.customer.email, hash, 'customer');
  await account(q, DEMO_LOGINS.owner.name, DEMO_LOGINS.owner.email, hash, 'owner');
  const people: number[] = [];
  for (const [i, p] of PEOPLE.entries()) people.push(await account(q, p.name, `person${i + 1}@techpulse.example`, '-', 'customer'));

  await q('DELETE FROM orders WHERE customer_id IN (SELECT id FROM customers WHERE demo)');
  await q('DELETE FROM wishlist_items WHERE customer_id IN (SELECT id FROM customers WHERE demo)');
  await q('DELETE FROM product_changes');
  await q(
    'UPDATE products p SET stock = n.stock, price = n.price FROM unnest($1::text[], $2::int[], $3::int[]) AS n(id, stock, price) WHERE p.id = n.id',
    [SAMPLE_PRODUCTS.map((p) => p.id), SAMPLE_PRODUCTS.map((p) => NEARLY_GONE[p.id] ?? p.stock), SAMPLE_PRODUCTS.map((p) => p.price)],
  );

  // Oldest first, so the newest order has the highest number.
  for (const [hoursAgo, person, status, items, noAnswer = 0] of [...ORDERS].reverse()) {
    const p = PEOPLE[person];
    const lines = items.map(([id, quantity]) => ({ product: SAMPLE_PRODUCTS.find((s) => s.id === id)!, quantity }));
    const subtotal = lines.reduce((sum, l) => sum + l.product.price * l.quantity, 0);
    const zone = p.district === 'Dhaka' ? 'dhaka' : 'outside';
    const placed = now - hoursAgo * HOUR;
    const [{ id }] = await q(
      `INSERT INTO orders (customer_id, customer_name, phone, address, district, division, delivery_zone, subtotal, delivery_fee, total, status, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) RETURNING id`,
      [people[person], p.name, p.phone, p.address, p.district, p.division, zone, subtotal, DELIVERY_FEE[zone], subtotal + DELIVERY_FEE[zone], status, new Date(placed)],
    );
    for (const l of lines) {
      await q('INSERT INTO order_items (order_id, product_id, product_name, unit_price, quantity) VALUES ($1, $2, $3, $4, $5)', [
        id, l.product.id, l.product.name, l.product.price, l.quantity,
      ]);
    }
    const events = [
      { kind: 'pending', person: p.name, at: placed },
      ...Array.from({ length: noAnswer }, (_, i) => ({ kind: 'no_answer', person: DEMO_LOGINS.owner.name, at: placed + (i + 1) * 2 * HOUR })),
      ...PATH[status].map((kind) => ({ kind, person: DEMO_LOGINS.owner.name, at: placed + HOURS_AFTER[kind]! * HOUR })),
    ];
    for (const e of events) await q('INSERT INTO order_events (order_id, kind, person, at) VALUES ($1, $2, $3, $4)', [id, e.kind, e.person, new Date(e.at)]);
  }
}

// The first visit of each day, in Bangladesh time, starts with a fresh demo.
let freshFor = '';
export async function refreshDemo(now = new Date()) {
  const day = `${now.toLocaleDateString('en-CA', { timeZone: 'Asia/Dhaka' })} v${VERSION}`;
  if (process.env.DEMO !== 'on' || freshFor === day) return;
  await transaction(async (q) => {
    await q('SELECT pg_advisory_xact_lock(2041)'); // two servers may wake up at the same moment
    const [saved] = await q("SELECT value FROM app_settings WHERE key = 'demo_day'");
    if (saved?.value === day) return;
    await replaceDemo(q, now.getTime());
    await q("INSERT INTO app_settings (key, value) VALUES ('demo_day', $1) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value", [day]);
  });
  freshFor = day;
}
