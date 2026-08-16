import React, { useState, useMemo } from 'react';
import { 
  RotateCcw, 
  SlidersHorizontal, 
  Search, 
  Smartphone, 
  Laptop, 
  Cpu, 
  Monitor, 
  Headphones, 
  Watch, 
  Gamepad2, 
  Layers,
  Check,
  Tag
} from 'lucide-react';
import { CategorySlug, FilterState, Product } from '../types';

interface FilterSidebarProps {
  filters: FilterState;
  onFilterChange: (newFilters: FilterState) => void;
  allProducts: Product[];
  selectedCategory: CategorySlug | 'all';
  onCategorySelect?: (category: CategorySlug | 'all') => void;
}

interface CategoryOption {
  slug: CategorySlug | 'all';
  name: string;
  shortLabel: string;
  icon: React.ElementType;
}

const CATEGORY_ITEMS: CategoryOption[] = [
  { slug: 'all', name: 'All Departments', shortLabel: 'All Products', icon: Layers },
  { slug: 'smartphones', name: 'Smartphones & iPhones', shortLabel: 'Smartphones', icon: Smartphone },
  { slug: 'laptops', name: 'Laptops & MacBooks', shortLabel: 'Laptops', icon: Laptop },
  { slug: 'pc-components', name: 'Desktop & PC Components', shortLabel: 'PC Components', icon: Cpu },
  { slug: 'monitors', name: 'Monitors & Displays', shortLabel: 'Monitors', icon: Monitor },
  { slug: 'audio', name: 'Audio & Headphones', shortLabel: 'Audio', icon: Headphones },
  { slug: 'wearables', name: 'Smartwatches', shortLabel: 'Smartwatches', icon: Watch },
  { slug: 'accessories', name: 'Accessories & Peripherals', shortLabel: 'Accessories', icon: Gamepad2 }
];

export const FilterSidebar: React.FC<FilterSidebarProps> = ({
  filters,
  onFilterChange,
  allProducts,
  selectedCategory,
  onCategorySelect,
}) => {
  const [brandSearch, setBrandSearch] = useState('');
  const [selectedComponentType, setSelectedComponentType] = useState<'all' | 'ram' | 'cpu' | 'gpu' | 'ssd'>('all');

  // Filter products by selected category
  const categoryProducts = useMemo(() => {
    let list = selectedCategory === 'all' 
      ? allProducts 
      : allProducts.filter(p => p.category === selectedCategory);

    // If in PC Components and sub-filter is active
    if (selectedCategory === 'pc-components' && selectedComponentType !== 'all') {
      if (selectedComponentType === 'ram') {
        list = list.filter(p => p.id.includes('ram') || p.name.toLowerCase().includes('ram') || p.specs?.memoryType);
      } else if (selectedComponentType === 'cpu') {
        list = list.filter(p => p.id.includes('cpu') || p.name.toLowerCase().includes('processor') || p.specs?.cpu || p.specs?.architecture?.includes('LGA') || p.specs?.architecture?.includes('AM5'));
      } else if (selectedComponentType === 'gpu') {
        list = list.filter(p => p.id.includes('gpu') || p.name.toLowerCase().includes('rtx') || p.name.toLowerCase().includes('radeon') || p.specs?.vram);
      } else if (selectedComponentType === 'ssd') {
        list = list.filter(p => p.id.includes('ssd') || p.name.toLowerCase().includes('ssd') || p.name.toLowerCase().includes('nvme'));
      }
    }

    return list;
  }, [allProducts, selectedCategory, selectedComponentType]);

  // Compute brand counts for current category
  const brandCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    categoryProducts.forEach(p => {
      counts[p.brand] = (counts[p.brand] || 0) + 1;
    });
    return counts;
  }, [categoryProducts]);

  // Available brands in the active category sorted alphabetically
  const availableBrands = useMemo(() => {
    return Object.keys(brandCounts).sort();
  }, [brandCounts]);

  // Filtered brands matching user brand search
  const filteredBrands = useMemo(() => {
    if (!brandSearch.trim()) return availableBrands;
    return availableBrands.filter(b => b.toLowerCase().includes(brandSearch.toLowerCase().trim()));
  }, [availableBrands, brandSearch]);

  // In-stock products count in current category
  const inStockCount = useMemo(() => {
    return categoryProducts.filter(p => p.stock > 0).length;
  }, [categoryProducts]);

  // Category-specific hardware spec filters
  const specFilterOptions = useMemo(() => {
    const options: Record<string, string[]> = {};

    // Helper functions for natural/numerical sorting
    const sortRamSizes = (rams: string[]): string[] => {
      const getNum = (str: string): number => {
        const m = str.match(/(\d+)/);
        return m ? parseInt(m[1], 10) : 999;
      };
      return [...rams].sort((a, b) => getNum(a) - getNum(b));
    };

    const sortStorageSizes = (storages: string[]): string[] => {
      const getMb = (str: string): number => {
        const isTB = str.toLowerCase().includes('tb');
        const m = str.match(/(\d+)/);
        const num = m ? parseInt(m[1], 10) : 999;
        return isTB ? num * 1024 : num;
      };
      return [...storages].sort((a, b) => getMb(a) - getMb(b));
    };

    const sortVramSizes = (vrams: string[]): string[] => {
      const getNum = (str: string): number => {
        const m = str.match(/(\d+)/);
        return m ? parseInt(m[1], 10) : 999;
      };
      return [...vrams].sort((a, b) => getNum(a) - getNum(b));
    };

    const sortRefreshRates = (rates: string[]): string[] => {
      const getHz = (str: string): number => {
        const m = str.match(/(\d+)/);
        return m ? parseInt(m[1], 10) : 999;
      };
      return [...rates].sort((a, b) => getHz(a) - getHz(b));
    };

    if (selectedCategory === 'smartphones' || selectedCategory === 'laptops') {
      // Extract and normalize RAM capacities: e.g. 6 GB, 8 GB, 12 GB, 16 GB, 32 GB
      const rawRams = categoryProducts.map(p => p.specs?.ram).filter(Boolean) as string[];
      const ramCapacities = Array.from(new Set(rawRams.map(r => {
        const m = r.match(/(\d+)\s*(?:GB|gb|G|g)?/);
        return m ? `${m[1]} GB` : r;
      })));
      if (ramCapacities.length) options['RAM'] = sortRamSizes(ramCapacities);
      
      const rawStorages = categoryProducts.map(p => p.specs?.storage).filter(Boolean) as string[];
      const storageCapacities = Array.from(new Set(rawStorages.map(s => {
        const m = s.match(/(\d+)\s*(?:GB|TB|gb|tb)/i);
        return m ? m[0].toUpperCase() : s;
      })));
      if (storageCapacities.length) options['Storage'] = sortStorageSizes(storageCapacities);
    }

    if (selectedCategory === 'pc-components') {
      // RAM kits in PC components
      const rawRams = categoryProducts.map(p => p.specs?.ram).filter(Boolean) as string[];
      if (rawRams.length) {
        const ramCapacities = Array.from(new Set(rawRams.map(r => {
          const m = r.match(/(\d+)\s*(?:GB|gb|G|g)?/);
          return m ? `${m[1]} GB` : r;
        })));
        if (ramCapacities.length) options['RAM'] = sortRamSizes(ramCapacities);
      }

      const vrams = Array.from(new Set(categoryProducts.map(p => p.specs?.vram).filter(Boolean))) as string[];
      if (vrams.length) options['VRAM'] = sortVramSizes(vrams);

      const memoryTypes = Array.from(new Set(categoryProducts.map(p => p.specs?.memoryType).filter(Boolean))) as string[];
      if (memoryTypes.length) options['Memory / Interface'] = memoryTypes.slice(0, 4);
    }

    if (selectedCategory === 'monitors') {
      const refreshRates = Array.from(new Set(categoryProducts.map(p => p.specs?.refreshRate).filter(Boolean))) as string[];
      if (refreshRates.length) options['Refresh Rate'] = sortRefreshRates(refreshRates);
    }

    return options;
  }, [categoryProducts, selectedCategory]);

  const handleSelectCategory = (cat: CategorySlug | 'all') => {
    setSelectedComponentType('all');
    if (onCategorySelect) {
      onCategorySelect(cat);
    } else {
      onFilterChange({
        ...filters,
        category: cat,
        brands: [],
        specFilters: {},
      });
    }
  };

  const toggleBrand = (brand: string) => {
    const current = filters.brands;
    const next = current.includes(brand)
      ? current.filter(b => b !== brand)
      : [...current, brand];
    onFilterChange({ ...filters, brands: next });
  };

  const handleSelectAllBrands = () => {
    onFilterChange({ ...filters, brands: availableBrands });
  };

  const handleClearBrands = () => {
    onFilterChange({ ...filters, brands: [] });
  };

  const handlePriceChange = (min: number, max: number) => {
    onFilterChange({ ...filters, minPrice: min, maxPrice: max });
  };

  const handlePricePreset = (min: number, max: number) => {
    onFilterChange({ ...filters, minPrice: min, maxPrice: max });
  };

  const resetFilters = () => {
    setSelectedComponentType('all');
    setBrandSearch('');
    if (onCategorySelect) {
      onCategorySelect('all');
    }
    onFilterChange({
      searchQuery: '',
      category: 'all',
      brands: [],
      minPrice: 0,
      maxPrice: 350000,
      inStockOnly: false,
      specFilters: {},
      sortBy: 'featured',
    });
  };

  // Check if any filters are currently active
  const hasActiveFilters = 
    selectedCategory !== 'all' ||
    filters.brands.length > 0 ||
    filters.inStockOnly ||
    filters.minPrice > 0 ||
    filters.maxPrice < 350000 ||
    Object.keys(filters.specFilters).some(k => filters.specFilters[k]?.length > 0) ||
    Boolean(filters.searchQuery);

  return (
    <aside aria-label="Product filters" className="bg-white border border-neutral-200 rounded-xl p-4 text-xs space-y-4 shadow-2xs text-[#1B1E23]">
      
      {/* Title & Reset Button */}
      <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
        <div className="flex items-center space-x-2 font-bold text-xs text-[#1B1E23]">
          <SlidersHorizontal className="w-4 h-4 text-[#2F54D6]" />
          <span>Filter Products</span>
        </div>
        {hasActiveFilters && (
          <button
            onClick={resetFilters}
            className="text-[#5B6270] hover:text-[#2F54D6] flex items-center space-x-1 text-[11px] font-semibold transition-colors cursor-pointer"
            title="Clear all active filters"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset All</span>
          </button>
        )}
      </div>

      {/* 1. PRIMARY CATEGORY / HARDWARE SELECTOR */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h4 className="text-[10px] font-bold text-[#5B6270] uppercase tracking-wider flex items-center space-x-1">
            <Tag className="w-3 h-3 text-[#2F54D6]" />
            <span>1. Select Category</span>
          </h4>
          {selectedCategory !== 'all' && (
            <button
              onClick={() => handleSelectCategory('all')}
              className="text-[10px] text-[#2F54D6] hover:underline font-semibold cursor-pointer"
            >
              Show All
            </button>
          )}
        </div>

        <div className="space-y-1">
          {CATEGORY_ITEMS.map((cat) => {
            const Icon = cat.icon;
            const isSelected = selectedCategory === cat.slug;
            const count = cat.slug === 'all' 
              ? allProducts.length 
              : allProducts.filter(p => p.category === cat.slug).length;

            return (
              <button
                key={cat.slug}
                onClick={() => handleSelectCategory(cat.slug)}
                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#2F54D6] text-white font-bold shadow-xs'
                    : 'text-[#1B1E23] hover:bg-[#F6F1E6] font-medium'
                }`}
              >
                <div className="flex items-center space-x-2 truncate">
                  <Icon className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-white' : 'text-[#5B6270]'}`} />
                  <span className="truncate text-xs">{cat.shortLabel}</span>
                </div>
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                  isSelected ? 'bg-white/20 text-white font-bold' : 'text-[#5B6270] bg-neutral-100'
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* SUB-CATEGORY COMPONENT TYPE (FOR PC COMPONENTS / DESKTOP) */}
      {selectedCategory === 'pc-components' && (
        <div className="pt-2 border-t border-neutral-100">
          <h4 className="text-[10px] font-bold text-[#5B6270] uppercase tracking-wider mb-2">
            Component Type
          </h4>
          <div className="grid grid-cols-2 gap-1 text-[11px]">
            {[
              { key: 'all', label: 'All Hardware' },
              { key: 'ram', label: 'RAM / Memory' },
              { key: 'cpu', label: 'Processors / CPU' },
              { key: 'gpu', label: 'Graphics / GPU' },
              { key: 'ssd', label: 'SSD / Storage' }
            ].map((type) => (
              <button
                key={type.key}
                onClick={() => setSelectedComponentType(type.key as any)}
                className={`px-2 py-1 rounded-md text-left transition-colors cursor-pointer border ${
                  selectedComponentType === type.key
                    ? 'bg-[#2F54D6]/10 border-[#2F54D6] text-[#2F54D6] font-bold'
                    : 'border-neutral-200 text-[#5B6270] hover:text-[#1B1E23] hover:bg-neutral-50'
                }`}
              >
                {type.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 2. REAL BRAND NAMES (DYNAMIC BY CATEGORY) */}
      {availableBrands.length > 0 && (
        <div className="pt-3 border-t border-neutral-100">
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-[10px] font-bold text-[#5B6270] uppercase tracking-wider">
              {selectedCategory === 'smartphones'
                ? 'Smartphone Brands'
                : selectedCategory === 'laptops'
                ? 'Laptop Brands'
                : selectedCategory === 'pc-components'
                ? 'Hardware Brands'
                : selectedCategory === 'monitors'
                ? 'Monitor Brands'
                : selectedCategory === 'audio'
                ? 'Audio Brands'
                : 'Brands'}
            </h4>
            
            <div className="flex items-center space-x-1.5 text-[10px]">
              {filters.brands.length > 0 ? (
                <button
                  onClick={handleClearBrands}
                  className="text-[#B23D22] hover:underline font-semibold cursor-pointer"
                >
                  Clear ({filters.brands.length})
                </button>
              ) : (
                <button
                  onClick={handleSelectAllBrands}
                  className="text-[#2F54D6] hover:underline font-semibold cursor-pointer"
                >
                  Select All
                </button>
              )}
            </div>
          </div>

          {/* Quick Brand Search if > 5 brands */}
          {availableBrands.length > 5 && (
            <div className="relative mb-2">
              <Search className="w-3 h-3 text-[#5B6270] absolute left-2 top-2" />
              <input
                type="text"
                value={brandSearch}
                onChange={(e) => setBrandSearch(e.target.value)}
                placeholder="Search brands..."
                className="w-full bg-[#FAFAFA] border border-neutral-200 focus:border-[#2F54D6] rounded-md pl-6 pr-2 py-1 text-[11px] outline-hidden placeholder:text-neutral-400"
              />
            </div>
          )}

          {/* Brand Checkboxes */}
          <div className="space-y-1.5 max-h-48 overflow-y-auto no-scrollbar pr-1">
            {filteredBrands.map((brand: string) => {
              const isChecked = filters.brands.includes(brand);
              const count = brandCounts[brand] || 0;

              return (
                <label 
                  key={brand} 
                  className={`flex items-center justify-between px-2 py-1 rounded-md cursor-pointer transition-colors ${
                    isChecked ? 'bg-[#2F54D6]/5 text-[#2F54D6]' : 'text-[#1B1E23] hover:bg-neutral-50'
                  }`}
                >
                  <div className="flex items-center space-x-2.5">
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => toggleBrand(brand)}
                      className="rounded border-neutral-300 text-[#2F54D6] focus:ring-[#2F54D6] w-3.5 h-3.5 accent-[#2F54D6] cursor-pointer"
                    />
                    <span className={`text-xs ${isChecked ? 'font-bold' : 'font-medium'}`}>
                      {brand}
                    </span>
                  </div>
                  <span className="text-[10px] text-[#5B6270] font-medium bg-neutral-100 px-1.5 py-0.5 rounded-full">
                    {count}
                  </span>
                </label>
              );
            })}

            {filteredBrands.length === 0 && (
              <p className="text-[11px] text-[#5B6270] italic py-1">No brands matching "{brandSearch}"</p>
            )}
          </div>
        </div>
      )}

      {/* 3. AVAILABILITY & STOCK */}
      <div className="pt-3 border-t border-neutral-100">
        <label className="flex items-center justify-between cursor-pointer text-[#1B1E23] hover:text-[#2F54D6] font-medium">
          <div className="flex items-center space-x-2.5">
            <input
              type="checkbox"
              checked={filters.inStockOnly}
              onChange={(e) => onFilterChange({ ...filters, inStockOnly: e.target.checked })}
              className="rounded border-neutral-300 text-[#2F54D6] focus:ring-[#2F54D6] w-4 h-4 accent-[#2F54D6] cursor-pointer"
            />
            <span className="text-xs">In Stock Only</span>
          </div>
          <span className="text-[10px] text-[#227C4E] font-bold bg-[#E6F3EB] px-1.5 py-0.5 rounded-full">
            {inStockCount} available
          </span>
        </label>
      </div>

      {/* 4. PRICE RANGE (৳ BDT) */}
      <div className="pt-3 border-t border-neutral-100">
        <div className="flex items-center justify-between mb-2">
          <h4 className="text-[10px] font-bold text-[#5B6270] uppercase tracking-wider">
            Price Range (৳)
          </h4>
          {(filters.minPrice > 0 || filters.maxPrice < 350000) && (
            <button
              onClick={() => handlePricePreset(0, 350000)}
              className="text-[10px] text-[#2F54D6] hover:underline font-semibold cursor-pointer"
            >
              Reset Price
            </button>
          )}
        </div>

        {/* Inputs */}
        <div className="flex items-center space-x-2 mb-2">
          <div className="relative flex-1">
            <span className="absolute left-2 top-1.5 text-[#5B6270] text-[10px]">৳</span>
            <input
              type="number"
              value={filters.minPrice || 0}
              onChange={(e) => handlePriceChange(Math.max(0, Number(e.target.value)), filters.maxPrice)}
              placeholder="0"
              className="w-full bg-white border border-neutral-200 focus:border-[#2F54D6] rounded-lg pl-5 pr-2 py-1 text-xs text-[#1B1E23] outline-hidden font-medium"
            />
          </div>
          <span className="text-[#5B6270] font-bold">-</span>
          <div className="relative flex-1">
            <span className="absolute left-2 top-1.5 text-[#5B6270] text-[10px]">৳</span>
            <input
              type="number"
              value={filters.maxPrice || 350000}
              onChange={(e) => handlePriceChange(filters.minPrice, Math.max(0, Number(e.target.value)))}
              placeholder="350000"
              className="w-full bg-white border border-neutral-200 focus:border-[#2F54D6] rounded-lg pl-5 pr-2 py-1 text-xs text-[#1B1E23] outline-hidden font-medium"
            />
          </div>
        </div>

        {/* Fast Price Presets */}
        <div className="grid grid-cols-2 gap-1 text-[10px]">
          <button
            onClick={() => handlePricePreset(0, 30000)}
            className="px-1.5 py-1 bg-neutral-50 hover:bg-[#F6F1E6] rounded border border-neutral-200 text-[#5B6270] hover:text-[#1B1E23] transition-colors cursor-pointer text-center"
          >
            Under ৳30,000
          </button>
          <button
            onClick={() => handlePricePreset(30000, 80000)}
            className="px-1.5 py-1 bg-neutral-50 hover:bg-[#F6F1E6] rounded border border-neutral-200 text-[#5B6270] hover:text-[#1B1E23] transition-colors cursor-pointer text-center"
          >
            ৳30K - ৳80K
          </button>
          <button
            onClick={() => handlePricePreset(80000, 150000)}
            className="px-1.5 py-1 bg-neutral-50 hover:bg-[#F6F1E6] rounded border border-neutral-200 text-[#5B6270] hover:text-[#1B1E23] transition-colors cursor-pointer text-center"
          >
            ৳80K - ৳1.5 Lakh
          </button>
          <button
            onClick={() => handlePricePreset(150000, 350000)}
            className="px-1.5 py-1 bg-neutral-50 hover:bg-[#F6F1E6] rounded border border-neutral-200 text-[#5B6270] hover:text-[#1B1E23] transition-colors cursor-pointer text-center"
          >
            Above ৳1.5 Lakh
          </button>
        </div>
      </div>

      {/* 5. DYNAMIC SPECIFICATION FILTERS */}
      {(Object.entries(specFilterOptions) as [string, string[]][]).map(([specName, values]) => (
        <div key={specName} className="pt-3 border-t border-neutral-100">
          <h4 className="text-[10px] font-bold text-[#5B6270] uppercase tracking-wider mb-2">
            {specName}
          </h4>
          <div className="space-y-1.5">
            {values.map((val: string) => {
              const isChecked = filters.specFilters[specName]?.includes(val) || false;
              return (
                <label key={val} className="flex items-center space-x-2.5 text-[#1B1E23] hover:text-[#2F54D6] cursor-pointer transition-colors">
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => {
                      const currentSpecs = filters.specFilters[specName] || [];
                      const next = currentSpecs.includes(val)
                        ? currentSpecs.filter(v => v !== val)
                        : [...currentSpecs, val];
                      onFilterChange({
                        ...filters,
                        specFilters: {
                          ...filters.specFilters,
                          [specName]: next
                        }
                      });
                    }}
                    className="rounded border-neutral-300 text-[#2F54D6] focus:ring-[#2F54D6] w-3.5 h-3.5 accent-[#2F54D6] cursor-pointer"
                  />
                  <span className={`text-xs ${isChecked ? 'font-bold text-[#2F54D6]' : 'font-medium'}`}>{val}</span>
                </label>
              );
            })}
          </div>
        </div>
      ))}

    </aside>
  );
};
