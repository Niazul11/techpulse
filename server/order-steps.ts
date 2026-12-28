// The steps of an order, and the only place where its status changes.
import type { Query } from './db.js';
import { RequestError } from './errors.js';
import { moveStock } from './stock.js';

export type Status = 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'returned';

// Which step can follow which. Almost all orders are paid on delivery, so the shop calls the customer
// before packing, and an order that is refused at the door comes back as "returned".
export const NEXT: Record<Status, Status[]> = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['processing', 'cancelled'],
  processing: ['shipped', 'cancelled'],
  shipped: ['delivered', 'returned'],
  delivered: [],
  cancelled: [],
  returned: [],
};

export const addEvent = (q: Query, orderId: number, kind: Status | 'no_answer', person: string) =>
  q('INSERT INTO order_events (order_id, kind, person) VALUES ($1, $2, $3)', [orderId, kind, person]);

export function orderId(text: unknown) {
  if (!/^\d{1,9}$/.test(String(text))) throw new RequestError(404, 'Order not found');
  return Number(text);
}

// The caller must have locked the order's row, so two people cannot move the same order at once.
export async function moveOrder(q: Query, order: { id: number; status: Status }, to: Status, person: string) {
  if (!NEXT[order.status]?.includes(to)) throw new RequestError(409, 'This order has already moved on. Please refresh the page.');

  // Pieces that will not reach the customer go back on the shelf.
  if (to === 'cancelled' || to === 'returned') {
    const items = await q<{ productId: string; quantity: number }>(
      'SELECT product_id AS "productId", quantity FROM order_items WHERE order_id = $1',
      [order.id],
    );
    await moveStock(q, items.map((i) => ({ productId: i.productId, change: i.quantity })), { reason: to, person, orderId: order.id });
  }
  await q('UPDATE orders SET status = $2 WHERE id = $1', [order.id, to]);
  await addEvent(q, order.id, to, person);
}
