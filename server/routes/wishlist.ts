import { Router, Response } from 'express';
import { query } from '../db.js';
import { AuthRequest } from '../auth.js';

// Each customer only ever sees and changes their own wishlist (customer id comes from the token).
export const wishlistRouter = Router();

wishlistRouter.get('/', async (req: AuthRequest, res: Response) => {
  const rows = await query<{ product_id: string }>(
    'SELECT product_id FROM wishlist_items WHERE customer_id = $1 ORDER BY added_at DESC',
    [req.customer!.id],
  );
  res.json(rows.map((r) => r.product_id));
});

wishlistRouter.put('/:productId', async (req: AuthRequest, res: Response) => {
  const product = await query('SELECT id FROM products WHERE id = $1', [req.params.productId]);
  if (product.length === 0) return res.status(404).json({ error: 'Product not found' });

  await query('INSERT INTO wishlist_items (customer_id, product_id) VALUES ($1, $2) ON CONFLICT DO NOTHING', [
    req.customer!.id,
    req.params.productId,
  ]);
  res.json({ saved: true });
});

wishlistRouter.delete('/:productId', async (req: AuthRequest, res: Response) => {
  await query('DELETE FROM wishlist_items WHERE customer_id = $1 AND product_id = $2', [req.customer!.id, req.params.productId]);
  res.json({ saved: false });
});
