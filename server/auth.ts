import { Router, Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { queryOne } from './db.js';

export interface Customer {
  id: number;
  name: string;
  email: string;
}

export interface AuthRequest extends Request {
  customer?: Customer;
}

function jwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error('JWT_SECRET is not set');
  return secret;
}

function signIn(res: Response, customer: Customer, status = 200) {
  const token = jwt.sign(customer, jwtSecret(), { expiresIn: '7d' });
  res.status(status).json({ token, customer });
}

export const authRouter = Router();

authRouter.post('/register', async (req: Request, res: Response) => {
  const name = String(req.body?.name ?? '').trim();
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  const password = String(req.body?.password ?? '');

  if (!name) return res.status(400).json({ error: 'Please enter your name' });
  if (!/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ error: 'Email address is not valid' });
  if (password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters' });

  const taken = await queryOne('SELECT id FROM customers WHERE email = $1', [email]);
  if (taken) return res.status(409).json({ error: 'An account with this email already exists' });

  const hash = await bcrypt.hash(password, 10);
  const customer = await queryOne<Customer>(
    'INSERT INTO customers (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, name, email',
    [name, email, hash],
  );
  signIn(res, customer!, 201);
});

authRouter.post('/login', async (req: Request, res: Response) => {
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  const password = String(req.body?.password ?? '');
  if (!email || !password) return res.status(400).json({ error: 'Email and password are required' });

  const row = await queryOne('SELECT id, name, email, password_hash FROM customers WHERE email = $1', [email]);
  const valid = row && (await bcrypt.compare(password, row.password_hash));
  if (!valid) return res.status(401).json({ error: 'Wrong email or password' });

  signIn(res, { id: row.id, name: row.name, email: row.email });
});

authRouter.get('/me', requireLogin, (req: AuthRequest, res: Response) => {
  res.json({ customer: req.customer });
});

// Reads the "Authorization: Bearer <token>" header and rejects the request if it is missing or invalid.
export function requireLogin(req: AuthRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization ?? '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) return res.status(401).json({ error: 'Please sign in' });

  try {
    const { id, name, email } = jwt.verify(token, jwtSecret()) as Customer;
    req.customer = { id, name, email };
    next();
  } catch {
    res.status(401).json({ error: 'Session expired, please sign in again' });
  }
}
