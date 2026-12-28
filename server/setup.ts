// Creates the tables if they do not exist and adds the starting products when the shop is empty.
// Runs automatically on the first API request, or by hand with: npm run db:setup
import { pathToFileURL } from 'node:url';
import { pool, queryOne } from './db.js';
import { SAMPLE_PRODUCTS } from './products.js';

// Raise this number when the starting catalogue changes, so existing shops get the new pictures.
const CATALOGUE_VERSION = '3';

const TABLES = `
CREATE TABLE IF NOT EXISTS app_settings (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS customers (
  id            SERIAL PRIMARY KEY,
  name          TEXT NOT NULL,
  email         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS products (
  id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  brand       TEXT NOT NULL,
  category    TEXT NOT NULL,
  price       INTEGER NOT NULL CHECK (price >= 0),
  mrp         INTEGER,
  images      TEXT[] NOT NULL DEFAULT '{}',
  stock       INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  warranty    TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  specs       JSONB NOT NULL DEFAULT '{}',
  sort_order  INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS wishlist_items (
  customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  product_id  TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  added_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (customer_id, product_id)
);

CREATE TABLE IF NOT EXISTS orders (
  id             SERIAL PRIMARY KEY,
  customer_id    INTEGER NOT NULL REFERENCES customers(id),
  customer_name  TEXT NOT NULL,
  phone          TEXT NOT NULL,
  address        TEXT NOT NULL,
  district       TEXT NOT NULL,
  division       TEXT NOT NULL,
  delivery_zone  TEXT NOT NULL CHECK (delivery_zone IN ('dhaka', 'outside')),
  subtotal       INTEGER NOT NULL,
  delivery_fee   INTEGER NOT NULL,
  total          INTEGER NOT NULL,
  payment_method TEXT NOT NULL DEFAULT 'cod',
  status         TEXT NOT NULL DEFAULT 'pending',
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS order_items (
  order_id     INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id   TEXT NOT NULL REFERENCES products(id),
  product_name TEXT NOT NULL,
  unit_price   INTEGER NOT NULL,
  quantity     INTEGER NOT NULL CHECK (quantity > 0),
  PRIMARY KEY (order_id, product_id)
);

-- "owner" may open the shop side. A demo account only ever sees demo orders, see demo.ts.
ALTER TABLE customers ADD COLUMN IF NOT EXISTS role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'owner'));
ALTER TABLE customers ADD COLUMN IF NOT EXISTS demo BOOLEAN NOT NULL DEFAULT false;

-- What happened to an order, and when.
CREATE TABLE IF NOT EXISTS order_events (
  id       SERIAL PRIMARY KEY,
  order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  kind     TEXT NOT NULL,
  person   TEXT NOT NULL,
  at       TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS order_events_order ON order_events (order_id, id);

-- Every change of stock or price: how much, why and by whom.
CREATE TABLE IF NOT EXISTS product_changes (
  id         SERIAL PRIMARY KEY,
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  kind       TEXT NOT NULL CHECK (kind IN ('stock', 'price')),
  change     INTEGER NOT NULL,
  now        INTEGER NOT NULL,
  reason     TEXT NOT NULL,
  person     TEXT NOT NULL,
  order_id   INTEGER REFERENCES orders(id) ON DELETE SET NULL,
  at         TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS product_changes_product ON product_changes (product_id, id);
`;

export async function setupDatabase() {
  await pool.query(TABLES);

  const saved = await queryOne<{ value: string }>("SELECT value FROM app_settings WHERE key = 'catalogue_version'");
  if (saved?.value === CATALOGUE_VERSION) return;

  const existing = await queryOne<{ count: string }>('SELECT COUNT(*) AS count FROM products');
  if (Number(existing?.count) === 0) {
    for (const [index, p] of SAMPLE_PRODUCTS.entries()) {
      await pool.query(
        `INSERT INTO products (id, name, brand, category, price, mrp, images, stock, warranty, description, specs, sort_order)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
        [p.id, p.name, p.brand, p.category, p.price, p.mrp ?? null, p.images, p.stock, p.warranty, p.description, p.specs, index],
      );
    }
    console.log(`Added ${SAMPLE_PRODUCTS.length} products`);
  } else {
    // The shop already has products: only refresh the pictures, so stock and orders are not touched.
    await pool.query(
      `UPDATE products SET images = ARRAY[new.picture]
       FROM unnest($1::text[], $2::text[]) AS new(id, picture) WHERE products.id = new.id`,
      [SAMPLE_PRODUCTS.map((p) => p.id), SAMPLE_PRODUCTS.map((p) => p.images[0])],
    );
  }

  await pool.query(
    `INSERT INTO app_settings (key, value) VALUES ('catalogue_version', $1)
     ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`,
    [CATALOGUE_VERSION],
  );
}

// Only the first request waits for the setup; later requests reuse the finished promise.
let ready: Promise<void> | null = null;
export function ensureDatabase() {
  ready ??= setupDatabase().catch((err) => {
    ready = null; // try again on the next request
    throw err;
  });
  return ready;
}

// Allow running this file directly: npm run db:setup
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  await setupDatabase();
  await pool.end();
  console.log('Database is ready');
}
