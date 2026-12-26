// The opening panel of the shop: one product at a time, picked from the best deals in three categories.
import { useState } from 'react';
import { ShoppingBag } from 'lucide-react';
import type { Product } from '../types';
import { taka } from '../lib/format';
import { links } from '../lib/router';
import { modelName } from '../lib/versions';
import { discountPercent, ProductImage } from './ui';

export function pickSpotlight(products: Product[]): Product[] {
  return (['smartphones', 'laptops', 'audio'] as const)
    .map((category) =>
      products
        .filter((p) => p.category === category && p.stock > 0)
        .sort((a, b) => discountPercent(b) - discountPercent(a))[0],
    )
    .filter(Boolean);
}

export default function Spotlight({ picks, onAdd }: { picks: Product[]; onAdd: (p: Product) => void }) {
  const [index, setIndex] = useState(0);
  const product = picks[index];
  if (!product) return null;

  const specs = Object.values(product.specs ?? {}).filter(Boolean).slice(0, 3) as string[];
  const saving = product.mrp && product.mrp > product.price ? product.mrp - product.price : 0;

  return (
    <section aria-labelledby="spotlight-title" className="relative overflow-hidden rounded-3xl bg-night text-night-ink">
      <svg className="pointer-events-none absolute inset-x-0 bottom-28 h-24 w-full opacity-60 md:bottom-24" viewBox="0 0 1200 100" preserveAspectRatio="none" aria-hidden>
        <polyline
          className="pulse-line"
          points="0,60 380,60 410,60 430,20 455,92 478,38 496,60 700,60 720,60 735,40 752,74 768,60 1200,60"
          fill="none"
          stroke="var(--tp-spark)"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      <div className="relative grid items-center gap-8 p-6 sm:p-10 md:grid-cols-[1.2fr_1fr] lg:px-14">
        {/* A new key starts the entrance again when another product is chosen. */}
        <div key={product.id} className="rise">
          <p className="text-sm font-medium text-night-muted">Best price this week</p>
          <h2 id="spotlight-title" className="mt-3 max-w-xl text-3xl leading-[1.05] font-bold sm:text-5xl">
            {modelName(product)}
          </h2>
          {specs.length > 0 && (
            <ul className="mt-5 flex flex-wrap gap-2" aria-label="Key specs">
              {specs.map((s) => (
                <li key={s} className="rounded-lg bg-night-raised px-2.5 py-1 text-sm">
                  {s}
                </li>
              ))}
            </ul>
          )}

          <div className="mt-6 flex flex-wrap items-end gap-x-4 gap-y-1">
            <p className="font-display text-4xl font-bold">{taka(product.price)}</p>
            {saving > 0 && <p className="pb-1 text-sm text-spark">You save {taka(saving)}</p>}
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button onClick={() => onAdd(product)} className="inline-flex items-center gap-2 rounded-[10px] bg-spark px-5 py-3 text-sm font-bold text-on-spark hover:brightness-95">
              <ShoppingBag size={17} aria-hidden /> Add to cart
            </button>
            <a href={links.product(product.id)} data-plain className="inline-flex items-center rounded-[10px] border border-night-muted/50 px-5 py-3 text-sm font-semibold hover:bg-night-raised">
              See details
            </a>
          </div>
        </div>

        <ProductImage key={`${product.id}-picture`} src={product.images?.[0]} alt={product.name} productId={product.id} className="arrive aspect-[4/3] w-full rounded-2xl md:aspect-[5/4]" />
      </div>

      {picks.length > 1 && (
        <div className="relative grid border-t border-night-raised sm:grid-cols-3" role="group" aria-label="Choose a product to show">
          {picks.map((p, i) => (
            <button
              key={p.id}
              onClick={() => setIndex(i)}
              aria-pressed={i === index}
              className={`flex items-center gap-3 px-6 py-4 text-left sm:px-8 ${i === index ? 'bg-night-raised' : 'hover:bg-night-raised/60'}`}
            >
              <ProductImage src={p.images?.[0]} alt="" className="h-11 w-11 shrink-0 rounded-lg" />
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold">{modelName(p)}</span>
                <span className="text-xs text-night-muted">{taka(p.price)}</span>
              </span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
