import React from 'react';
import { X, Scale, Trash2, ShieldCheck, ShoppingBag, Plus, ArrowLeft } from 'lucide-react';
import { useCompare } from '../context/CompareContext';
import { useCart } from '../context/CartContext';
import { formatBDT } from '../utils/formatters';
import { CategorySlug, Product } from '../types';

interface SpecRowDef {
  key: string;
  label: string;
  getValue: (p: Product) => string | undefined;
}

const CATEGORY_SPEC_CONFIG: Record<CategorySlug | string, SpecRowDef[]> = {
  smartphones: [
    { key: 'price', label: 'Price', getValue: (p) => formatBDT(p.price) },
    { key: 'version', label: 'Version', getValue: (p) => p.variantRegion ? `${p.variantRegion} Version` : 'Global Version' },
    { key: 'ram', label: 'RAM', getValue: (p) => p.specs?.ram },
    { key: 'storage', label: 'Storage', getValue: (p) => p.specs?.storage },
    { key: 'display', label: 'Display', getValue: (p) => p.specs?.display },
    { key: 'chipset', label: 'Chipset', getValue: (p) => p.specs?.chipset || p.specs?.processor },
    { key: 'camera', label: 'Camera', getValue: (p) => p.specs?.camera },
    { key: 'battery', label: 'Battery', getValue: (p) => p.specs?.battery },
    { key: 'charging', label: 'Charging', getValue: (p) => p.specs?.charging },
  ],
  laptops: [
    { key: 'price', label: 'Price', getValue: (p) => formatBDT(p.price) },
    { key: 'cpu', label: 'CPU', getValue: (p) => p.specs?.cpu || p.specs?.processor },
    { key: 'gpu', label: 'GPU', getValue: (p) => p.specs?.gpu },
    { key: 'ram', label: 'RAM', getValue: (p) => p.specs?.ram },
    { key: 'storage', label: 'Storage', getValue: (p) => p.specs?.storage },
    { key: 'display', label: 'Display', getValue: (p) => p.specs?.display || p.specs?.screenSize },
    { key: 'weight', label: 'Weight', getValue: (p) => p.specs?.weight },
  ],
  'pc-components': [
    { key: 'price', label: 'Price', getValue: (p) => formatBDT(p.price) },
    { key: 'gpu', label: 'GPU', getValue: (p) => p.specs?.gpu || (p.name.includes('GeForce') || p.name.includes('Radeon') ? p.brand : undefined) },
    { key: 'vram', label: 'VRAM', getValue: (p) => p.specs?.vram },
    { key: 'architecture', label: 'Architecture', getValue: (p) => p.specs?.architecture },
    { key: 'memoryType', label: 'Memory Type', getValue: (p) => p.specs?.memoryType },
    { key: 'clockSpeed', label: 'Clock Speed', getValue: (p) => p.specs?.clockSpeed },
    { key: 'powerDraw', label: 'Power Draw', getValue: (p) => p.specs?.powerDraw },
  ],
  monitors: [
    { key: 'price', label: 'Price', getValue: (p) => formatBDT(p.price) },
    { key: 'size', label: 'Size', getValue: (p) => p.specs?.screenSize || (p.name.match(/\d{2}-inch/i)?.[0] ?? undefined) },
    { key: 'panel', label: 'Panel', getValue: (p) => p.specs?.panelType },
    { key: 'resolution', label: 'Resolution', getValue: (p) => p.specs?.resolution },
    { key: 'refreshRate', label: 'Refresh Rate', getValue: (p) => p.specs?.refreshRate },
    { key: 'ports', label: 'Ports', getValue: (p) => p.specs?.ports },
  ],
  audio: [
    { key: 'price', label: 'Price', getValue: (p) => formatBDT(p.price) },
    { key: 'connectivity', label: 'Connectivity', getValue: (p) => p.specs?.connectivity },
    { key: 'anc', label: 'ANC', getValue: (p) => p.specs?.anc },
    { key: 'battery', label: 'Battery', getValue: (p) => p.specs?.battery },
    { key: 'waterResistance', label: 'Water Resistance', getValue: (p) => p.specs?.waterResistance },
  ],
  wearables: [
    { key: 'price', label: 'Price', getValue: (p) => formatBDT(p.price) },
    { key: 'display', label: 'Display', getValue: (p) => p.specs?.display },
    { key: 'connectivity', label: 'Connectivity', getValue: (p) => p.specs?.connectivity },
    { key: 'waterResistance', label: 'Water Resistance', getValue: (p) => p.specs?.waterResistance },
    { key: 'battery', label: 'Battery', getValue: (p) => p.specs?.battery },
  ],
  accessories: [
    { key: 'price', label: 'Price', getValue: (p) => formatBDT(p.price) },
    { key: 'battery', label: 'Battery', getValue: (p) => p.specs?.battery },
    { key: 'powerDraw', label: 'Power Output', getValue: (p) => p.specs?.powerDraw },
    { key: 'ports', label: 'Ports', getValue: (p) => p.specs?.ports || p.specs?.connectivity },
    { key: 'weight', label: 'Weight', getValue: (p) => p.specs?.weight },
  ],
};

export const CompareModal: React.FC = () => {
  const { compareProducts, removeFromCompare, clearCompare, isCompareModalOpen, setIsCompareModalOpen } = useCompare();
  const { addToCart } = useCart();

  if (!isCompareModalOpen) return null;

  // Category determination based on first product
  const categoryKey = compareProducts[0]?.category || 'smartphones';
  const categoryLabel = categoryKey.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  
  // Available spec row definitions for this category
  const specDefinitions = CATEGORY_SPEC_CONFIG[categoryKey] || CATEGORY_SPEC_CONFIG.smartphones;

  // Filter only rows where at least one product has a value defined
  const activeSpecRows = specDefinitions.filter(def => {
    return compareProducts.some(p => {
      const val = def.getValue(p);
      return val !== undefined && val !== null && String(val).trim() !== '' && String(val).trim() !== '—';
    });
  });

  const getGridColsClass = (count: number) => {
    if (count === 1) return 'grid-cols-1';
    if (count === 2) return 'grid-cols-2';
    return 'grid-cols-3';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs">
      <div className="relative w-full max-w-5xl bg-white border border-neutral-200 rounded-2xl p-4 sm:p-6 shadow-2xl text-[#1B1E23] text-xs max-h-[92vh] flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3.5 border-b border-neutral-200">
          <div className="flex items-center space-x-2.5">
            <button
              onClick={() => setIsCompareModalOpen(false)}
              className="flex items-center space-x-1 text-[#5B6270] hover:text-[#1B1E23] text-xs font-semibold py-1 px-2 rounded-lg hover:bg-[#F6F1E6] transition-colors mr-1"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
            <div className="p-1.5 bg-[#2F54D6]/10 text-[#2F54D6] rounded-lg">
              <Scale className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-sm sm:text-base font-bold text-[#1B1E23]">
                  {compareProducts.length > 0 ? `${categoryLabel} Technical Comparison` : 'Product Comparison'}
                </h2>
                {compareProducts.length > 0 && (
                  <span className="text-xs font-bold bg-[#F6F1E6] text-[#1B1E23] px-2.5 py-0.5 rounded border border-neutral-200">
                    {compareProducts.length} of 3 items
                  </span>
                )}
              </div>
              <p className="text-[#5B6270] text-xs">Compare specifications, features, and official pricing side-by-side</p>
            </div>
          </div>

          <div className="flex items-center space-x-2 sm:space-x-3">
            {compareProducts.length > 0 && (
              <button
                onClick={clearCompare}
                className="text-[#5B6270] hover:text-[#B23D22] flex items-center space-x-1 font-semibold text-[11px] px-2 py-1 rounded hover:bg-[#FBF0ED] transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Clear All</span>
              </button>
            )}
            <button
              onClick={() => setIsCompareModalOpen(false)}
              className="text-[#5B6270] hover:text-[#1B1E23] p-1.5 rounded-lg hover:bg-[#F6F1E6] transition-colors"
              aria-label="Close comparison"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Comparison Content */}
        {compareProducts.length === 0 ? (
          <div className="py-16 text-center space-y-3">
            <Scale className="w-12 h-12 text-neutral-300 mx-auto" />
            <p className="text-sm font-bold text-[#1B1E23]">No products selected for comparison</p>
            <p className="text-[#5B6270] text-xs max-w-sm mx-auto">
              Click the scale icon on any product card or details view in the catalog to compare up to 3 products in the same category.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto overflow-y-auto my-3 flex-1 space-y-4 pr-1">
            
            {/* Top Product Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {compareProducts.map(p => (
                <div key={p.id} className="bg-[#FAFAFA] border border-neutral-200 rounded-xl p-3.5 flex flex-col justify-between space-y-2.5 relative shadow-2xs">
                  <button
                    onClick={() => removeFromCompare(p.id)}
                    className="absolute top-2 right-2 text-[#5B6270] hover:text-[#B23D22] p-1 rounded-md hover:bg-white transition-colors"
                    title="Remove item"
                  >
                    <X className="w-4 h-4" />
                  </button>

                  <div className="aspect-square w-full max-h-36 bg-white rounded-lg border border-neutral-200 p-2 flex items-center justify-center">
                    <img src={p.images[0]} alt={p.name} className="max-h-full object-contain" />
                  </div>

                  <div>
                    <div className="flex items-center space-x-1.5 mb-1">
                      <span className="text-[10px] font-bold text-[#5B6270] uppercase tracking-wider">{p.brand}</span>
                      {p.variantRegion && (
                        <span className="text-[9px] font-semibold bg-[#F6F1E6] text-[#1B1E23] px-1.5 py-0.2 rounded border border-neutral-200">
                          {p.variantRegion}
                        </span>
                      )}
                    </div>
                    <h3 className="font-semibold text-[#1B1E23] line-clamp-2 text-xs leading-snug mb-1">{p.name}</h3>
                    <p className="text-sm font-black text-[#1B1E23]">{formatBDT(p.price)}</p>
                  </div>

                  <button
                    onClick={() => addToCart(p, 1)}
                    className="w-full bg-[#2F54D6] hover:bg-[#2445B8] text-white font-semibold py-2 rounded-lg transition-colors flex items-center justify-center space-x-1.5 shadow-2xs text-xs"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>Add to Cart</span>
                  </button>
                </div>
              ))}

              {compareProducts.length < 3 && (
                <div className="border border-dashed border-neutral-200 rounded-xl p-4 flex flex-col items-center justify-center text-center space-y-2 text-[#5B6270] min-h-[180px] bg-white">
                  <Plus className="w-6 h-6 text-neutral-300" />
                  <p className="font-semibold text-xs text-[#1B1E23]">Add another {categoryLabel.toLowerCase()}</p>
                  <p className="text-[10px] text-[#5B6270]">Select {3 - compareProducts.length} more item to compare side-by-side</p>
                </div>
              )}
            </div>

            {/* Technical Specification Breakdown Table */}
            <div className="bg-[#FAFAFA] rounded-xl border border-neutral-200 overflow-hidden mt-4">
              <div className="bg-[#F6F1E6] px-3 py-2 border-b border-neutral-200 font-bold text-xs text-[#1B1E23]">
                Specification Matrix ({categoryLabel})
              </div>

              <div className="divide-y divide-neutral-200">
                {activeSpecRows.map(spec => {
                  const values = compareProducts.map(p => spec.getValue(p) || '—');
                  // Check if values differ across products
                  const isDiffering = compareProducts.length > 1 && new Set(values).size > 1;

                  return (
                    <div
                      key={spec.key}
                      className={`grid grid-cols-1 md:grid-cols-4 p-2.5 text-xs transition-colors ${
                        isDiffering ? 'bg-[#F9F8F5]' : 'hover:bg-white'
                      }`}
                    >
                      {/* Spec Label */}
                      <div className="font-semibold text-[#1B1E23] flex items-center mb-1 md:mb-0 text-xs">
                        <span>{spec.label}</span>
                      </div>

                      {/* Product Spec Values */}
                      <div className={`col-span-1 md:col-span-3 grid ${getGridColsClass(compareProducts.length)} gap-3`}>
                        {compareProducts.map((p) => {
                          const val = spec.getValue(p) || '—';
                          return (
                            <div
                              key={p.id}
                              className={`p-2 rounded-lg border text-xs leading-snug ${
                                isDiffering
                                  ? 'bg-white border-neutral-200 font-semibold text-[#1B1E23]'
                                  : 'bg-transparent border-transparent text-[#5B6270]'
                              }`}
                            >
                              <span className="text-[10px] font-bold text-[#5B6270] block md:hidden mb-0.5">
                                {p.brand} {p.name.slice(0, 18)}...:
                              </span>
                              <span>{val}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
};

