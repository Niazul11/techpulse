// The top of the shop: a slider to say what you can spend and see the best products that fit.
import { useMemo, useState } from 'react';
import type { Category, Product } from '../types';
import { bestWithin, priceRange } from '../lib/budget';
import { taka } from '../lib/format';
import { links } from '../lib/router';
import { modelName, onePerModel } from '../lib/versions';
import BudgetSlider from './BudgetSlider';
import { ProductImage } from './ui';

const KINDS: { slug: Category; name: string; start: number }[] = [
  { slug: 'smartphones', name: 'Phones', start: 25_000 },
  { slug: 'laptops', name: 'Laptops', start: 65_000 },
  { slug: 'monitors', name: 'Monitors', start: 38_000 },
  { slug: 'audio', name: 'Audio', start: 10_000 },
  { slug: 'wearables', name: 'Watches', start: 10_000 },
];

export default function BudgetFinder({ products }: { products: Product[] }) {
  const [kind, setKind] = useState(KINDS[0]);
  const [budget, setBudget] = useState(kind.start);

  const list = useMemo(() => products.filter((p) => p.category === kind.slug), [products, kind]);
  const range = useMemo(() => priceRange(list), [list]);
  // One card per model: with several colours of one phone, the dearest that fits stands for it.
  // With fewer than three that fit, the next ones up fill the row and say how much more they cost.
  const picks = useMemo(() => {
    const fits = bestWithin(onePerModel(bestWithin(list, budget, list.length)), budget, 3);
    const names = fits.map(modelName);
    const above = onePerModel(list.filter((p) => p.stock > 0 && p.price > budget).sort((a, b) => a.price - b.price)).filter((p) => !names.includes(modelName(p)));
    // A little over the budget is worth showing; twice the budget is not, unless nothing else fits.
    const near = above.filter((p, i) => p.price <= budget * 1.3 || (fits.length === 0 && i === 0));
    return [...fits, ...near.slice(0, 3 - fits.length)];
  }, [list, budget]);
  const fitting = useMemo(() => onePerModel(list.filter((p) => p.price <= budget)).length, [list, budget]);
  if (range.max === 0) return null;

  return (
    <section aria-labelledby="budget-title" className="bg-night text-night-ink [--budget-rest:var(--tp-night-raised)]">
      <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)] items-center gap-8 px-4 py-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16">
        <div>
          <h1 id="budget-title" className="text-3xl leading-[1.1] font-bold text-balance sm:text-[2.6rem]">
            Choose your budget, see what fits.
          </h1>
          <p className="mt-2 text-night-muted">Pay in cash when it reaches your door.</p>

          <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="What are you looking for?">
            {KINDS.map((k) => (
              <button
                key={k.slug}
                aria-pressed={k === kind}
                onClick={() => {
                  setKind(k);
                  setBudget(k.start);
                }}
                className={`rounded-lg border px-3.5 py-2 text-sm font-semibold ${k === kind ? 'border-night-ink bg-night-ink text-[#16181b]' : 'border-night-muted/40 hover:border-night-ink'}`}
              >
                {k.name}
              </button>
            ))}
          </div>

          <p className="mt-5 flex max-w-xl items-baseline gap-3">
            <span className="text-sm text-night-muted">My budget</span>
            <span className="font-display text-2xl font-bold tabular-nums">{taka(budget)}</span>
            {fitting > 0 && (
              <a href={links.category(kind.slug, budget)} className="ml-auto text-sm font-semibold text-signal tabular-nums underline-offset-4 hover:underline">
                {fitting === 1 ? 'See the one that fits' : `See all ${fitting} that fit`}
              </a>
            )}
          </p>
          <div className="max-w-xl">
            <BudgetSlider value={budget} range={range} onChange={setBudget} label={`Your budget for ${kind.name.toLowerCase()}`} />
          </div>
        </div>

        <div>
          <ul className="space-y-1.5 lg:min-h-[16.5rem]" aria-live="polite">
            {picks.map((p, i) => (
              <li key={p.id} className="rise-fast">
                <a href={links.product(p.id)} data-plain className="group flex items-center gap-3 sm:gap-4 rounded-xl p-1.5 pr-4 hover:bg-night-raised">
                  <span className="h-[4.5rem] w-[4.5rem] shrink-0 overflow-hidden rounded-lg">
                    <ProductImage src={p.images?.[0]} alt="" productId={`best-${p.id}`} className="h-full w-full transition-transform duration-300 group-hover:scale-[1.06]" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="line-clamp-2 leading-snug font-semibold sm:line-clamp-1">{modelName(p)}</span>
                    <span className="text-sm text-night-muted">
                      {p.price > budget ? `${taka(p.price - budget)} over your budget` : i === 0 ? <span className="text-signal">Best for your budget</span> : `${taka(budget - p.price)} left over`}
                    </span>
                  </span>
                  <span className="font-display text-lg font-bold">{taka(p.price)}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
