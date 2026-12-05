import { Router, Response } from 'express';
import { pool, query } from '../db.js';
import { AuthRequest } from '../auth.js';
import { DELIVERY_FEE } from '../../src/data/categories.js';

export const ordersRouter = Router();

// The signed-in customer's orders with their items, newest first.
ordersRouter.get('/', async (req: AuthRequest, res: Response) => {
  const orders = await query(
    `SELECT id, customer_name AS "customerName", phone, address, district, division,
            delivery_zone AS "deliveryZone", subtotal, delivery_fee AS "deliveryFee", total,
            payment_method AS "paymentMethod", status, created_at AS "createdAt"
     FROM orders WHERE customer_id = $1 ORDER BY created_at DESC`,
    [req.customer!.id],
  );
  if (orders.length === 0) return res.json([]);

  const items = await query(
    `SELECT oi.order_id, oi.product_id AS "productId", oi.product_name AS "name", oi.unit_price AS "unitPrice",
            oi.quantity, p.images[1] AS image
     FROM order_items oi JOIN products p ON p.id = oi.product_id
     WHERE oi.order_id = ANY($1)`,
    [orders.map((o) => o.id)],
  );
  res.json(orders.map((o) => ({ ...o, items: items.filter((i) => i.order_id === o.id).map(({ order_id, ...i }) => i) })));
});

// Places an order. Prices come from the database, not from the browser, and stock is checked and reduced
// inside one transaction so two customers cannot buy the last item at the same time.
ordersRouter.post('/', async (req: AuthRequest, res: Response) => {
  const { fullName, phone, address, district, division, deliveryZone } = req.body ?? {};
  const items: { productId: string; quantity: number }[] = Array.isArray(req.body?.items) ? req.body.items : [];

  if (items.length === 0) return res.status(400).json({ error: 'Your cart is empty' });
  if (items.some((i) => typeof i?.productId !== 'string' || !Number.isInteger(i.quantity) || i.quantity < 1)) {
    return res.status(400).json({ error: 'Each item needs a product and a quantity of at least 1' });
  }
  if (new Set(items.map((i) => i.productId)).size !== items.length) return res.status(400).json({ error: 'Each product should appear once' });
  if (![fullName, address, district, division].every((v) => typeof v === 'string' && v.trim())) {
    return res.status(400).json({ error: 'Please fill in your name and full address' });
  }
  if (!/^01\d{9}$/.test(String(phone ?? '').replace(/\D/g, '').slice(-11))) {
    return res.status(400).json({ error: 'Please enter a valid Bangladeshi mobile number' });
  }
  if (deliveryZone !== 'dhaka' && deliveryZone !== 'outside') return res.status(400).json({ error: 'Please choose a delivery area' });

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    let subtotal = 0;
    const lines: { id: string; name: string; price: number; quantity: number }[] = [];
    // Same order every time, so two orders never wait on each other's rows.
    for (const item of [...items].sort((a, b) => a.productId.localeCompare(b.productId))) {
      // Reduce stock only if enough is left; no row back means it was not.
      const { rows } = await client.query(
        'UPDATE products SET stock = stock - $1 WHERE id = $2 AND stock >= $1 RETURNING id, name, price',
        [item.quantity, item.productId],
      );
      if (rows.length === 0) {
        await client.query('ROLLBACK');
        return res.status(409).json({ error: 'Some items are out of stock or no longer available. Please update your cart.' });
      }
      lines.push({ ...rows[0], quantity: item.quantity });
      subtotal += rows[0].price * item.quantity;
    }

    const deliveryFee = DELIVERY_FEE[deliveryZone as 'dhaka' | 'outside'];
    const { rows } = await client.query(
      `INSERT INTO orders (customer_id, customer_name, phone, address, district, division, delivery_zone, subtotal, delivery_fee, total)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING id`,
      [req.customer!.id, fullName.trim(), phone, address.trim(), district.trim(), division, deliveryZone, subtotal, deliveryFee, subtotal + deliveryFee],
    );
    const orderId = rows[0].id;

    for (const line of lines) {
      await client.query(
        'INSERT INTO order_items (order_id, product_id, product_name, unit_price, quantity) VALUES ($1, $2, $3, $4, $5)',
        [orderId, line.id, line.name, line.price, line.quantity],
      );
    }

    await client.query('COMMIT');
    res.status(201).json({ id: orderId, total: subtotal + deliveryFee });
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
});
