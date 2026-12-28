import type { Product } from '../types';
import { CATEGORIES } from '../data/categories';

// Every word must be found in the name, brand or category. Names that start with the text come first.
export function searchProducts(products: Product[], text: string) {
  const words = text.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return products;
  const categoryName = new Map(CATEGORIES.map((c) => [c.slug, c.name.toLowerCase()]));
  const matches = products.filter((p) => {
    const all = `${p.name} ${p.brand} ${categoryName.get(p.category)}`.toLowerCase();
    return words.every((w) => all.includes(w));
  });
  const first = (p: Product) => (p.name.toLowerCase().split(/[\s(]+/).some((w) => w.startsWith(words[0])) ? 0 : 1);
  return matches.sort((a, b) => first(a) - first(b));
}
