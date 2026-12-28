import express, { NextFunction, Request, Response } from 'express';
import { query } from './db.js';
import { RequestError } from './errors.js';
import { ensureDatabase } from './setup.js';
import { authRouter, requireLogin, requireOwner } from './auth.js';
import { productsRouter } from './routes/products.js';
import { wishlistRouter } from './routes/wishlist.js';
import { ordersRouter } from './routes/orders.js';
import { ownerRouter } from './routes/owner.js';
import { refreshDemo } from './demo.js';

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1); // one proxy (Vercel) sits in front, so req.ip is the visitor's address
app.use(express.json());

// Make sure the tables exist before any API request runs.
app.use('/api', async (_req, _res, next) => {
  await ensureDatabase();
  await refreshDemo();
  next();
});

// Quick check that the server and database are up.
app.get('/api/health', async (_req, res) => {
  await query('SELECT 1');
  res.json({ ok: true });
});

// Open to everyone.
app.use('/api/auth', authRouter);
app.use('/api/products', productsRouter);

// Needs a signed-in customer.
app.use('/api/wishlist', requireLogin, wishlistRouter);
app.use('/api/orders', requireLogin, ordersRouter);

// Needs the shop owner.
app.use('/api/owner', requireLogin, requireOwner, ownerRouter);

app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found' }));

// Unexpected errors: log them and send a short message.
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof RequestError) return res.status(err.status).json({ error: err.message });
  // The request itself was wrong (for example broken JSON), so this is not a server error.
  const status = (err as { status?: number }).status;
  if (status && status >= 400 && status < 500) return res.status(status).json({ error: 'The request could not be read' });
  console.error(err);
  res.status(500).json({ error: 'Something went wrong on the server' });
});

export default app;
