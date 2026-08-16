import React from 'react';
import { X, ShoppingBag, Plus, Minus, Trash2, ArrowRight, ShieldCheck } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatBDT } from '../utils/formatters';

interface CartDrawerProps {
  onProceedCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({ onProceedCheckout }) => {
  const { cart, updateQuantity, removeFromCart, subtotal, isCartOpen, setIsCartOpen, clearCart } = useCart();

  if (!isCartOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs">
      <div className="w-full max-w-md bg-white border-l border-neutral-200 h-full flex flex-col justify-between shadow-2xl text-[#1B1E23] text-xs">
        
        {/* Header */}
        <div className="p-4 border-b border-neutral-200 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 bg-[#2F54D6]/10 text-[#2F54D6] rounded-lg">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-bold text-sm text-[#1B1E23]">Shopping Cart ({cart.length})</h2>
              <p className="text-[11px] text-[#5B6270]">Express Doorstep Delivery & Cash on Delivery</p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {cart.length > 0 && (
              <button
                onClick={clearCart}
                className="text-[#5B6270] hover:text-[#B23D22] text-[11px] font-semibold mr-1"
              >
                Clear
              </button>
            )}
            <button
              onClick={() => setIsCartOpen(false)}
              className="text-[#5B6270] hover:text-[#1B1E23] p-1.5 rounded-lg hover:bg-[#F6F1E6] transition-colors"
              aria-label="Close cart"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Cart Items List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {cart.length === 0 ? (
            <div className="py-20 text-center space-y-3 text-[#5B6270]">
              <ShoppingBag className="w-12 h-12 mx-auto text-neutral-300" />
              <p className="font-bold text-[#1B1E23] text-sm">Your cart is empty</p>
              <p className="text-xs max-w-xs mx-auto text-[#5B6270]">Explore our catalog to add laptops, smartphones, components or accessories.</p>
            </div>
          ) : (
            cart.map(item => (
              <div key={item.product.id} className="bg-[#FAFAFA] border border-neutral-200 rounded-xl p-3 flex space-x-3 items-center">
                <img
                  src={item.product.images[0]}
                  alt={item.product.name}
                  className="w-14 h-14 object-contain bg-white rounded-lg border border-neutral-200 p-1 shrink-0"
                />

                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-[#1B1E23] truncate text-xs">{item.product.name}</h4>
                  <p className="text-[#1B1E23] font-bold text-xs mt-0.5">{formatBDT(item.product.price)}</p>
                  
                  {/* Quantity controls */}
                  <div className="flex items-center space-x-2 mt-2">
                    <button
                      onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                      className="w-5 h-5 bg-white border border-neutral-200 rounded flex items-center justify-center hover:bg-[#F6F1E6] transition-colors"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-3 h-3 text-[#1B1E23]" />
                    </button>
                    <span className="font-semibold text-[#1B1E23] px-1 text-xs">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                      className="w-5 h-5 bg-white border border-neutral-200 rounded flex items-center justify-center hover:bg-[#F6F1E6] transition-colors"
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-3 h-3 text-[#1B1E23]" />
                    </button>
                  </div>
                </div>

                <button
                  onClick={() => removeFromCart(item.product.id)}
                  className="p-1.5 text-[#5B6270] hover:text-[#B23D22] transition-colors"
                  title="Remove item"
                  aria-label="Remove item"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Footer Checkout Summary */}
        {cart.length > 0 && (
          <div className="p-4 border-t border-neutral-200 bg-white space-y-3">
            <div className="flex justify-between text-[#5B6270] text-xs">
              <span>Subtotal</span>
              <span className="text-[#1B1E23] font-bold text-sm">{formatBDT(subtotal)}</span>
            </div>

            <div className="flex justify-between items-center bg-[#F6F1E6] p-2.5 rounded-lg border border-neutral-200/80 text-[11px] text-[#5B6270]">
              <span className="flex items-center text-[#1F7A5C] font-semibold">
                <ShieldCheck className="w-3.5 h-3.5 mr-1 text-[#1F7A5C]" /> Official Warranty Included
              </span>
              <span>Express Delivery</span>
            </div>

            <button
              onClick={() => {
                setIsCartOpen(false);
                onProceedCheckout();
              }}
              className="w-full bg-[#2F54D6] hover:bg-[#2445B8] text-white font-semibold py-3 rounded-xl transition-colors shadow-xs flex items-center justify-center space-x-2 text-sm"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

      </div>
    </div>
  );
};
