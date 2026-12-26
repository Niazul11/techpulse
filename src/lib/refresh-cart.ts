import type { CartItem, Product } from '../types';

// The cart is saved in the browser, so its prices and stock can be days old. This brings every item up to date
// with the shop's current products: new price, no more than the stock left, and sold-out items removed.
export function refreshCart(items: CartItem[], products: Product[]): { items: CartItem[]; changed: boolean } {
  const current = new Map(products.map((p) => [p.id, p]));
  let changed = false;
  const next = items.flatMap((item) => {
    const product = current.get(item.product.id);
    const quantity = Math.min(item.quantity, product?.stock ?? 0);
    if (quantity !== item.quantity || product?.price !== item.product.price) changed = true;
    return product && quantity > 0 ? [{ product, quantity }] : [];
  });
  return { items: next, changed };
}

// Reads the saved cart and ignores anything that is not a cart item.
export function parseCart(saved: string | null): CartItem[] {
  try {
    const list = JSON.parse(saved ?? '[]');
    if (!Array.isArray(list)) return [];
    return list.filter((i) => typeof i?.product?.id === 'string' && Number.isInteger(i.quantity) && i.quantity > 0);
  } catch {
    return [];
  }
}
