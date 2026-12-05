import type { Category } from '../types';

export const CATEGORIES: { slug: Category; name: string }[] = [
  { slug: 'smartphones', name: 'Smartphones' },
  { slug: 'laptops', name: 'Laptops' },
  { slug: 'pc-components', name: 'PC Components' },
  { slug: 'monitors', name: 'Monitors' },
  { slug: 'audio', name: 'Audio' },
  { slug: 'wearables', name: 'Wearables' },
  { slug: 'accessories', name: 'Accessories' },
];

// Delivery charge in BDT
export const DELIVERY_FEE = { dhaka: 80, outside: 150 };

export const DIVISIONS = ['Dhaka', 'Chattogram', 'Rajshahi', 'Khulna', 'Barishal', 'Sylhet', 'Rangpur', 'Mymensingh'];
