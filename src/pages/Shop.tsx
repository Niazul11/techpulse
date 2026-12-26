import { useEffect, useMemo, useState } from 'react';
import { SearchX, SlidersHorizontal, X } from 'lucide-react';
import type { Category, Product } from '../types';
import { CATEGORIES } from '../data/categories';
import Filters, { FilterState, hasFilters, NO_FILTERS, Sort } from '../components/Filters';
import ProductCard, { ProductCardSkeleton } from '../components/ProductCard';
import Spotlight, { pickSpotlight } from '../components/Spotlight';
import { button, Dialog, discountPercent, EmptyState } from '../components/ui';
import { taka } from '../lib/format';
import { countVersions, onePerModel } from '../lib/versions';

interface Props {
  products: Product[];
  loading: boolean;
  search: string;
  category?: Category;
  savedIds: string[];
  onToggleSave: (product: Product) => void;
  onAdd: (product: Product) => void;
}

export default function Shop({ products, loading, search, category, savedIds, onToggleSave, onAdd }: Props) {
  const [filters, setFilters] = useState<FilterState>(NO_FILTERS);
  const [sort, setSort] = useState<Sort>('featured');
  const [filtersOpen, setFiltersOpen] = useState(false);

  // A new category starts with a clean set of filters.
  useEffect(() => setFilters(NO_FILTERS), [category]);

  const text = search.trim().toLowerCase();
  const inScope = useMemo(
    () =>
      products.filter(
        (p) => (!category || p.category === category) && (!text || p.name.toLowerCase().includes(text) || p.brand.toLowerCase().includes(text)),
      ),
    [products, category, text],
  );

  const brands = useMemo(() => {
    const counts = new Map<string, number>();
    onePerModel(inScope).forEach((p) => counts.set(p.brand, (counts.get(p.brand) ?? 0) + 1));
    return [...counts].map(([name, count]) => ({ name, count })).sort((a, b) => a.name.localeCompare(b.name));
  }, [inScope]);

  const shown = useMemo(() => {
    const min = Number(filters.minPrice) || 0;
    const max = Number(filters.maxPrice) || Infinity;
    const list = inScope.filter(
      (p) => (filters.brands.length === 0 || filters.brands.includes(p.brand)) && p.price >= min && p.price <= max && (!filters.inStockOnly || p.stock > 0),
    );
    if (sort === 'price-low') return [...list].sort((a, b) => a.price - b.price);
    if (sort === 'price-high') return [...list].sort((a, b) => b.price - a.price);
    if (sort === 'discount') return [...list].sort((a, b) => discountPercent(b) - discountPercent(a));
    if (sort === 'name') return [...list].sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [inScope, filters, sort]);

  // Colours and sizes of one model share a card.
  const cards = useMemo(() => onePerModel(shown), [shown]);

  const categoryName = CATEGORIES.find((c) => c.slug === category)?.name;
  const title = text ? `Results for “${search.trim()}”` : (categoryName ?? 'All products');
  const showSpotlight = !category && !text;
  const active = hasFilters(filters);

  const chips = [
    ...filters.brands.map((b) => ({ label: b, remove: () => setFilters({ ...filters, brands: filters.brands.filter((x) => x !== b) }) })),
    ...(filters.minPrice ? [{ label: `From ${taka(Number(filters.minPrice))}`, remove: () => setFilters({ ...filters, minPrice: '' }) }] : []),
    ...(filters.maxPrice ? [{ label: `Up to ${taka(Number(filters.maxPrice))}`, remove: () => setFilters({ ...filters, maxPrice: '' }) }] : []),
    ...(filters.inStockOnly ? [{ label: 'In stock', remove: () => setFilters({ ...filters, inStockOnly: false }) }] : []),
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:py-8">
      {showSpotlight && !loading && <Spotlight picks={pickSpotlight(products)} onAdd={onAdd} />}

      <div className={`flex flex-wrap items-end justify-between gap-4 ${showSpotlight ? 'mt-12' : ''}`}>
        <div>
          <h1 id="page-title" tabIndex={-1} className="text-3xl font-bold sm:text-4xl">
            {title}
          </h1>
          <p className="mt-1 text-sm text-muted" aria-live="polite">
            {loading ? 'Loading products' : `${cards.length} ${cards.length === 1 ? 'product' : 'products'}`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setFiltersOpen(true)} className={`${button.secondary} lg:hidden`}>
            <SlidersHorizontal size={16} aria-hidden /> Filters
            {active && <span className="rounded-full bg-signal px-1.5 text-xs text-on-signal">{chips.length}</span>}
          </button>
          <label className="flex items-center gap-2 text-sm">
            <span className="hidden text-muted sm:inline">Sort by</span>
            <span className="sr-only sm:hidden">Sort by</span>
            <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="h-11 rounded-[10px] border border-line bg-surface px-3 text-sm font-medium">
              <option value="featured">Featured</option>
              <option value="price-low">Price: low to high</option>
              <option value="price-high">Price: high to low</option>
              <option value="discount">Biggest discount</option>
              <option value="name">Name</option>
            </select>
          </label>
        </div>
      </div>

      {chips.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {chips.map((c) => (
            <button key={c.label} onClick={c.remove} className="flex items-center gap-1.5 rounded-full bg-signal-soft py-1.5 pr-2.5 pl-3.5 text-sm font-medium text-signal" aria-label={`Remove filter: ${c.label}`}>
              {c.label} <X size={14} aria-hidden />
            </button>
          ))}
          <button onClick={() => setFilters(NO_FILTERS)} className="px-2 text-sm font-semibold text-muted underline-offset-4 hover:text-ink hover:underline">
            Clear all
          </button>
        </div>
      )}

      <div className="mt-6 flex gap-8">
        <aside className="hidden w-60 shrink-0 lg:block" aria-label="Filters">
          <div className="sticky top-44 rounded-2xl border border-line bg-surface p-5">
            <Filters brands={brands} filters={filters} onChange={setFilters} />
          </div>
        </aside>

        <section className="min-w-0 flex-1" aria-label="Products">
          {loading ? (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 8 }, (_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          ) : shown.length === 0 ? (
            <EmptyState icon={<SearchX size={22} />} title="No products match">
              <p>Try a different search word or remove some filters.</p>
              {active && (
                <button onClick={() => setFilters(NO_FILTERS)} className={`${button.secondary} mt-4`}>
                  Clear filters
                </button>
              )}
            </EmptyState>
          ) : (
            <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
              {cards.map((p) => (
                <li key={p.id} className="flex">
                  <ProductCard product={p} versions={countVersions(p, shown)} saved={savedIds.includes(p.id)} onToggleSave={() => onToggleSave(p)} onAdd={() => onAdd(p)} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {filtersOpen && (
        <Dialog
          title="Filters"
          onClose={() => setFiltersOpen(false)}
          placement="right"
          footer={
            <div className="flex gap-3">
              <button onClick={() => setFilters(NO_FILTERS)} className={`${button.secondary} flex-1`}>
                Clear
              </button>
              <button onClick={() => setFiltersOpen(false)} className={`${button.primary} flex-1`}>
                Show {cards.length} products
              </button>
            </div>
          }
        >
          <Filters brands={brands} filters={filters} onChange={setFilters} />
        </Dialog>
      )}
    </div>
  );
}
