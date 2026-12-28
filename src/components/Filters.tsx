import { useState } from 'react';
import { taka } from '../lib/format';
import BudgetSlider from './BudgetSlider';

export type Sort = 'featured' | 'price-low' | 'price-high' | 'discount' | 'name';

export interface FilterState {
  brands: string[];
  budget: number | null; // null: any price
  inStockOnly: boolean;
}

export const NO_FILTERS: FilterState = { brands: [], budget: null, inStockOnly: false };

export const hasFilters = (f: FilterState) => f.brands.length > 0 || f.budget !== null || f.inStockOnly;

const FEW_BRANDS = 7;

interface Props {
  brands: { name: string; count: number }[];
  range: { min: number; max: number };
  filters: FilterState;
  onChange: (filters: FilterState) => void;
}

export default function Filters({ brands, range, filters, onChange }: Props) {
  const [allBrands, setAllBrands] = useState(false);
  // The brands with the most products, and always the ticked ones.
  const most = [...brands].sort((a, b) => b.count - a.count).slice(0, FEW_BRANDS);
  const listed = allBrands ? brands : brands.filter((b) => most.includes(b) || filters.brands.includes(b.name));

  const toggleBrand = (brand: string) =>
    onChange({
      ...filters,
      brands: filters.brands.includes(brand) ? filters.brands.filter((b) => b !== brand) : [...filters.brands, brand],
    });

  return (
    <div className="space-y-7">
      {range.max > range.min && (
        <div>
          <p className="flex items-baseline justify-between text-sm font-semibold">
            My budget
            <span className="font-display text-base">{filters.budget === null ? 'Any price' : `Up to ${taka(filters.budget)}`}</span>
          </p>
          <BudgetSlider value={filters.budget ?? range.max} range={range} label="Highest price" onChange={(amount) => onChange({ ...filters, budget: amount >= range.max ? null : amount })} />
        </div>
      )}

      <label className="flex cursor-pointer items-center gap-3 text-sm font-medium">
        <input type="checkbox" className="h-[18px] w-[18px] accent-signal" checked={filters.inStockOnly} onChange={(e) => onChange({ ...filters, inStockOnly: e.target.checked })} />
        In stock only
      </label>

      <fieldset>
        <legend className="mb-2 text-sm font-semibold">Brand</legend>
        <div className="space-y-0.5">
          {listed.map(({ name, count }) => (
            <label key={name} className="flex cursor-pointer items-center gap-3 rounded-lg px-1 py-1.5 text-sm hover:bg-sunken">
              <input type="checkbox" className="h-[18px] w-[18px] accent-signal" checked={filters.brands.includes(name)} onChange={() => toggleBrand(name)} />
              <span className="flex-1">{name}</span>
              <span className="text-xs text-muted">{count}</span>
            </label>
          ))}
        </div>
        {brands.length > FEW_BRANDS && (
          <button type="button" onClick={() => setAllBrands(!allBrands)} className="mt-2 px-1 text-sm font-semibold text-signal-ink hover:underline">
            {allBrands ? 'Fewer brands' : `All ${brands.length} brands`}
          </button>
        )}
      </fieldset>
    </div>
  );
}
