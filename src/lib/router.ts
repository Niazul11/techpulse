// A small hash router, so every page has its own link and the browser back button works.
import { useEffect, useState } from 'react';
import type { Category } from '../types';

export type Route =
  | { name: 'shop'; category?: Category }
  | { name: 'product'; id: string }
  | { name: 'wishlist' }
  | { name: 'orders' }
  | { name: 'checkout' };

export const links = {
  shop: '#/',
  category: (slug: Category) => `#/c/${slug}`,
  product: (id: string) => `#/product/${encodeURIComponent(id)}`,
  wishlist: '#/wishlist',
  orders: '#/orders',
  checkout: '#/checkout',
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
  const [page, param] = hash.replace(/^#\/?/, '').split('/');
  if (page === 'product' && param) return { name: 'product', id: decode(param) };
  if (page === 'c' && param) return { name: 'shop', category: param as Category };
  if (page === 'wishlist' || page === 'orders' || page === 'checkout') return { name: page };
  return { name: 'shop' };
}

export function navigate(link: string) {
  window.location.hash = link;
}

export function useRoute() {
  const [route, setRoute] = useState<Route>(() => parse(window.location.hash));

  useEffect(() => {
    const onChange = () => {
      setRoute(parse(window.location.hash));
      window.scrollTo({ top: 0 });
      // Move keyboard and screen reader focus to the new page's heading.
      requestAnimationFrame(() => document.getElementById('page-title')?.focus({ preventScroll: true }));
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);

  return route;
}
