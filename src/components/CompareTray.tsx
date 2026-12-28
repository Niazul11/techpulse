// The bar at the bottom of the window while products are being chosen for comparison.
import { X } from 'lucide-react';
import type { Product } from '../types';
import { links } from '../lib/router';
import { modelName } from '../lib/versions';
import { button, ProductImage } from './ui';

export default function CompareTray({ products, onRemove, onClear }: { products: Product[]; onRemove: (id: string) => void; onClear: () => void }) {
  return (
    <section aria-label="Products to compare" className="rise-fast sticky bottom-0 z-30 border-t border-line bg-surface shadow-[0_-6px_24px_rgb(0_0_0/0.08)]">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3">
        {products.map((p) => (
          <div key={p.id} className="relative flex items-center gap-2.5 rounded-lg border border-line py-1.5 pr-1.5 pl-2 max-sm:gap-0.5 max-sm:border-0 max-sm:p-0">
            <ProductImage src={p.images?.[0]} alt="" className="h-10 w-10 rounded-md" />
            <span className="max-w-44 truncate text-sm font-semibold max-sm:sr-only">{modelName(p)}</span>
            <button onClick={() => onRemove(p.id)} className="rounded-md p-1.5 text-muted hover:bg-sunken hover:text-ink" aria-label={`Remove ${p.name} from comparison`}>
              <X size={15} />
            </button>
          </div>
        ))}
        {products.length === 1 && <p className="text-sm text-muted">Choose one more to compare.</p>}
        <div className="ml-auto flex gap-2">
          <button onClick={onClear} className={`${button.quiet} max-sm:hidden`}>
            Clear
          </button>
          {products.length > 1 && (
            <a href={links.compare} data-plain className={button.primary}>
              Compare {products.length}<span className="max-sm:sr-only"> products</span>
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
