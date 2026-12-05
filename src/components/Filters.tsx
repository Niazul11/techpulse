import { inputClass } from './ui';

export type Sort = 'featured' | 'price-low' | 'price-high' | 'discount' | 'name';

export interface FilterState {
  brands: string[];
  minPrice: string;
  maxPrice: string;
  inStockOnly: boolean;
}

export const NO_FILTERS: FilterState = { brands: [], minPrice: '', maxPrice: '', inStockOnly: false };

export const hasFilters = (f: FilterState) => f.brands.length > 0 || f.minPrice !== '' || f.maxPrice !== '' || f.inStockOnly;

interface Props {
  brands: { name: string; count: number }[];
  filters: FilterState;
  onChange: (filters: FilterState) => void;
}

export default function Filters({ brands, filters, onChange }: Props) {
  const toggleBrand = (brand: string) =>
    onChange({
      ...filters,
      brands: filters.brands.includes(brand) ? filters.brands.filter((b) => b !== brand) : [...filters.brands, brand],
    });

  return (
    <div className="space-y-7">
      <fieldset>
        <legend className="mb-2 text-sm font-semibold">Price range (৳)</legend>
        <div className="flex items-center gap-2">
          <label className="flex-1">
            <span className="sr-only">Minimum price</span>
            <input className={inputClass} type="number" inputMode="numeric" min="0" placeholder="Min" value={filters.minPrice} onChange={(e) => onChange({ ...filters, minPrice: e.target.value })} />
          </label>
          <span className="text-muted" aria-hidden>
            to
          </span>
          <label className="flex-1">
            <span className="sr-only">Maximum price</span>
            <input className={inputClass} type="number" inputMode="numeric" min="0" placeholder="Max" value={filters.maxPrice} onChange={(e) => onChange({ ...filters, maxPrice: e.target.value })} />
          </label>
        </div>
      </fieldset>

      <label className="flex cursor-pointer items-center gap-3 text-sm font-medium">
        <input type="checkbox" className="h-[18px] w-[18px] accent-signal" checked={filters.inStockOnly} onChange={(e) => onChange({ ...filters, inStockOnly: e.target.checked })} />
        In stock only
      </label>

      <fieldset>
        <legend className="mb-2 text-sm font-semibold">Brand</legend>
        <div className="space-y-0.5">
          {brands.map(({ name, count }) => (
            <label key={name} className="flex cursor-pointer items-center gap-3 rounded-lg px-1 py-1.5 text-sm hover:bg-sunken">
              <input type="checkbox" className="h-[18px] w-[18px] accent-signal" checked={filters.brands.includes(name)} onChange={() => toggleBrand(name)} />
              <span className="flex-1">{name}</span>
              <span className="text-xs text-muted">{count}</span>
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  );
}
