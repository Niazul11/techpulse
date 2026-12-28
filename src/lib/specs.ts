import type { Product } from '../types';

// What people ask about first comes first. The database does not keep the order the specs were written in.
const ORDER = [
  'display', 'screenSize', 'resolution', 'refreshRate', 'panelType', 'chipset', 'cpu', 'gpu', 'vram', 'ram', 'storage', 'camera',
  'battery', 'charging', 'anc', 'connectivity', 'clockSpeed', 'memoryType', 'waterResistance', 'ports', 'powerDraw', 'weight', 'architecture',
];
const place = (key: string) => (ORDER.includes(key) ? ORDER.indexOf(key) : ORDER.length);

export const sortSpecs = (keys: string[]) => [...keys].sort((a, b) => place(a) - place(b));

export const specsOf = (product: Product) =>
  sortSpecs(Object.keys(product.specs ?? {}))
    .filter((key) => product.specs[key])
    .map((key) => [key, product.specs[key]!] as const);

// Other models of the same kind, the nearest in price first.
export const nearestInPrice = (product: Product, others: Product[]) =>
  [...others].sort((a, b) => Math.abs(a.price - product.price) - Math.abs(b.price - product.price));
