// The budget slider. Prices run from a few thousand to a few lakh taka, so the slider moves in
// equal percentages, not equal amounts: that leaves room to be exact with the cheaper products.
import type { Product } from '../types';

const STEPS = 100;

const roundTo = (amount: number, up = false) => {
  const unit = amount < 20_000 ? 500 : amount < 100_000 ? 1_000 : 5_000;
  return (up ? Math.ceil(amount / unit) : Math.round(amount / unit)) * unit;
};

export function priceRange(products: Product[]) {
  const prices = products.map((p) => p.price);
  if (prices.length === 0) return { min: 0, max: 0 };
  return { min: roundTo(Math.min(...prices), true), max: roundTo(Math.max(...prices), true) };
}

export function amountAt(step: number, { min, max }: { min: number; max: number }) {
  if (step >= STEPS || min === 0) return max;
  return Math.min(max, Math.max(min, roundTo(min * (max / min) ** (step / STEPS))));
}

export function stepOf(amount: number, { min, max }: { min: number; max: number }) {
  if (amount >= max || max <= min) return STEPS;
  return Math.max(0, Math.round((Math.log(amount / min) / Math.log(max / min)) * STEPS));
}

// The best product for the money is taken to be the dearest one that fits and is in stock.
export const bestWithin = (products: Product[], budget: number, count: number) =>
  products
    .filter((p) => p.stock > 0 && p.price <= budget)
    .sort((a, b) => b.price - a.price)
    .slice(0, count);
