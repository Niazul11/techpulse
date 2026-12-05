import { useMemo, useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import type { Category, Product } from '../types';
import { CATEGORIES } from '../data/categories';
import Filters, { FilterState, NO_FILTERS, Sort } from '../components/Filters';
import ProductCard from '../components/ProductCard';

interface Props {
  products: Product[];
  loading: boolean;
  search: string;
  savedIds: string[];
  onToggleSave: (product: Product) => void;
  onOpen: (product: Product) => void;
}

export default function Shop({ products, loading, search, savedIds, onToggleSave, onOpen }: Props) {
  const [category, setCategory] = useState<Category | 'all'>('all');
  const [filters, setFilters] = useState<FilterState>(NO_FILTERS);
  const [sort, setSort] = useState<Sort>('featured');
  const [showFilters, setShowFilters] = useState(false);

  const inCategory = products.filter((p) => category === 'all' || p.category === category);
  const brands = [...new Set(inCategory.map((p) => p.brand))].sort();

  const shown = useMemo(() => {
    const text = search.trim().toLowerCase();
    const min = Number(filters.minPrice) || 0;
    const max = Number(filters.maxPrice) || Infinity;

    const list = inCategory.filter(
      (p) =>
        (!text || p.name.toLowerCase().includes(text) || p.brand.toLowerCase().includes(text)) &&
        (filters.brands.length === 0 || filters.brands.includes(p.brand)) &&
        p.price >= min &&
        p.price <= max &&
        (!filters.inStockOnly || p.stock > 0),
    );

    if (sort === 'price-low') return [...list].sort((a, b) => a.price - b.price);
    if (sort === 'price-high') return [...list].sort((a, b) => b.price - a.price);
    if (sort === 'name') return [...list].sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [inCategory, search, filters, sort]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <div className="mb-5 flex gap-2 overflow-x-auto pb-1">
        {[{ slug: 'all' as const, name: 'All' }, ...CATEGORIES].map((c) => (
          <button
            key={c.slug}
            onClick={() => {
              setCategory(c.slug);
              setFilters(NO_FILTERS);
            }}
            className={`shrink-0 rounded-full px-4 py-1.5 text-sm ${
              category === c.slug ? 'bg-blue-700 text-white' : 'bg-white text-gray-700 ring-1 ring-gray-200 hover:bg-gray-50'
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>

      <div className="flex gap-6">
        <aside className={`${showFilters ? 'block' : 'hidden'} w-full shrink-0 rounded-xl border border-gray-200 bg-white p-4 md:block md:w-56`}>
          <Filters brands={brands} filters={filters} onChange={setFilters} />
        </aside>

        <section className={`${showFilters ? 'hidden md:block' : ''} flex-1`}>
          <div className="mb-4 flex items-center justify-between gap-3">
            <p className="text-sm text-gray-600">{loading ? 'Loading products...' : `${shown.length} products`}</p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowFilters(true)}
                className="flex items-center gap-1 rounded-lg border border-gray-300 px-3 py-1.5 text-sm md:hidden"
              >
                <SlidersHorizontal size={14} /> Filters
              </button>
              <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="rounded-lg border border-gray-300 px-2 py-1.5 text-sm">
                <option value="featured">Featured</option>
                <option value="price-low">Price: low to high</option>
                <option value="price-high">Price: high to low</option>
                <option value="name">Name</option>
              </select>
            </div>
          </div>

          {!loading && shown.length === 0 ? (
            <p className="rounded-xl border border-gray-200 bg-white p-10 text-center text-sm text-gray-500">No products match your search.</p>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
              {shown.map((p) => (
                <ProductCard key={p.id} product={p} saved={savedIds.includes(p.id)} onToggleSave={() => onToggleSave(p)} onOpen={() => onOpen(p)} />
              ))}
            </div>
          )}
        </section>
      </div>

      {showFilters && (
        <button onClick={() => setShowFilters(false)} className="mt-4 w-full rounded-lg bg-blue-700 py-2 text-sm text-white md:hidden">
          Show {shown.length} products
        </button>
      )}
    </div>
  );
}
