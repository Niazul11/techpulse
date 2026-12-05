import { Router } from 'express';
import { query, queryOne } from '../db.js';

// Column names are snake_case in the database; the app uses the same shape as the Product type.
const PRODUCT_COLUMNS = 'id, name, brand, category, price, mrp, images, stock, warranty, description, specs';

export const productsRouter = Router();

productsRouter.get('/', async (_req, res) => {
  res.json(await query(`SELECT ${PRODUCT_COLUMNS} FROM products ORDER BY sort_order, name`));
});

productsRouter.get('/:id', async (req, res) => {
  const product = await queryOne(`SELECT ${PRODUCT_COLUMNS} FROM products WHERE id = $1`, [req.params.id]);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  res.json(product);
});
