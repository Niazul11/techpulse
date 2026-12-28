// A small hash router, so every page has its own link and the browser back button works.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { Category } from '../types';
import { changePage } from './motion';

export type Route =
  | { name: 'shop'; category?: Category; budget?: number; search?: string }
  | { name: 'product'; id: string }
  | { name: 'wishlist' }
  | { name: 'orders' }
  | { name: 'checkout' }
  | { name: 'compare' }
  | { name: 'owner'; page: 'today' | 'orders' | 'products' };

export const links = {
  shop: '#/',
  category: (slug: Category, budget?: number) => `#/c/${slug}${budget ? `/${budget}` : ''}`,
  product: (id: string) => `#/product/${encodeURIComponent(id)}`,
  wishlist: '#/wishlist',
  orders: '#/orders',
  checkout: '#/checkout',
  compare: '#/compare',
  search: (text: string) => `#/search/${encodeURIComponent(text)}`,
  owner: '#/owner',
  ownerOrders: '#/owner/orders',
  ownerProducts: '#/owner/products',
};

// A badly encoded link (such as #/x/%) should open a normal page, not crash the app.
function decode(text: string) {
  try {
    return decodeURIComponent(text);
  } catch {
    return text;
  }
}

function parse(hash: string): Route {
  const [page, param, amount] = hash.replace(/^#\/?/, '').split('/');
  if (page === 'product' && param) return { name: 'product', id: decode(param) };
  if (page === 'c' && param) return { name: 'shop', category: param as Category, budget: Number(amount) > 0 ? Number(amount) : undefined };
  if (page === 'search' && param) return { name: 'shop', search: decode(param) };
  if (page === 'owner') return { name: 'owner', page: param === 'orders' || param === 'products' ? param : 'today' };
  if (page === 'wishlist' || page === 'orders' || page === 'checkout' || page === 'compare') return { name: page };
  return { name: 'shop' };
}

export function navigate(link: string) {
  window.location.hash = link;
}

export function useRoute() {
  const [route, setRoute] = useState<Route>(() => parse(window.location.hash));

  useEffect(() => {
    let shown = parse(window.location.hash);
    const onChange = () => {
      const next = parse(window.location.hash);
      // The product that is being opened or closed; its picture moves between the two pages.
      const product = next.name === 'product' ? next : shown.name === 'product' ? shown : undefined;
      changePage(() => setRoute(next), product?.id);
      shown = next;
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);

  // Start at the top, with keyboard and screen reader focus on the new page's heading.
  const first = useRef(true);
  useLayoutEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    window.scrollTo({ top: 0 });
    document.getElementById('page-title')?.focus({ preventScroll: true });
  }, [route]);

  return route;
}
