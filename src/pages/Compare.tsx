import { useState } from 'react';
import { Columns2, ShoppingBag, X } from 'lucide-react';
import type { Product } from '../types';
import { specLabel, taka } from '../lib/format';
import { sortSpecs } from '../lib/specs';
import { links } from '../lib/router';
import { button, EmptyState, Price, ProductImage, StockNote } from '../components/ui';

interface Props {
  products: Product[];
  loading: boolean;
  onRemove: (id: string) => void;
  onAdd: (p: Product) => void;
}

export default function Compare({ products, loading, onRemove, onAdd }: Props) {
  const [onlyDifferent, setOnlyDifferent] = useState(false);
  const cheapest = Math.min(...products.map((p) => p.price));

  const rows = [
    ...sortSpecs([...new Set(products.flatMap((p) => Object.keys(p.specs ?? {})))]).map((key) => ({ name: specLabel(key), values: products.map((p) => p.specs?.[key] || 'Not given') })),
    { name: 'Warranty', values: products.map((p) => p.warranty || 'Brand warranty') },
  ].map((row) => ({ ...row, different: new Set(row.values).size > 1 }));
  const shown = onlyDifferent ? rows.filter((r) => r.different) : rows;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 id="page-title" tabIndex={-1} className="text-3xl font-bold">
          Compare
        </h1>
        {products.length > 1 && (
          <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium">
            <input type="checkbox" className="h-[18px] w-[18px] accent-signal" checked={onlyDifferent} onChange={(e) => setOnlyDifferent(e.target.checked)} />
            Show only what is different
          </label>
        )}
      </div>

      {products.length < 2 ? (
        <div className="mt-6">
          {loading ? (
            <p className="text-muted">Loading products</p>
          ) : (
            <EmptyState icon={<Columns2 size={22} />} title="Choose two or three products first">
              <p>Press “Compare” on the products you cannot decide between.</p>
              <a href={links.shop} className={`${button.primary} mt-4`} data-plain>
                Browse products
              </a>
            </EmptyState>
          )}
        </div>
      ) : (
        <div className="mt-6 relative overflow-x-auto rounded-xl border border-line bg-surface">
          <table className={`w-full table-fixed text-left text-sm md:min-w-[640px] ${products.length > 2 ? 'min-w-[520px]' : ''}`}>
            <colgroup>
              <col className="w-[5.5rem] md:w-40" />
            </colgroup>
            <thead>
              <tr className="align-top">
                <td className="p-5" />
                {products.map((p) => (
                  <th key={p.id} scope="col" className="border-l border-line p-2.5 md:p-5 font-normal">
                    <div className="relative">
                      <ProductImage src={p.images?.[0]} alt="" productId={p.id} className="aspect-square w-full max-w-36 rounded-xl" />
                      <button onClick={() => onRemove(p.id)} className="absolute top-1 right-1 rounded-md bg-surface p-1.5 text-muted hover:text-ink md:top-0 md:right-0" aria-label={`Remove ${p.name}`}>
                        <X size={17} />
                      </button>
                    </div>
                    <a href={links.product(p.id)} data-plain className="mt-4 line-clamp-2 min-h-11 text-base leading-snug font-semibold hover:text-signal-ink">
                      {p.name}
                    </a>
                    <div className="mt-2">
                      <Price product={p} />
                    </div>
                    <p className="mt-0.5 min-h-5 text-sm">
                      {p.price === cheapest ? <span className="font-semibold text-ok">Lowest price</span> : <span className="text-muted">{taka(p.price - cheapest)} more</span>}
                    </p>
                    <button onClick={() => onAdd(p)} disabled={p.stock <= 0} className={`${button.primary} mt-4 w-full max-md:px-1`}>
                      <ShoppingBag size={16} aria-hidden /> {p.stock > 0 ? 'Add to cart' : 'Out of stock'}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr className="border-t border-line">
                <th scope="row" className="px-2.5 md:px-5 py-3.5 font-medium text-muted">
                  Stock
                </th>
                {products.map((p) => (
                  <td key={p.id} className="border-l border-line px-2.5 md:px-5 py-3.5">
                    <StockNote stock={p.stock} />
                  </td>
                ))}
              </tr>
              {shown.map((row) => (
                <tr key={row.name} className="border-t border-line align-top">
                  <th scope="row" className="px-2.5 md:px-5 py-3.5 font-medium text-muted">
                    {row.name}
                  </th>
                  {row.values.map((value, i) => (
                    <td key={products[i].id} className={`border-l border-line px-2.5 md:px-5 py-3.5 ${row.different ? 'font-semibold' : 'text-muted'}`}>
                      {value}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
