import { useEffect, useMemo, useState } from 'react';
import { LayoutGrid, List, SearchX, SlidersHorizontal, X } from 'lucide-react';
import type { Category, Product } from '../types';
import { CATEGORIES } from '../data/categories';
import Filters, { FilterState, hasFilters, NO_FILTERS, Sort } from '../components/Filters';
import ProductCard, { ProductCardSkeleton } from '../components/ProductCard';
import ProductRow from '../components/ProductRow';
import BudgetFinder from '../components/BudgetFinder';
import { button, Dialog, discountPercent, EmptyState } from '../components/ui';
import { taka } from '../lib/format';
import { priceRange } from '../lib/budget';
import { searchProducts } from '../lib/search';
import { countVersions, mixCategories, onePerModel } from '../lib/versions';

const FIRST = 12; // products shown before "Show more"
const VIEW_KEY = 'techpulse-view';

interface Props {
  products: Product[];
  loading: boolean;
  search: string;
  category?: Category;
  budget?: number; // chosen on the first page
  savedIds: string[];
  onToggleSave: (product: Product) => void;
  onAdd: (product: Product) => void;
  compareIds: string[];
  onToggleCompare: (product: Product) => void;
}

export default function Shop({ products, loading, search, category, budget, savedIds, onToggleSave, onAdd, compareIds, onToggleCompare }: Props) {
  const [filters, setFilters] = useState<FilterState>({ ...NO_FILTERS, budget: budget ?? null });
  const [sort, setSort] = useState<Sort>('featured');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [limit, setLimit] = useState(FIRST);
  const [view, setView] = useState<'grid' | 'list'>(() => (localStorage.getItem(VIEW_KEY) === 'list' ? 'list' : 'grid'));
  useEffect(() => localStorage.setItem(VIEW_KEY, view), [view]);

  // A new category or search starts with a clean set of filters, except the budget that came with the link.
  useEffect(() => {
    setFilters({ ...NO_FILTERS, budget: budget ?? null });
    setLimit(FIRST);
  }, [category, search, budget]);

  const text = search.trim();
  const inScope = useMemo(
    () => searchProducts(products.filter((p) => !category || p.category === category), text),
    [products, category, text],
  );

  // The first page has its own budget slider at the top, so the filters there do not repeat it.
  const range = useMemo(() => (category || text ? priceRange(inScope) : { min: 0, max: 0 }), [inScope, category, text]);

  const brands = useMemo(() => {
    const counts = new Map<string, number>();
    onePerModel(inScope).forEach((p) => counts.set(p.brand, (counts.get(p.brand) ?? 0) + 1));
    return [...counts].map(([name, count]) => ({ name, count })).sort((a, b) => a.name.localeCompare(b.name));
  }, [inScope]);

  const shown = useMemo(() => {
    const max = filters.budget ?? Infinity;
    const list = inScope.filter(
      (p) => (filters.brands.length === 0 || filters.brands.includes(p.brand)) && p.price <= max && (!filters.inStockOnly || p.stock > 0),
    );
    if (sort === 'price-low') return [...list].sort((a, b) => a.price - b.price);
    if (sort === 'price-high') return [...list].sort((a, b) => b.price - a.price);
    if (sort === 'discount') return [...list].sort((a, b) => discountPercent(b) - discountPercent(a));
    if (sort === 'name') return [...list].sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [inScope, filters, sort]);

  // Colours and sizes of one model share a card.
  const mixed = !category && !text && sort === 'featured';
  const cards = useMemo(() => (mixed ? mixCategories(onePerModel(shown)) : onePerModel(shown)), [shown, mixed]);

  const categoryName = CATEGORIES.find((c) => c.slug === category)?.name;
  const title = text ? `Results for “${text}”` : (categoryName ?? 'All products');
  const showFinder = !category && !text;
  const active = hasFilters(filters);

  const chips = [
    ...filters.brands.map((b) => ({ label: b, remove: () => setFilters({ ...filters, brands: filters.brands.filter((x) => x !== b) }) })),
    ...(filters.budget !== null ? [{ label: `Up to ${taka(filters.budget)}`, remove: () => setFilters({ ...filters, budget: null }) }] : []),
    ...(filters.inStockOnly ? [{ label: 'In stock', remove: () => setFilters({ ...filters, inStockOnly: false }) }] : []),
  ];

  const Title = showFinder ? 'h2' : 'h1'; // the budget finder has the page's main heading

  return (
    <>
    {showFinder && !loading && <BudgetFinder products={products} />}
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Title id="page-title" tabIndex={-1} className="text-3xl font-bold">
            {title}
          </Title>
          <p className="mt-1 text-sm text-muted" aria-live="polite">
            {loading ? 'Loading products' : `${cards.length} ${cards.length === 1 ? 'product' : 'products'}`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setFiltersOpen(true)} className={`${button.secondary} lg:hidden`}>
            <SlidersHorizontal size={16} aria-hidden /> Filters
            {active && <span className="rounded-full bg-signal px-1.5 text-xs text-on-signal">{chips.length}</span>}
          </button>
          <div role="group" aria-label="How to show products" className="hidden rounded-lg border border-line bg-surface p-1 md:flex">
            {(['grid', 'list'] as const).map((v) => (
              <button key={v} onClick={() => setView(v)} aria-pressed={view === v} className={`flex h-[34px] items-center gap-1.5 rounded-md px-3 text-sm font-semibold ${view === v ? 'bg-ink text-surface' : 'hover:bg-sunken'}`}>
                {v === 'grid' ? <LayoutGrid size={16} aria-hidden /> : <List size={16} aria-hidden />} {v === 'grid' ? 'Grid' : 'List'}
              </button>
            ))}
          </div>
          <label className="flex items-center gap-2 text-sm">
            <span className="hidden text-muted sm:inline">Sort by</span>
            <span className="sr-only sm:hidden">Sort by</span>
            <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="h-11 rounded-lg border border-line bg-surface px-3 text-sm font-medium">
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
            <button key={c.label} onClick={c.remove} className="flex items-center gap-1.5 rounded-lg border border-ink bg-surface py-1.5 pr-2.5 pl-3 text-sm font-medium" aria-label={`Remove filter: ${c.label}`}>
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
          <div className="sticky top-32 rounded-2xl border border-line bg-surface p-5">
            <Filters brands={brands} range={range} filters={filters} onChange={setFilters} />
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
            <>
              <ul className={view === 'list' ? 'divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface' : 'grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4'}>
                {cards.slice(0, limit).map((p) => {
                  const Item = view === 'list' ? ProductRow : ProductCard;
                  return (
                    <li key={p.id} className="flex">
                      <Item product={p} versions={countVersions(p, shown)} saved={savedIds.includes(p.id)} onToggleSave={() => onToggleSave(p)} onAdd={() => onAdd(p)} compared={compareIds.includes(p.id)} onToggleCompare={() => onToggleCompare(p)} />
                    </li>
                  );
                })}
              </ul>
              {cards.length > limit && (
                <p className="mt-8 text-center">
                  <button onClick={() => setLimit(limit + FIRST)} className={button.secondary}>
                    Show {Math.min(FIRST, cards.length - limit)} more
                  </button>
                </p>
              )}
            </>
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
          <Filters brands={brands} range={range} filters={filters} onChange={setFilters} />
        </Dialog>
      )}
    </div>
    </>
  );
}
