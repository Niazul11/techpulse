import type { Product } from '../types';
import { taka } from '../lib/format';
import { links } from '../lib/router';
import { modelName } from '../lib/versions';
import { ProductImage } from './ui';

export default function RecentlyViewed({ products }: { products: Product[] }) {
  if (products.length === 0) return null;
  return (
    <section className="mx-auto max-w-7xl px-4 pt-12" aria-labelledby="recent-title">
      <h2 id="recent-title" className="text-xl font-bold">
        You looked at these
      </h2>
      <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {products.slice(0, 6).map((p) => (
          <li key={p.id}>
            <a href={links.product(p.id)} data-plain className="group flex items-center gap-3 rounded-xl border border-line bg-surface p-2 hover:border-ink">
              <ProductImage src={p.images?.[0]} alt="" className="h-14 w-14 shrink-0 rounded-lg" />
              <span className="min-w-0 text-sm">
                <span className="line-clamp-2 leading-tight font-medium">{modelName(p)}</span>
                <span className="mt-0.5 block text-muted">{taka(p.price)}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
