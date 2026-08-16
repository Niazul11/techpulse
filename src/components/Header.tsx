import React, { useState } from 'react';
import { 
  Search, 
  ShoppingCart, 
  Heart, 
  Scale, 
  User, 
  ShieldCheck, 
  Truck, 
  ChevronDown,
  Menu,
  X,
  LogOut,
  LayoutDashboard
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useCompare } from '../context/CompareContext';
import { useAuth } from '../context/AuthContext';
import { CategorySlug, Product } from '../types';
import { CATEGORIES } from '../data/categories';
import { formatBDT } from '../utils/formatters';
import { TechPulseLogo } from './TechPulseLogo';

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedCategory: CategorySlug | 'all';
  onCategorySelect: (category: CategorySlug | 'all') => void;
  onOpenAuth: () => void;
  onNavigateTab: (tab: 'home' | 'wishlist' | 'orders' | 'account' | 'admin') => void;
  activeTab: string;
  allProducts: Product[];
  onSelectProduct: (product: Product) => void;
}

export const Header: React.FC<HeaderProps> = ({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategorySelect,
  onOpenAuth,
  onNavigateTab,
  activeTab,
  allProducts,
  onSelectProduct,
}) => {
  const { itemCount, setIsCartOpen } = useCart();
  const { wishlistIds } = useWishlist();
  const { compareProducts, setIsCompareModalOpen } = useCompare();
  const { currentUser, userProfile, isAdmin, logout } = useAuth();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);

  // Quick Search Autocomplete Suggestions
  const searchSuggestions = searchQuery.trim()
    ? allProducts.filter(p => {
        const queryTerms = searchQuery.toLowerCase().trim().split(/\s+/);
        const productSpecsText = p.specs ? Object.values(p.specs).join(' ').toLowerCase() : '';
        const searchableText = `${p.brand} ${p.name} ${p.category} ${p.description || ''} ${productSpecsText}`.toLowerCase();
        return queryTerms.every(term => searchableText.includes(term));
      }).slice(0, 5)
    : [];

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-neutral-200 text-[#1B1E23] shadow-xs">
      {/* Top Banner - Value Highlights */}
      <div className="bg-[#F6F1E6] text-[#5B6270] text-xs py-1.5 px-4 border-b border-neutral-200/80">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-5 text-xs">
            <span className="inline-flex items-center text-[#1F7A5C] font-bold">
              <ShieldCheck className="w-3.5 h-3.5 mr-1.5 text-[#1F7A5C]" />
              Official Brand Warranty
            </span>
            <span className="hidden sm:inline-flex items-center text-[#5B6270] font-medium">
              <Truck className="w-3.5 h-3.5 mr-1.5 text-[#5B6270]" />
              Inside Dhaka ৳80 • Outside Dhaka ৳150 • Cash on Delivery
            </span>
          </div>

          <div className="flex items-center space-x-3">
            <span className="hidden md:inline-block text-[#1B1E23] font-semibold text-[11px]">
              Customer Support: 09612-000000
            </span>
          </div>
        </div>
      </div>

      {/* Main Header Bar */}
      <div className="max-w-7xl mx-auto px-4 py-3">
        <div className="flex items-center justify-between gap-4">
          
          {/* Brand Logo */}
          <div className="flex items-center space-x-3">
            <button 
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden text-[#5B6270] hover:text-[#1B1E23] p-1"
              aria-label="Toggle Navigation Menu"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>

            <button 
              onClick={() => { onNavigateTab('home'); onCategorySelect('all'); }}
              className="flex items-center text-left"
              aria-label="TechPulse Home"
            >
              <TechPulseLogo size="md" showTagline={true} />
            </button>
          </div>

          {/* Search Bar with Autocomplete Dropdown */}
          <div className="flex-1 max-w-xl relative hidden md:block">
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  onSearchChange(e.target.value);
                  setShowSearchDropdown(true);
                }}
                onFocus={() => setShowSearchDropdown(true)}
                onBlur={() => setTimeout(() => setShowSearchDropdown(false), 200)}
                placeholder="Search laptops, smartphones, components, monitors..."
                className="w-full bg-[#F6F1E6] hover:bg-[#F2ECE0] focus:bg-white border border-neutral-200 focus:border-[#2F54D6] rounded-xl px-4 py-2 pl-9 pr-9 text-xs text-[#1B1E23] placeholder-[#5B6270] outline-hidden transition-colors"
              />
              <Search className="w-4 h-4 text-[#5B6270] absolute left-3 top-2.5" />
              {searchQuery && (
                <button
                  onClick={() => onSearchChange('')}
                  className="absolute right-3 top-2.5 text-[#5B6270] hover:text-[#1B1E23] text-xs font-semibold"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Quick Search Suggestions */}
            {showSearchDropdown && searchSuggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1.5 bg-white border border-neutral-200 rounded-xl shadow-lg overflow-hidden z-50">
                <div className="p-2 text-[10px] font-bold text-[#5B6270] uppercase tracking-wider px-3 border-b border-neutral-100 bg-[#F6F1E6]">
                  Matching Catalog Products
                </div>
                {searchSuggestions.map(p => (
                  <button
                    key={p.id}
                    onClick={() => {
                      onSelectProduct(p);
                      setShowSearchDropdown(false);
                    }}
                    className="w-full text-left px-3 py-2.5 hover:bg-[#F6F1E6] flex items-center space-x-3 transition-colors border-b border-neutral-100 last:border-0"
                  >
                    <img src={p.images[0]} alt={p.name} className="w-8 h-8 object-contain rounded bg-white border border-neutral-200 p-0.5" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-[#1B1E23] truncate">{p.name}</p>
                      <p className="text-[11px] text-[#2F54D6] font-bold">{formatBDT(p.price)}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Action Icons & User Controls */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            
            {/* Compare Badge */}
            <button
              onClick={() => setIsCompareModalOpen(true)}
              className="relative p-2 text-[#5B6270] hover:text-[#1B1E23] hover:bg-[#F6F1E6] rounded-lg transition-colors"
              title="Compare Products"
            >
              <Scale className="w-5 h-5" />
              {compareProducts.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-[#2F54D6] text-white font-bold text-[10px] w-4 h-4 rounded-full flex items-center justify-center shadow-xs">
                  {compareProducts.length}
                </span>
              )}
            </button>

            {/* Wishlist Badge */}
            <button
              onClick={() => onNavigateTab('wishlist')}
              className={`relative p-2 rounded-lg transition-colors ${
                activeTab === 'wishlist' ? 'text-[#2F54D6] bg-[#2F54D6]/10' : 'text-[#5B6270] hover:text-[#1B1E23] hover:bg-[#F6F1E6]'
              }`}
              title="Saved Items"
            >
              <Heart className="w-5 h-5" />
              {wishlistIds.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-[#B23D22] text-white font-bold text-[10px] w-4 h-4 rounded-full flex items-center justify-center shadow-xs">
                  {wishlistIds.length}
                </span>
              )}
            </button>

            {/* Cart Drawer Trigger */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative p-2 text-[#5B6270] hover:text-[#1B1E23] hover:bg-[#F6F1E6] rounded-lg transition-colors flex items-center space-x-1"
              title="Cart"
            >
              <ShoppingCart className="w-5 h-5" />
              {itemCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-[#2F54D6] text-white font-bold text-[10px] w-4 h-4 rounded-full flex items-center justify-center shadow-xs">
                  {itemCount}
                </span>
              )}
            </button>

            {/* Admin Portal Shortcut */}
            {isAdmin && (
              <button
                onClick={() => onNavigateTab('admin')}
                className={`hidden sm:flex items-center space-x-1.5 text-xs px-3 py-1.5 rounded-lg border font-semibold transition-colors ${
                  activeTab === 'admin' 
                    ? 'bg-[#2F54D6] text-white border-[#2F54D6]' 
                    : 'bg-white text-[#2F54D6] border-[#2F54D6]/30 hover:bg-[#2F54D6]/10'
                }`}
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                <span>Admin</span>
              </button>
            )}

            {/* User Account / Login Button */}
            <div className="relative">
              {currentUser ? (
                <button
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="flex items-center space-x-2 bg-white hover:bg-[#F6F1E6] px-3 py-1.5 rounded-lg border border-neutral-200 text-xs font-semibold text-[#1B1E23] transition-colors"
                >
                  <User className="w-4 h-4 text-[#2F54D6]" />
                  <span className="max-w-[100px] truncate hidden sm:inline-block">
                    {userProfile?.name || 'Account'}
                  </span>
                  <ChevronDown className="w-3 h-3 text-[#5B6270]" />
                </button>
              ) : (
                <button
                  onClick={onOpenAuth}
                  className="bg-[#2F54D6] hover:bg-[#2445B8] text-white font-semibold text-xs px-4 py-2 rounded-lg transition-colors shadow-xs"
                >
                  Sign In
                </button>
              )}

              {/* User Dropdown */}
              {isUserMenuOpen && currentUser && (
                <div className="absolute right-0 mt-2 w-52 bg-white border border-neutral-200 rounded-xl shadow-lg py-1 z-50 text-xs">
                  <div className="px-3 py-2 border-b border-neutral-100 bg-[#F6F1E6]">
                    <p className="font-bold text-[#1B1E23] truncate">{userProfile?.name}</p>
                    <p className="text-[#5B6270] text-[11px] truncate">{currentUser.email}</p>
                  </div>

                  <button
                    onClick={() => {
                      onNavigateTab('account');
                      setIsUserMenuOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 hover:bg-[#F6F1E6] text-[#1B1E23] flex items-center space-x-2 font-medium"
                  >
                    <User className="w-3.5 h-3.5 text-[#2F54D6]" />
                    <span>Profile & Delivery Address</span>
                  </button>

                  <button
                    onClick={() => {
                      onNavigateTab('orders');
                      setIsUserMenuOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 hover:bg-[#F6F1E6] text-[#1B1E23] flex items-center space-x-2 font-medium"
                  >
                    <Truck className="w-3.5 h-3.5 text-[#2F54D6]" />
                    <span>Orders & Tracking</span>
                  </button>

                  {isAdmin && (
                    <button
                      onClick={() => {
                        onNavigateTab('admin');
                        setIsUserMenuOpen(false);
                      }}
                      className="w-full text-left px-3 py-2 hover:bg-[#F6F1E6] text-[#2F54D6] font-semibold flex items-center space-x-2"
                    >
                      <LayoutDashboard className="w-3.5 h-3.5 text-[#2F54D6]" />
                      <span>Admin Management</span>
                    </button>
                  )}

                  <div className="border-t border-neutral-100 my-1"></div>

                  <button
                    onClick={() => {
                      logout();
                      setIsUserMenuOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 hover:bg-[#FBF0ED] text-[#B23D22] font-semibold flex items-center space-x-2"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>

          </div>
        </div>

        {/* Mobile Search Input */}
        <div className="mt-3 md:hidden">
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search catalog..."
              className="w-full bg-[#F6F1E6] border border-neutral-200 rounded-lg pl-9 pr-8 py-2 text-xs text-[#1B1E23] placeholder-[#5B6270] outline-hidden focus:border-[#2F54D6]"
            />
            <Search className="w-3.5 h-3.5 text-[#5B6270] absolute left-3 top-2.5" />
          </div>
        </div>

        {/* Navigation Categories Strip */}
        <div className="hidden lg:flex items-center space-x-6 mt-3 pt-2 border-t border-neutral-200 text-xs font-semibold text-[#5B6270] overflow-x-auto no-scrollbar">
          <button
            onClick={() => onCategorySelect('all')}
            className={`transition-colors pb-1.5 whitespace-nowrap border-b-2 ${
              selectedCategory === 'all' 
                ? 'text-[#2F54D6] border-[#2F54D6]' 
                : 'border-transparent hover:text-[#1B1E23]'
            }`}
          >
            All Products
          </button>
          {CATEGORIES.map(cat => (
            <button
              key={cat.id}
              onClick={() => {
                onCategorySelect(cat.slug);
                onNavigateTab('home');
              }}
              className={`transition-colors pb-1.5 whitespace-nowrap border-b-2 ${
                selectedCategory === cat.slug 
                  ? 'text-[#2F54D6] border-[#2F54D6]' 
                  : 'border-transparent hover:text-[#1B1E23]'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {isMobileMenuOpen && (
        <div className="lg:hidden bg-white border-b border-neutral-200 px-4 py-3 space-y-1">
          <p className="text-[10px] font-bold text-[#5B6270] uppercase tracking-wider mb-1">
            Categories
          </p>
          <button
            onClick={() => {
              onCategorySelect('all');
              setIsMobileMenuOpen(false);
            }}
            className={`w-full text-left py-2 px-3 rounded-lg text-xs font-semibold ${
              selectedCategory === 'all' ? 'bg-[#2F54D6]/10 text-[#2F54D6]' : 'text-[#1B1E23] hover:bg-[#F6F1E6]'
            }`}
          >
            All Products
          </button>
          {CATEGORIES.map(cat => (
            <button
              key={cat.id}
              onClick={() => {
                onCategorySelect(cat.slug);
                setIsMobileMenuOpen(false);
                onNavigateTab('home');
              }}
              className={`w-full text-left py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-between ${
                selectedCategory === cat.slug ? 'bg-[#2F54D6]/10 text-[#2F54D6]' : 'text-[#1B1E23] hover:bg-[#F6F1E6]'
              }`}
            >
              <span>{cat.name}</span>
            </button>
          ))}
        </div>
      )}
    </header>
  );
};
