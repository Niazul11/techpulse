import React from 'react';
import { Home, Heart, ShoppingBag, User, Truck } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';

interface MobileBottomNavProps {
  activeTab: string;
  onNavigateTab: (tab: 'home' | 'wishlist' | 'orders' | 'account' | 'admin') => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeTab,
  onNavigateTab,
}) => {
  const { itemCount, setIsCartOpen } = useCart();
  const { wishlistIds } = useWishlist();

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-neutral-200 py-2 px-4 md:hidden shadow-lg">
      <div className="flex items-center justify-around">
        
        {/* Home */}
        <button
          onClick={() => onNavigateTab('home')}
          className={`flex flex-col items-center text-[10px] font-semibold transition-colors ${
            activeTab === 'home' ? 'text-[#2F54D6]' : 'text-[#5B6270] hover:text-[#1B1E23]'
          }`}
        >
          <Home className="w-5 h-5 mb-0.5" />
          <span>Catalog</span>
        </button>

        {/* Wishlist */}
        <button
          onClick={() => onNavigateTab('wishlist')}
          className={`relative flex flex-col items-center text-[10px] font-semibold transition-colors ${
            activeTab === 'wishlist' ? 'text-[#2F54D6]' : 'text-[#5B6270] hover:text-[#1B1E23]'
          }`}
        >
          <Heart className="w-5 h-5 mb-0.5" />
          <span>Saved</span>
          {wishlistIds.length > 0 && (
            <span className="absolute -top-1 right-1 bg-[#B23D22] text-white font-bold text-[9px] w-3.5 h-3.5 rounded-full flex items-center justify-center">
              {wishlistIds.length}
            </span>
          )}
        </button>

        {/* Cart */}
        <button
          onClick={() => setIsCartOpen(true)}
          className="relative flex flex-col items-center text-[10px] font-semibold text-[#5B6270] hover:text-[#1B1E23] transition-colors"
        >
          <ShoppingBag className="w-5 h-5 mb-0.5" />
          <span>Cart</span>
          {itemCount > 0 && (
            <span className="absolute -top-1 right-1 bg-[#2F54D6] text-white font-bold text-[9px] w-3.5 h-3.5 rounded-full flex items-center justify-center">
              {itemCount}
            </span>
          )}
        </button>

        {/* Orders */}
        <button
          onClick={() => onNavigateTab('orders')}
          className={`flex flex-col items-center text-[10px] font-semibold transition-colors ${
            activeTab === 'orders' ? 'text-[#2F54D6]' : 'text-[#5B6270] hover:text-[#1B1E23]'
          }`}
        >
          <Truck className="w-5 h-5 mb-0.5" />
          <span>Orders</span>
        </button>

        {/* Account */}
        <button
          onClick={() => onNavigateTab('account')}
          className={`flex flex-col items-center text-[10px] font-semibold transition-colors ${
            activeTab === 'account' ? 'text-[#2F54D6]' : 'text-[#5B6270] hover:text-[#1B1E23]'
          }`}
        >
          <User className="w-5 h-5 mb-0.5" />
          <span>Account</span>
        </button>

      </div>
    </div>
  );
};
