import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import type { CartItem, Product } from '../types';

const STORAGE_KEY = 'techpulse-cart';

interface CartValue {
  items: CartItem[];
  count: number;
  subtotal: number;
  add: (product: Product, quantity?: number) => void;
  setQuantity: (productId: string, quantity: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
}

const CartContext = createContext<CartValue | null>(null);

function loadCart(): CartItem[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
  } catch {
    return [];
  }
}

// The cart is kept in the browser (localStorage), so it survives a page refresh.
export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(loadCart);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const setQuantity = (productId: string, quantity: number) =>
    setItems((list) =>
      list.map((item) =>
        item.product.id === productId ? { ...item, quantity: Math.max(1, Math.min(quantity, item.product.stock)) } : item,
      ),
    );

  const value: CartValue = {
    items,
    count: items.reduce((n, item) => n + item.quantity, 0),
    subtotal: items.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    add(product, quantity = 1) {
      setItems((list) => {
        const existing = list.find((item) => item.product.id === product.id);
        if (existing) {
          return list.map((item) =>
            item === existing ? { ...item, quantity: Math.min(item.quantity + quantity, product.stock) } : item,
          );
        }
        return [...list, { product, quantity: Math.min(quantity, product.stock) }];
      });
    },
    setQuantity,
    remove: (productId) => setItems((list) => list.filter((item) => item.product.id !== productId)),
    clear: () => setItems([]),
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error('useCart must be used inside CartProvider');
  return value;
}
