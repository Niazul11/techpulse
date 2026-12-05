import { inputClass } from './Modal';

export type Sort = 'featured' | 'price-low' | 'price-high' | 'name';

export interface FilterState {
  brands: string[];
  minPrice: string;
  maxPrice: string;
  inStockOnly: boolean;
}

export const NO_FILTERS: FilterState = { brands: [], minPrice: '', maxPrice: '', inStockOnly: false };

interface Props {
  brands: string[];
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
    <div className="space-y-6 text-sm">
      <div>
        <h3 className="mb-2 font-medium text-gray-900">Price (৳)</h3>
        <div className="flex gap-2">
          <input className={inputClass} type="number" min="0" placeholder="Min" value={filters.minPrice} onChange={(e) => onChange({ ...filters, minPrice: e.target.value })} />
          <input className={inputClass} type="number" min="0" placeholder="Max" value={filters.maxPrice} onChange={(e) => onChange({ ...filters, maxPrice: e.target.value })} />
        </div>
      </div>

      <label className="flex items-center gap-2 text-gray-700">
        <input type="checkbox" checked={filters.inStockOnly} onChange={(e) => onChange({ ...filters, inStockOnly: e.target.checked })} />
        In stock only
      </label>

      <div>
        <h3 className="mb-2 font-medium text-gray-900">Brand</h3>
        <div className="max-h-72 space-y-1.5 overflow-y-auto">
          {brands.map((brand) => (
            <label key={brand} className="flex items-center gap-2 text-gray-700">
              <input type="checkbox" checked={filters.brands.includes(brand)} onChange={() => toggleBrand(brand)} />
              {brand}
            </label>
          ))}
        </div>
      </div>

      <button onClick={() => onChange(NO_FILTERS)} className="text-blue-700 hover:underline">
        Clear filters
      </button>
    </div>
  );
}
