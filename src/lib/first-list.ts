// The server can need a few seconds when nobody has visited for a while. Until its answer is here, the shop shows
// the list from the last visit, or the starting catalogue on a first visit. Prices and stock are then replaced by
// the current ones, and an order always uses the prices of the server.
import { SAMPLE_PRODUCTS } from '../../server/products';
import type { Product } from '../types';

const KEY = 'techpulse-products';

export function parseList(saved: string | null): Product[] | null {
  try {
    const list = JSON.parse(saved ?? 'null');
    const ok = Array.isArray(list) && list.length > 0 && list.every((p) => typeof p?.id === 'string' && typeof p.price === 'number' && Array.isArray(p.images));
    return ok ? list : null;
  } catch {
    return null;
  }
}

export const firstList = () => parseList(localStorage.getItem(KEY)) ?? SAMPLE_PRODUCTS;

export function rememberList(list: Product[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    // The browser's storage is full or switched off. The shop works without it.
  }
}
