import React, { createContext, useContext, useState, useEffect } from 'react';
import { Product } from '../types';

interface CompareContextType {
  compareProducts: Product[];
  addToCompare: (product: Product) => { success: boolean; message?: string };
  removeFromCompare: (productId: string) => void;
  clearCompare: () => void;
  isInCompare: (productId: string) => boolean;
  isCompareModalOpen: boolean;
  setIsCompareModalOpen: (open: boolean) => void;
  compareToast: string | null;
  dismissCompareToast: () => void;
}

const CompareContext = createContext<CompareContextType | undefined>(undefined);

export const CompareProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [compareProducts, setCompareProducts] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem('tp_compare_products');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);
  const [compareToast, setCompareToast] = useState<string | null>(null);

  // Persist compare products to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('tp_compare_products', JSON.stringify(compareProducts));
    } catch {
      // Ignore storage write issues
    }
  }, [compareProducts]);

  // Auto-dismiss toast after 3.5 seconds
  useEffect(() => {
    if (!compareToast) return;
    const timer = setTimeout(() => {
      setCompareToast(null);
    }, 3500);
    return () => clearTimeout(timer);
  }, [compareToast]);

  const showToast = (message: string) => {
    setCompareToast(message);
  };

  const dismissCompareToast = () => {
    setCompareToast(null);
  };

  const addToCompare = (product: Product): { success: boolean; message?: string } => {
    // Check if already in comparison
    if (compareProducts.some(p => p.id === product.id)) {
      showToast('Product is already in comparison.');
      return { success: false, message: 'Product is already in comparison.' };
    }

    // Check category match if comparison already has items
    if (compareProducts.length > 0) {
      const currentCategory = compareProducts[0].category;
      if (product.category !== currentCategory) {
        showToast('Compare products from the same category.');
        return { success: false, message: 'Compare products from the same category.' };
      }
    }

    // Max 3 products
    if (compareProducts.length >= 3) {
      showToast('You can compare a maximum of 3 products at a time.');
      return { success: false, message: 'You can compare a maximum of 3 products at a time.' };
    }

    setCompareProducts(prev => [...prev, product]);
    showToast(`Added to comparison (${compareProducts.length + 1}/3).`);
    return { success: true };
  };

  const removeFromCompare = (productId: string) => {
    setCompareProducts(prev => prev.filter(p => p.id !== productId));
  };

  const clearCompare = () => {
    setCompareProducts([]);
    showToast('Comparison list cleared.');
  };

  const isInCompare = (productId: string) => compareProducts.some(p => p.id === productId);

  return (
    <CompareContext.Provider value={{
      compareProducts,
      addToCompare,
      removeFromCompare,
      clearCompare,
      isInCompare,
      isCompareModalOpen,
      setIsCompareModalOpen,
      compareToast,
      dismissCompareToast,
    }}>
      {children}
    </CompareContext.Provider>
  );
};

export const useCompare = () => {
  const context = useContext(CompareContext);
  if (!context) {
    throw new Error('useCompare must be used within a CompareProvider');
  }
  return context;
};

