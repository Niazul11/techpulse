// Products such as "Galaxy S24 Ultra 5G (12GB/256GB - Titanium Gray)" are one model in several versions.
// The part in the last brackets names the version; everything before it names the model.
import type { Product } from '../types';

const VERSION = /\s*\(([^()]*)\)$/;

export const modelName = (p: Pick<Product, 'name'>) => p.name.replace(VERSION, '');

export const versionName = (p: Pick<Product, 'name'>) => (p.name.match(VERSION)?.[1] ?? p.name).replace(' - ', ', ');

export const versionsOf = (product: Product, products: Product[]) => products.filter((p) => modelName(p) === modelName(product));

export const countVersions = (product: Product, products: Product[]) => versionsOf(product, products).length;

// One product of each category in turn, so the first page shows the whole shop and not only phones.
export function mixCategories(products: Product[]): Product[] {
  const kinds = new Map<string, Product[]>();
  for (const p of products) kinds.set(p.category, [...(kinds.get(p.category) ?? []), p]);
  const rows = Math.max(0, ...[...kinds.values()].map((k) => k.length));
  return Array.from({ length: rows }, (_, i) => [...kinds.values()].flatMap((k) => k[i] ?? [])).flat();
}

// Keeps the first version of each model, or the first one in stock if there is one.
export function onePerModel(products: Product[]): Product[] {
  const models = new Map<string, Product>();
  for (const p of products) {
    const chosen = models.get(modelName(p));
    if (!chosen || (chosen.stock <= 0 && p.stock > 0)) models.set(modelName(p), p);
  }
  return [...models.values()];
}
