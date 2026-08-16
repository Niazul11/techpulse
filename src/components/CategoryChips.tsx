import React from 'react';
import { CATEGORIES } from '../data/categories';
import { CategorySlug } from '../types';

interface CategoryChipsProps {
  selectedCategory: CategorySlug | 'all';
  onSelectCategory: (category: CategorySlug | 'all') => void;
}

export const CategoryChips: React.FC<CategoryChipsProps> = ({
  selectedCategory,
  onSelectCategory,
}) => {
  return (
    <div className="flex items-center space-x-2 overflow-x-auto no-scrollbar py-1">
      <button
        id="category-chip-all"
        onClick={() => onSelectCategory('all')}
        className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all duration-200 cursor-pointer border ${
          selectedCategory === 'all'
            ? 'bg-[#1B1E23] text-white border-[#1B1E23] shadow-xs'
            : 'bg-white text-[#5B6270] hover:text-[#1B1E23] hover:bg-neutral-50 border-neutral-200/90'
        }`}
      >
        All Products
      </button>

      {CATEGORIES.map(cat => (
        <button
          key={cat.id}
          id={`category-chip-${cat.slug}`}
          onClick={() => onSelectCategory(cat.slug)}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all duration-200 cursor-pointer border ${
            selectedCategory === cat.slug
              ? 'bg-[#1B1E23] text-white border-[#1B1E23] shadow-xs'
              : 'bg-white text-[#5B6270] hover:text-[#1B1E23] hover:bg-neutral-50 border-neutral-200/90'
          }`}
        >
          {cat.name}
        </button>
      ))}
    </div>
  );
};

