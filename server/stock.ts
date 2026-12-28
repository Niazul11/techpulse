// Every change of stock goes through here, so each one leaves a line that says why.
import type { Query } from './db.js';
import { RequestError } from './errors.js';

interface Move {
  productId: string;
  change: number; // pieces added, or taken away when below zero
}

export async function moveStock(q: Query, moves: Move[], why: { reason: string; person: string; orderId?: number }) {
  const products: { id: string; name: string; price: number; stock: number }[] = [];
  // Same order every time, so two orders never wait on each other's rows.
  for (const { productId, change } of [...moves].sort((a, b) => a.productId.localeCompare(b.productId))) {
    // The change is added to what is there now, so a sale at the same moment is never lost.
    // No row back means there is not enough left.
    const [product] = await q(
      'UPDATE products SET stock = stock + $1 WHERE id = $2 AND stock + $1 >= 0 RETURNING id, name, price, stock',
      [change, productId],
    );
    if (!product) throw new RequestError(409, 'Some items are out of stock or no longer available. Your cart has been updated.');
    await q(
      `INSERT INTO product_changes (product_id, kind, change, now, reason, person, order_id) VALUES ($1, 'stock', $2, $3, $4, $5, $6)`,
      [productId, change, product.stock, why.reason, why.person, why.orderId ?? null],
    );
    products.push(product);
  }
  return products;
}
