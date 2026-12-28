import { Router, Response } from 'express';
import { query, transaction } from '../db.js';
import { RequestError } from '../errors.js';
import { AuthRequest } from '../auth.js';
import { addEvent, moveOrder, orderId } from '../order-steps.js';
import { moveStock } from '../stock.js';
import { DELIVERY_FEE } from '../../src/data/categories.js';

const MAX_QUANTITY = 1000;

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
  // The customer sees when each step happened, but not who in the shop did it.
  const events = await query("SELECT order_id, kind, at FROM order_events WHERE order_id = ANY($1) AND kind <> 'no_answer' ORDER BY id", [orders.map((o) => o.id)]);
  const of = (rows: any[], id: number) => rows.filter((r) => r.order_id === id).map(({ order_id, ...row }) => row);
  res.json(orders.map((o) => ({ ...o, items: of(items, o.id), events: of(events, o.id) })));
});

// Places an order. Prices come from the database, not from the browser, and stock is checked and reduced
// inside one transaction so two customers cannot buy the last item at the same time.
ordersRouter.post('/', async (req: AuthRequest, res: Response) => {
  const { fullName, phone, address, district, division, deliveryZone } = req.body ?? {};
  const items: OrderLine[] = Array.isArray(req.body?.items) ? req.body.items : [];

  if (items.length === 0) return res.status(400).json({ error: 'Your cart is empty' });
  if (items.some((i) => typeof i?.productId !== 'string' || !Number.isInteger(i.quantity) || i.quantity < 1)) {
    return res.status(400).json({ error: 'Each item needs a product and a quantity of at least 1' });
  }
  if (items.some((i) => i.quantity > MAX_QUANTITY)) return res.status(400).json({ error: 'That quantity is too large' });
  if (new Set(items.map((i) => i.productId)).size !== items.length) return res.status(400).json({ error: 'Each product should appear once' });
  if (![fullName, address, district, division].every((v) => typeof v === 'string' && v.trim())) {
    return res.status(400).json({ error: 'Please fill in your name and full address' });
  }
  if (!/^01\d{9}$/.test(String(phone ?? '').replace(/\D/g, '').slice(-11))) {
    return res.status(400).json({ error: 'Please enter a valid Bangladeshi mobile number' });
  }
  if (deliveryZone !== 'dhaka' && deliveryZone !== 'outside') return res.status(400).json({ error: 'Please choose a delivery area' });

  const deliveryFee = DELIVERY_FEE[deliveryZone as 'dhaka' | 'outside'];
  const customer = req.customer!;
  // Everyone who tries the demo shares one account, so real names and addresses are never kept there.
  const to = customer.demo
    ? { fullName: customer.name, phone: '01700000001', address: 'House 12, Road 5, Dhanmondi', district: 'Dhaka', division }
    : { fullName: fullName.trim(), phone, address: address.trim(), district: district.trim(), division };

  const order = await transaction(async (q) => {
    const [{ id }] = await q(
      `INSERT INTO orders (customer_id, customer_name, phone, address, district, division, delivery_zone, subtotal, delivery_fee, total)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 0, $8, 0) RETURNING id`,
      [customer.id, to.fullName, to.phone, to.address, to.district, to.division, deliveryZone, deliveryFee],
    );
    // Takes the pieces off the shelf, or stops here and undoes everything when there are not enough.
    const products = await moveStock(q, items.map((i) => ({ productId: i.productId, change: -i.quantity })), {
      reason: 'sold', person: to.fullName, orderId: id,
    });
    let subtotal = 0;
    for (const { id: productId, name, price } of products) {
      const quantity = items.find((i) => i.productId === productId)!.quantity;
      subtotal += price * quantity;
      await q(
        'INSERT INTO order_items (order_id, product_id, product_name, unit_price, quantity) VALUES ($1, $2, $3, $4, $5)',
        [id, productId, name, price, quantity],
      );
    }
    const total = subtotal + deliveryFee;
    await q('UPDATE orders SET subtotal = $2, total = $3 WHERE id = $1', [id, subtotal, total]);
    await addEvent(q, id, 'pending', to.fullName);
    return { id, total };
  });
  res.status(201).json(order);
});

// Cancels an order that has not been packed yet and puts its items back in stock.
ordersRouter.post('/:id/cancel', async (req: AuthRequest, res: Response) => {
  const id = orderId(req.params.id);
  await transaction(async (q) => {
    // The lock makes a second click wait, so the stock cannot be returned twice.
    const [order] = await q('SELECT id, status FROM orders WHERE id = $1 AND customer_id = $2 FOR UPDATE', [id, req.customer!.id]);
    if (!order) throw new RequestError(404, 'Order not found');
    if (order.status !== 'pending' && order.status !== 'confirmed') throw new RequestError(409, 'This order can no longer be cancelled');
    await moveOrder(q, order, 'cancelled', req.customer!.name);
  });
  res.json({ status: 'cancelled' });
});

interface OrderLine {
  productId: string;
  quantity: number;
}
