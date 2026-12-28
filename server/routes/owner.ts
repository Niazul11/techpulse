// The shop side: what to do now, the orders, and stock and prices.
import { Router, Response } from 'express';
import { query, queryOne, transaction } from '../db.js';
import { RequestError } from '../errors.js';
import { AuthRequest } from '../auth.js';
import { addEvent, moveOrder, NEXT, orderId, Status } from '../order-steps.js';
import { moveStock } from '../stock.js';

export const LOW_STOCK = 3;
const STOCK_REASONS = ['delivery', 'damaged', 'counted'];
const MAX_PRICE = 10_000_000;

export const ownerRouter = Router();

// A demo owner works with demo orders and a real owner with real ones, so visitors never see a customer's phone or address.
const MINE = 'JOIN customers c ON c.id = o.customer_id AND c.demo = (SELECT demo FROM customers WHERE id = $1)';
const DAY = "(o.created_at AT TIME ZONE 'Asia/Dhaka')::date";
const TODAY = "(now() AT TIME ZONE 'Asia/Dhaka')::date";
const COUNTS = "o.status NOT IN ('cancelled', 'returned')"; // orders that count as sales

ownerRouter.get('/summary', async (req: AuthRequest, res: Response) => {
  const me = [req.customer!.id];
  const [steps, days, best, low] = await Promise.all([
    query(`SELECT o.status, COUNT(*)::int AS count FROM orders o ${MINE} GROUP BY o.status`, me),
    query(
      `SELECT to_char(d, 'YYYY-MM-DD') AS date, COUNT(s.total)::int AS orders, COALESCE(SUM(s.total), 0)::int AS sales
       FROM generate_series(${TODAY} - 13, ${TODAY}, interval '1 day') d
       LEFT JOIN (SELECT ${DAY} AS day, o.total FROM orders o ${MINE} WHERE ${COUNTS}) s ON s.day = d::date
       GROUP BY d ORDER BY d`,
      me,
    ),
    query(
      `SELECT i.product_id AS id, i.product_name AS name, SUM(i.quantity)::int AS sold FROM order_items i
       JOIN orders o ON o.id = i.order_id ${MINE} WHERE ${COUNTS} AND ${DAY} > ${TODAY} - 14
       GROUP BY 1, 2 ORDER BY sold DESC, name LIMIT 5`,
      me,
    ),
    query('SELECT id, name, stock FROM products WHERE stock <= $1 ORDER BY stock, name', [LOW_STOCK]),
  ]);
  const count = (status: Status) => steps.find((s) => s.status === status)?.count ?? 0;
  const arrived = count('delivered') + count('returned');
  res.json({
    toCall: count('pending'),
    toPack: count('confirmed'),
    toSend: count('processing'),
    onTheWay: count('shipped'),
    refusedPercent: arrived ? Math.round((count('returned') / arrived) * 100) : 0,
    days,
    best,
    low,
  });
});

ownerRouter.get('/orders', async (req: AuthRequest, res: Response) => {
  const orders = await query(
    `SELECT o.id, o.customer_name AS "customerName", o.phone, o.address, o.district, o.division, o.delivery_zone AS "deliveryZone",
            o.subtotal, o.delivery_fee AS "deliveryFee", o.total, o.status, o.created_at AS "createdAt",
            (SELECT json_agg(json_build_object('productId', i.product_id, 'name', i.product_name, 'unitPrice', i.unit_price,
              'quantity', i.quantity, 'image', p.images[1]) ORDER BY i.product_name)
             FROM order_items i JOIN products p ON p.id = i.product_id WHERE i.order_id = o.id) AS items,
            (SELECT COALESCE(json_agg(json_build_object('kind', e.kind, 'person', e.person, 'at', e.at) ORDER BY e.id), '[]')
             FROM order_events e WHERE e.order_id = o.id) AS events
     FROM orders o ${MINE} ORDER BY o.created_at DESC LIMIT 300`,
    [req.customer!.id],
  );
  res.json(orders.map((o) => ({ ...o, next: NEXT[o.status as Status] ?? [] })));
});

// Runs one change on a locked order of this shop.
function change(work: (q: Parameters<Parameters<typeof transaction>[0]>[0], order: { id: number; status: Status }, req: AuthRequest) => Promise<unknown>) {
  return async (req: AuthRequest, res: Response) => {
    const id = orderId(req.params.id);
    await transaction(async (q) => {
      const [order] = await q(`SELECT o.id, o.status FROM orders o ${MINE} WHERE o.id = $2 FOR UPDATE OF o`, [req.customer!.id, id]);
      if (!order) throw new RequestError(404, 'Order not found');
      await work(q, order, req);
    });
    res.json({ ok: true });
  };
}

ownerRouter.post('/orders/:id/status', change((q, order, req) => {
  const to = String(req.body?.status);
  if (!Object.hasOwn(NEXT, to)) throw new RequestError(400, 'Unknown step');
  return moveOrder(q, order, to as Status, req.customer!.name);
}));

// The customer did not pick up. The order stays where it is, but the try is remembered.
ownerRouter.post('/orders/:id/no-answer', change((q, order, req) => {
  if (order.status !== 'pending') throw new RequestError(409, 'This order has already moved on. Please refresh the page.');
  return addEvent(q, order.id, 'no_answer', req.customer!.name);
}));

ownerRouter.post('/products/:id/stock', async (req: AuthRequest, res: Response) => {
  const { change, reason } = req.body ?? {};
  if (!Number.isInteger(change) || change === 0 || Math.abs(change) > 1000) return res.status(400).json({ error: 'Enter how many pieces to add or remove, up to 1,000' });
  if (!STOCK_REASONS.includes(reason)) return res.status(400).json({ error: 'Please choose a reason' });
  const id = String(req.params.id);
  if (!(await queryOne('SELECT 1 FROM products WHERE id = $1', [id]))) return res.status(404).json({ error: 'Product not found' });

  const [product] = await transaction((q) => moveStock(q, [{ productId: id, change }], { reason, person: req.customer!.name })).catch((err) => {
    throw err instanceof RequestError ? new RequestError(409, 'There are not that many pieces left') : err;
  });
  res.json({ stock: product.stock });
});

ownerRouter.put('/products/:id/price', async (req: AuthRequest, res: Response) => {
  const { price } = req.body ?? {};
  if (!Number.isInteger(price) || price < 1 || price > MAX_PRICE) return res.status(400).json({ error: 'Enter a price in whole taka' });
  await transaction(async (q) => {
    const [old] = await q('SELECT price FROM products WHERE id = $1 FOR UPDATE', [req.params.id]);
    if (!old) throw new RequestError(404, 'Product not found');
    if (old.price === price) return;
    await q('UPDATE products SET price = $2 WHERE id = $1', [req.params.id, price]);
    await q(
      "INSERT INTO product_changes (product_id, kind, change, now, reason, person) VALUES ($1, 'price', $2, $3, 'new price', $4)",
      [req.params.id, price - old.price, price, req.customer!.name],
    );
  });
  res.json({ price });
});

// Why the stock or price is what it is. Names of buyers are left out: a demo owner must not see real ones.
ownerRouter.get('/products/:id/changes', async (req, res) => {
  res.json(
    await query(
      `SELECT kind, change, now, reason, CASE WHEN reason NOT IN ('sold', 'cancelled', 'returned') THEN person END AS person, at
       FROM product_changes WHERE product_id = $1 ORDER BY id DESC LIMIT 50`,
      [req.params.id],
    ),
  );
});
