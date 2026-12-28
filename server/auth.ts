import { Router, Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { queryOne } from './db.js';
import { addFailure, clearFailures, tooManyFailures } from './limit.js';

export interface Customer {
  id: number;
  name: string;
  email: string;
  role: 'customer' | 'owner';
  demo: boolean;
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

// Checked when the email is unknown, so the answer takes the same time as for a wrong password
// and does not reveal which emails have an account.
const NO_USER_HASH = bcrypt.hashSync('no such user', 10);

export const authRouter = Router();

authRouter.post('/register', async (req: Request, res: Response) => {
  const name = String(req.body?.name ?? '').trim();
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  const password = String(req.body?.password ?? '');

  if (!name) return res.status(400).json({ error: 'Please enter your name' });
  if (!/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ error: 'Email address is not valid' });
  if (password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters' });

  const hash = await bcrypt.hash(password, 10);
  const customer = await queryOne<Customer>(
    'INSERT INTO customers (name, email, password_hash) VALUES ($1, $2, $3) ON CONFLICT (email) DO NOTHING RETURNING id, name, email, role, demo',
    [name, email, hash],
  );
  // No row back means the email is already used.
  if (!customer) return res.status(409).json({ error: 'An account with this email already exists' });
  signIn(res, customer, 201);
});

authRouter.post('/login', async (req: Request, res: Response) => {
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  const password = String(req.body?.password ?? '');
  if (!email || !password) return res.status(400).json({ error: 'Email and password are required' });

  const attempt = `${req.ip} ${email}`;
  if (tooManyFailures(attempt)) return res.status(429).json({ error: 'Too many wrong passwords. Please try again in 15 minutes.' });

  const row = await queryOne('SELECT id, name, email, role, demo, password_hash FROM customers WHERE email = $1', [email]);
  const matches = await bcrypt.compare(password, row?.password_hash ?? NO_USER_HASH);
  if (!row || !matches) {
    addFailure(attempt);
    return res.status(401).json({ error: 'Wrong email or password' });
  }
  clearFailures(attempt);

  signIn(res, { id: row.id, name: row.name, email: row.email, role: row.role, demo: row.demo });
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
    const { id, name, email, role = 'customer', demo = false } = jwt.verify(token, jwtSecret()) as Customer;
    req.customer = { id, name, email, role, demo };
    next();
  } catch {
    res.status(401).json({ error: 'Session expired, please sign in again' });
  }
}

// For the shop side. The role is read from the database, so taking it away works at once
// and not only after the 7 days of the token.
export async function requireOwner(req: AuthRequest, res: Response, next: NextFunction) {
  const row = await queryOne<{ role: string }>('SELECT role FROM customers WHERE id = $1', [req.customer!.id]);
  if (row?.role !== 'owner') return res.status(403).json({ error: 'Only the shop owner can open this' });
  next();
}
