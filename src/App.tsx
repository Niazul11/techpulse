import React, { useState, useEffect, useMemo } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider, useCart } from './context/CartContext';
import { WishlistProvider, useWishlist } from './context/WishlistContext';
import { CompareProvider, useCompare } from './context/CompareContext';

import { Header } from './components/Header';
import { HeroPromos } from './components/HeroPromos';
import { CategoryChips } from './components/CategoryChips';
import { FilterSidebar } from './components/FilterSidebar';
import { ProductCard } from './components/ProductCard';
import { ProductDetailsModal } from './components/ProductDetailsModal';
import { CompareModal } from './components/CompareModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { OrderConfirmationModal } from './components/OrderConfirmationModal';
import { MobileBottomNav } from './components/MobileBottomNav';
import { AuthModal } from './components/AuthModal';
import { PaymentBadgesGroup } from './components/PaymentLogos';
import { TechPulseLogo } from './components/TechPulseLogo';

import { DEMO_PRODUCTS } from './data/demoProducts';
import { CATEGORIES } from './data/categories';
import { Product, CategorySlug, FilterState, Order, UserProfile } from './types';
import { formatBDT } from './utils/formatters';
import { getProductsFromFirestore, createProductInFirestore } from './services/productService';
import { subscribeToUserOrders, subscribeToAllOrders, updateOrderStatusInFirestore } from './services/orderService';
import { seedFirestoreDatabase } from './services/seedService';
import { 
  Heart, 
  Truck, 
  User as UserIcon, 
  LayoutDashboard, 
  Package, 
  Plus, 
  Save, 
  Search,
  ShieldCheck,
  Scale,
  SlidersHorizontal,
  Database,
  RefreshCw,
  X
} from 'lucide-react';

// Inner App Content with Access to Contexts
const AppContent: React.FC = () => {
  const { currentUser, userProfile, isAdmin, updateUserProfileState } = useAuth();
  const { wishlistIds } = useWishlist();
  const { 
    compareProducts, 
    isCompareModalOpen, 
    setIsCompareModalOpen, 
    clearCompare, 
    compareToast, 
    dismissCompareToast 
  } = useCompare();

  // Products state backed by Firestore with immediate fallback
  const [products, setProducts] = useState<Product[]>(DEMO_PRODUCTS);
  const [loadingProducts, setLoadingProducts] = useState<boolean>(true);
  const [selectedCategory, setSelectedCategory] = useState<CategorySlug | 'all'>('all');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  
  // Navigation active tab
  const [activeTab, setActiveTab] = useState<'home' | 'wishlist' | 'orders' | 'account' | 'admin'>('home');

  // Modals visibility
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  // Seeding state for Admin
  const [isSeeding, setIsSeeding] = useState(false);
  const [seedStatus, setSeedStatus] = useState('');

  // Filter state
  const [filters, setFilters] = useState<FilterState>({
    searchQuery: '',
    category: 'all',
    brands: [],
    minPrice: 0,
    maxPrice: 350000,
    inStockOnly: false,
    specFilters: {},
    sortBy: 'featured',
  });

  // User orders state
  const [userOrders, setUserOrders] = useState<Order[]>([]);
  const [allAdminOrders, setAllAdminOrders] = useState<Order[]>([]);

  // Fetch real-time products from Cloud Firestore
  useEffect(() => {
    let isMounted = true;
    getProductsFromFirestore().then((fetched) => {
      if (isMounted) {
        if (fetched && fetched.length > 0) {
          setProducts(fetched);
        }
        setLoadingProducts(false);
      }
    }).catch(err => {
      console.warn('Error fetching Firestore products:', err);
      if (isMounted) setLoadingProducts(false);
    });
    return () => { isMounted = false; };
  }, []);

  // Listen for real-time order updates
  useEffect(() => {
    if (!currentUser) {
      setUserOrders([]);
      setAllAdminOrders([]);
      return;
    }

    if (isAdmin) {
      const unsubAdmin = subscribeToAllOrders((orders) => {
        setAllAdminOrders(orders);
      });
      const unsubUser = subscribeToUserOrders(currentUser.uid, currentUser.email, (orders) => {
        setUserOrders(orders);
      });
      return () => {
        unsubAdmin();
        unsubUser();
      };
    } else {
      const unsubUser = subscribeToUserOrders(currentUser.uid, currentUser.email, (orders) => {
        setUserOrders(orders);
      });
      return () => unsubUser();
    }
  }, [currentUser, isAdmin]);

  // Saved profile form state
  const [profileName, setProfileName] = useState(userProfile?.name || '');
  const [profilePhone, setProfilePhone] = useState(userProfile?.phone || '');
  const [profileStreet, setProfileStreet] = useState(userProfile?.address?.street || '');
  const [profileDistrict, setProfileDistrict] = useState(userProfile?.address?.district || 'Dhaka');
  const [profileDivision, setProfileDivision] = useState(userProfile?.address?.division || 'Dhaka');
  const [profileSavedMsg, setProfileSavedMsg] = useState('');

  useEffect(() => {
    if (userProfile) {
      setProfileName(userProfile.name || '');
      setProfilePhone(userProfile.phone || '');
      setProfileStreet(userProfile.address?.street || '');
      setProfileDistrict(userProfile.address?.district || 'Dhaka');
      setProfileDivision(userProfile.address?.division || 'Dhaka');
    }
  }, [userProfile]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    try {
      const updatedProfile: UserProfile = {
        uid: currentUser.uid,
        email: currentUser.email || '',
        name: profileName,
        phone: profilePhone,
        address: {
          street: profileStreet,
          district: profileDistrict,
          division: profileDivision,
          postalCode: '1200',
        },
        createdAt: userProfile?.createdAt || new Date().toISOString(),
      };
      await updateUserProfileState(updatedProfile);
      setProfileSavedMsg('Profile and default delivery address saved successfully!');
      setTimeout(() => setProfileSavedMsg(''), 3000);
    } catch (err: any) {
      console.error('Save profile error:', err);
    }
  };

  const handleSeedDatabase = async () => {
    setIsSeeding(true);
    setSeedStatus('');
    try {
      const result = await seedFirestoreDatabase(true);
      setSeedStatus(result.message);
      if (result.success) {
        const refreshed = await getProductsFromFirestore();
        if (refreshed.length > 0) setProducts(refreshed);
      }
    } catch (err: any) {
      setSeedStatus('Seeding failed: ' + (err?.message || 'Error'));
    } finally {
      setIsSeeding(false);
    }
  };

  // Filter & Sort Logic
  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      // Category match
      if (selectedCategory !== 'all' && product.category !== selectedCategory) {
        return false;
      }

      // Search query - multi-term search across brand, name, category, description, and specs
      if (filters.searchQuery.trim()) {
        const queryTerms = filters.searchQuery.toLowerCase().trim().split(/\s+/);
        const productSpecsText = product.specs ? Object.values(product.specs).join(' ').toLowerCase() : '';
        const searchableText = `${product.brand} ${product.name} ${product.category} ${product.description || ''} ${productSpecsText}`.toLowerCase();
        
        const allTermsMatch = queryTerms.every(term => searchableText.includes(term));
        if (!allTermsMatch) return false;
      }

      // In stock filter
      if (filters.inStockOnly && product.stock <= 0) {
        return false;
      }

      // Price range
      if (product.price < filters.minPrice || product.price > filters.maxPrice) {
        return false;
      }

      // Brand selection (strictly normalized)
      if (filters.brands.length > 0) {
        const matchesSelectedBrand = filters.brands.some(
          b => b.trim().toLowerCase() === product.brand.trim().toLowerCase()
        );
        if (!matchesSelectedBrand) return false;
      }

      // Spec filters
      for (const [specKey, selectedVals] of Object.entries(filters.specFilters)) {
        const vals = selectedVals as string[];
        if (vals && vals.length > 0 && product.specs) {
          // Normalize specKey mapping to product.specs property names
          let productSpecVal: string | undefined = undefined;
          const keyLower = specKey.toLowerCase();

          if (keyLower.includes('ram')) {
            productSpecVal = product.specs.ram;
          } else if (keyLower.includes('storage')) {
            productSpecVal = product.specs.storage;
          } else if (keyLower.includes('vram')) {
            productSpecVal = product.specs.vram;
          } else if (keyLower.includes('refresh')) {
            productSpecVal = product.specs.refreshRate;
          } else if (keyLower.includes('memory') || keyLower.includes('interface')) {
            productSpecVal = product.specs.memoryType;
          } else {
            productSpecVal = (product.specs as any)[keyLower];
          }

          if (!productSpecVal) {
            return false;
          }

          // Check if any selected val matches the product spec
          const matches = vals.some(v => {
            const cleanV = v.toLowerCase().replace(/\s+/g, '');
            const cleanProductVal = String(productSpecVal).toLowerCase().replace(/\s+/g, '');
            
            // For RAM / VRAM / Storage: e.g. "6gb", "8gb", "16gb", "1 tb"
            const numMatchV = v.match(/^(\d+)\s*(gb|tb)?/i);
            if (numMatchV) {
              const numV = numMatchV[1];
              // Match exact number pattern like "6 GB" or "6GB"
              const regex = new RegExp(`\\b${numV}\\s*(?:gb|tb|g| unified)?\\b`, 'i');
              if (regex.test(String(productSpecVal))) return true;
            }

            return cleanProductVal.includes(cleanV) || cleanV === cleanProductVal;
          });

          if (!matches) {
            return false;
          }
        }
      }

      return true;
    }).sort((a, b) => {
      if (filters.sortBy === 'price-low' || filters.sortBy === 'price-asc') return a.price - b.price;
      if (filters.sortBy === 'price-high' || filters.sortBy === 'price-desc') return b.price - a.price;
      if (filters.sortBy === 'rating') return b.rating - a.rating;
      if (filters.sortBy === 'newest') return (b.isNewArrival ? 1 : 0) - (a.isNewArrival ? 1 : 0);
      return b.rating - a.rating; // default featured
    });
  }, [products, selectedCategory, filters]);

  // Admin New Product Modal/Form State
  const [newProductName, setNewProductName] = useState('');
  const [newProductBrand, setNewProductBrand] = useState('');
  const [newProductCategory, setNewProductCategory] = useState<CategorySlug>('smartphones');
  const [newProductPrice, setNewProductPrice] = useState('');
  const [newProductStock, setNewProductStock] = useState('10');
  const [newProductImg, setNewProductImg] = useState('');

  const handleAddProductAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProductName || !newProductPrice) return;
    const created: Product = {
      id: 'prod_' + Date.now(),
      name: newProductName,
      brand: newProductBrand || 'Official Brand',
      category: newProductCategory,
      price: Number(newProductPrice),
      stock: Number(newProductStock),
      rating: 5.0,
      reviewCount: 1,
      images: [newProductImg || 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&q=80&w=800'],
      description: 'Official electronics release with manufacturer warranty.',
      specs: { warranty: '1 Year Warranty' },
      isFeatured: true,
      warranty: '1 Year Official Warranty',
      modelNumber: 'TP-2025-' + Math.floor(Math.random() * 900 + 100),
    };

    setProducts([created, ...products]);
    setNewProductName('');
    setNewProductPrice('');
    setNewProductBrand('');
    setNewProductImg('');

    try {
      await createProductInFirestore(created);
    } catch (err) {
      console.warn('Firestore product creation fallback:', err);
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, status: Order['status']) => {
    try {
      setAllAdminOrders(prev => prev.map(o => o.id === orderId ? { ...o, status } : o));
      await updateOrderStatusInFirestore(orderId, status);
    } catch (err) {
      console.error('Update status error:', err);
    }
  };

  const wishlistProducts = products.filter(p => wishlistIds.includes(p.id));

  return (
    <div className="min-h-screen bg-white text-[#1B1E23] flex flex-col font-sans selection:bg-[#2F54D6] selection:text-white pb-16 md:pb-0">
      
      {/* Global Header */}
      <Header
        searchQuery={filters.searchQuery}
        onSearchChange={(q) => setFilters(prev => ({ ...prev, searchQuery: q }))}
        selectedCategory={selectedCategory}
        onCategorySelect={(cat) => {
          setSelectedCategory(cat);
          setFilters(prev => ({ ...prev, category: cat }));
        }}
        onOpenAuth={() => setIsAuthOpen(true)}
        onNavigateTab={(tab) => setActiveTab(tab)}
        activeTab={activeTab}
        allProducts={products}
        onSelectProduct={(p) => setSelectedProduct(p)}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-4 space-y-6">
        
        {/* TAB 1: HOME CATALOG & SHOPPING */}
        {activeTab === 'home' && (
          <>
            {/* Hero Showcase Section */}
            {selectedCategory === 'all' && !filters.searchQuery && (
              <HeroPromos 
                allProducts={products}
                onShopFeatured={(p) => {
                  if (p) setSelectedProduct(p);
                  else {
                    const featured = products.find(prod => prod.isFeatured);
                    if (featured) setSelectedProduct(featured);
                  }
                }}
                onSelectBrand={(brand, category) => {
                  if (category) setSelectedCategory(category);
                  setFilters(prev => ({
                    ...prev,
                    category: category || 'all',
                    brands: [brand],
                    specFilters: {}
                  }));
                }}
                onSelectCategory={(cat) => {
                  setSelectedCategory(cat);
                  setFilters(prev => ({ ...prev, category: cat, brands: [], specFilters: {} }));
                }}
              />
            )}

            {/* Category Filter Chips Strip & Controls */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-200/80 pb-2.5">
              <CategoryChips
                selectedCategory={selectedCategory}
                onSelectCategory={(cat) => {
                  setSelectedCategory(cat);
                  setFilters(prev => ({ ...prev, category: cat, brands: [], specFilters: {} }));
                }}
              />

              {/* Sorting & Mobile Filter Action */}
              <div className="flex items-center justify-between sm:justify-end space-x-2 text-xs">
                <button
                  id="mobile-filter-trigger-btn"
                  onClick={() => setIsMobileFilterOpen(true)}
                  className="lg:hidden flex items-center space-x-1.5 bg-white hover:bg-neutral-50 border border-neutral-200/90 px-3.5 py-1.5 rounded-xl text-xs font-semibold text-[#1B1E23] transition-all shadow-2xs cursor-pointer"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 text-[#2F54D6]" />
                  <span>Filters {filters.brands.length > 0 ? `(${filters.brands.length})` : ''}</span>
                </button>

                <div className="flex items-center space-x-2">
                  <span className="hidden sm:inline text-neutral-400 font-bold uppercase text-[10px] tracking-wider">Sort:</span>
                  <select
                    id="product-sort-select"
                    value={filters.sortBy}
                    onChange={(e) => setFilters(prev => ({ ...prev, sortBy: e.target.value as any }))}
                    className="bg-white border border-neutral-200/90 rounded-xl px-3 py-1.5 text-[#1B1E23] font-semibold text-xs focus:outline-none focus:border-[#2F54D6] transition-colors shadow-2xs cursor-pointer"
                  >
                    <option value="featured">Featured Releases</option>
                    <option value="price-low">Price: Low to High</option>
                    <option value="price-high">Price: High to Low</option>
                    <option value="rating">Highest Rated</option>
                    <option value="newest">New Arrivals</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Active Filter Badges & Count Summary */}
            {(selectedCategory !== 'all' || filters.brands.length > 0 || filters.inStockOnly || filters.minPrice > 0 || filters.maxPrice < 350000 || filters.searchQuery) && (
              <div className="flex flex-wrap items-center gap-1.5 text-xs py-2 px-3.5 bg-neutral-50/80 rounded-xl border border-neutral-200/80">
                <span className="text-[11px] text-[#5B6270] font-bold mr-1">Active:</span>
                
                {selectedCategory !== 'all' && (
                  <span className="inline-flex items-center space-x-1 bg-[#1B1E23] text-white px-2.5 py-0.5 rounded-md font-medium text-[11px] shadow-2xs">
                    <span>{CATEGORIES.find(c => c.slug === selectedCategory)?.name || selectedCategory}</span>
                    <button
                      onClick={() => {
                        setSelectedCategory('all');
                        setFilters(prev => ({ ...prev, category: 'all', brands: [], specFilters: {} }));
                      }}
                      className="hover:text-neutral-300 cursor-pointer ml-1"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}

                {filters.brands.map(b => (
                  <span key={b} className="inline-flex items-center space-x-1 bg-white text-[#1B1E23] px-2.5 py-0.5 rounded-md font-medium text-[11px] border border-neutral-200 shadow-2xs">
                    <span>{b}</span>
                    <button
                      onClick={() => setFilters(prev => ({ ...prev, brands: prev.brands.filter(brand => brand !== b) }))}
                      className="hover:text-[#B23D22] cursor-pointer ml-1"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}

                {filters.inStockOnly && (
                  <span className="inline-flex items-center space-x-1 bg-[#EBF5F1] text-[#1F7A5C] px-2.5 py-0.5 rounded-md font-medium text-[11px] border border-[#1F7A5C]/20">
                    <span>In Stock Only</span>
                    <button
                      onClick={() => setFilters(prev => ({ ...prev, inStockOnly: false }))}
                      className="hover:text-[#1B1E23] cursor-pointer ml-1"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}

                {(filters.minPrice > 0 || filters.maxPrice < 350000) && (
                  <span className="inline-flex items-center space-x-1 bg-white text-[#1B1E23] px-2.5 py-0.5 rounded-md font-medium text-[11px] border border-neutral-200">
                    <span>৳{formatBDT(filters.minPrice)} - ৳{formatBDT(filters.maxPrice)}</span>
                    <button
                      onClick={() => setFilters(prev => ({ ...prev, minPrice: 0, maxPrice: 350000 }))}
                      className="hover:text-[#B23D22] cursor-pointer ml-1"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}

                {filters.searchQuery && (
                  <span className="inline-flex items-center space-x-1 bg-white text-[#1B1E23] px-2.5 py-0.5 rounded-md font-medium text-[11px] border border-neutral-200">
                    <span>Search: "{filters.searchQuery}"</span>
                    <button
                      onClick={() => setFilters(prev => ({ ...prev, searchQuery: '' }))}
                      className="hover:text-[#B23D22] cursor-pointer ml-1"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}

                <button
                  id="clear-all-filters-btn"
                  onClick={() => {
                    setSelectedCategory('all');
                    setFilters({
                      searchQuery: '',
                      category: 'all',
                      brands: [],
                      minPrice: 0,
                      maxPrice: 350000,
                      inStockOnly: false,
                      specFilters: {},
                      sortBy: 'featured',
                    });
                  }}
                  className="text-[#5B6270] hover:text-[#B23D22] text-[11px] underline font-semibold ml-auto cursor-pointer"
                >
                  Clear All
                </button>
              </div>
            )}

            {/* Products Main Layout Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 pt-2">
              
              {/* Sidebar Filters */}
              <div className="hidden lg:block lg:col-span-1">
                <FilterSidebar
                  filters={filters}
                  onFilterChange={setFilters}
                  allProducts={products}
                  selectedCategory={selectedCategory}
                  onCategorySelect={(cat) => {
                    setSelectedCategory(cat);
                    setFilters(prev => ({ ...prev, category: cat, brands: [], specFilters: {} }));
                  }}
                />
              </div>

              {/* Product Grid & Results Header */}
              <div className="lg:col-span-3 space-y-4">
                
                {/* Active Filter Info Count */}
                <div className="flex items-center justify-between text-xs text-[#5B6270]">
                  <p>
                    Showing <span className="text-[#1B1E23] font-bold">{filteredProducts.length}</span> verified products
                  </p>
                </div>

                {/* Empty State */}
                {filteredProducts.length === 0 ? (
                  <div className="bg-[#FAFAFA] border border-neutral-200 rounded-2xl p-12 text-center space-y-3">
                    <Search className="w-10 h-10 text-neutral-400 mx-auto" />
                    <h3 className="text-base font-bold text-[#1B1E23]">No products match your criteria</h3>
                    <p className="text-xs text-[#5B6270] max-w-sm mx-auto">
                      Try adjusting your price range or clearing brand filters to view more products.
                    </p>
                    <button
                      onClick={() => {
                        setSelectedCategory('all');
                        setFilters({
                          searchQuery: '',
                          category: 'all',
                          brands: [],
                          minPrice: 0,
                          maxPrice: 350000,
                          inStockOnly: false,
                          specFilters: {},
                          sortBy: 'featured',
                        });
                      }}
                      className="bg-[#2F54D6] hover:bg-[#2445B8] text-white font-semibold text-xs px-4 py-2 rounded-lg transition-colors shadow-2xs cursor-pointer"
                    >
                      Reset All Filters
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    {filteredProducts.map(product => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        onSelect={(p) => setSelectedProduct(p)}
                      />
                    ))}
                  </div>
                )}

              </div>
            </div>
          </>
        )}

        {/* TAB 2: SAVED WISHLIST */}
        {activeTab === 'wishlist' && (
          <div className="space-y-4">
            <div className="flex items-center space-x-2 border-b border-neutral-200 pb-3">
              <Heart className="w-5 h-5 text-[#B23D22] fill-current" />
              <h2 className="text-lg font-bold text-[#1B1E23]">Saved Items ({wishlistProducts.length})</h2>
            </div>

            {wishlistProducts.length === 0 ? (
              <div className="bg-[#FAFAFA] border border-neutral-200 rounded-2xl p-16 text-center space-y-3">
                <Heart className="w-12 h-12 text-neutral-300 mx-auto" />
                <h3 className="text-base font-bold text-[#1B1E23]">Your wishlist is empty</h3>
                <p className="text-xs text-[#5B6270] max-w-sm mx-auto">
                  Click the heart icon on any laptop, smartphone, or component to save it for later.
                </p>
                <button
                  onClick={() => setActiveTab('home')}
                  className="bg-[#2F54D6] hover:bg-[#2445B8] text-white font-semibold text-xs px-5 py-2.5 rounded-lg transition-colors shadow-xs"
                >
                  Explore Catalog
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {wishlistProducts.map(product => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onSelect={(p) => setSelectedProduct(p)}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: MY ORDERS & TRACKING */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
              <div className="flex items-center space-x-2">
                <Truck className="w-5 h-5 text-[#2F54D6]" />
                <h2 className="text-lg font-bold text-[#1B1E23]">My Orders & Delivery Tracking</h2>
              </div>
              <span className="text-xs text-[#5B6270]">
                Verified Courier Dispatch Logs
              </span>
            </div>

            {!currentUser ? (
              <div className="bg-[#FAFAFA] border border-neutral-200 rounded-2xl p-12 text-center space-y-3">
                <UserIcon className="w-10 h-10 text-neutral-400 mx-auto" />
                <h3 className="text-base font-bold text-[#1B1E23]">Sign in to track orders</h3>
                <p className="text-xs text-[#5B6270] max-w-sm mx-auto">
                  Log in or register your customer account to view order statuses, invoice history, and delivery details.
                </p>
                <button
                  onClick={() => setIsAuthOpen(true)}
                  className="bg-[#2F54D6] hover:bg-[#2445B8] text-white font-semibold text-xs px-5 py-2.5 rounded-lg transition-colors shadow-xs"
                >
                  Sign In / Register
                </button>
              </div>
            ) : userOrders.length === 0 ? (
              <div className="bg-[#FAFAFA] border border-neutral-200 rounded-2xl p-12 text-center space-y-3">
                <Package className="w-10 h-10 text-neutral-400 mx-auto" />
                <h3 className="text-base font-bold text-[#1B1E23]">No orders placed yet</h3>
                <p className="text-xs text-[#5B6270] max-w-sm mx-auto">
                  You haven't placed any orders yet. Add items to your cart and proceed to checkout.
                </p>
                <button
                  onClick={() => setActiveTab('home')}
                  className="bg-[#2F54D6] hover:bg-[#2445B8] text-white font-semibold text-xs px-5 py-2.5 rounded-lg transition-colors shadow-xs"
                >
                  Start Shopping
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {userOrders.map(order => (
                  <div key={order.id} className="bg-[#FAFAFA] border border-neutral-200 rounded-2xl p-5 space-y-4 shadow-2xs">
                    
                    {/* Header bar */}
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 pb-3">
                      <div>
                        <span className="text-[10px] text-[#5B6270] font-bold uppercase tracking-wider block">Invoice Reference</span>
                        <span className="text-[#2F54D6] font-mono font-bold text-xs">{order.id}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-[#5B6270] font-bold uppercase tracking-wider block">Order Date</span>
                        <span className="text-[#1B1E23] text-xs font-medium">
                          {new Date(order.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-[#5B6270] font-bold uppercase tracking-wider block">Status</span>
                        <span className={`text-xs font-bold px-2.5 py-0.5 rounded-md uppercase ${
                          order.status === 'delivered' ? 'bg-[#EBF5F1] text-[#1F7A5C] border border-[#1F7A5C]/20' :
                          order.status === 'shipped' ? 'bg-[#2F54D6]/10 text-[#2F54D6] border border-[#2F54D6]/20' :
                          'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}>
                          {order.status}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-[#5B6270] font-bold uppercase tracking-wider block">Total Amount</span>
                        <span className="text-[#1B1E23] font-black text-xs">{formatBDT(order.total)}</span>
                      </div>
                    </div>

                    {/* Order items */}
                    <div className="space-y-2">
                      {order.items.map(item => (
                        <div key={item.product.id} className="bg-white border border-neutral-200 p-3 rounded-xl flex items-center space-x-3 text-xs">
                          <img src={item.product.images[0]} alt={item.product.name} className="w-10 h-10 object-contain bg-[#FAFAFA] rounded-lg p-1 border border-neutral-100" />
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-[#1B1E23] truncate">{item.product.name}</p>
                            <p className="text-[#5B6270] text-[11px]">Qty: {item.quantity} × {formatBDT(item.product.price)}</p>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Delivery & Payment Note */}
                    <div className="bg-[#F6F1E6] p-3 rounded-xl flex items-center justify-between text-xs text-[#5B6270] border border-neutral-200/80">
                      <span>Delivery: <strong className="text-[#1B1E23]">{order.shippingAddress.street}, {order.shippingAddress.district}</strong></span>
                      <span className="text-[#2F54D6] font-semibold uppercase">Payment: {order.paymentMethod}</span>
                    </div>

                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: ACCOUNT & PROFILE */}
        {activeTab === 'account' && (
          <div className="max-w-xl mx-auto space-y-4">
            <div className="flex items-center space-x-2 border-b border-neutral-200 pb-3">
              <UserIcon className="w-5 h-5 text-[#2F54D6]" />
              <h2 className="text-lg font-bold text-[#1B1E23]">Profile & Delivery Address</h2>
            </div>

            {!currentUser ? (
              <div className="bg-[#FAFAFA] border border-neutral-200 rounded-2xl p-12 text-center space-y-3">
                <UserIcon className="w-10 h-10 text-neutral-400 mx-auto" />
                <h3 className="text-base font-bold text-[#1B1E23]">Sign in to manage your profile</h3>
                <p className="text-xs text-[#5B6270] max-w-sm mx-auto">Save your contact number and default shipping address for faster checkouts.</p>
                <button
                  onClick={() => setIsAuthOpen(true)}
                  className="bg-[#2F54D6] hover:bg-[#2445B8] text-white font-semibold text-xs px-5 py-2.5 rounded-lg transition-colors shadow-xs"
                >
                  Sign In / Register
                </button>
              </div>
            ) : (
              <form onSubmit={handleSaveProfile} className="bg-[#FAFAFA] border border-neutral-200 rounded-2xl p-6 space-y-4 text-xs shadow-2xs">
                
                {profileSavedMsg && (
                  <div className="bg-[#EBF5F1] border border-[#1F7A5C]/20 text-[#1F7A5C] p-3 rounded-xl font-semibold">
                    {profileSavedMsg}
                  </div>
                )}

                <div>
                  <label className="text-[#5B6270] mb-1 block font-medium">Account Email</label>
                  <input
                    type="text"
                    disabled
                    value={currentUser.email || ''}
                    className="w-full bg-white border border-neutral-200 rounded-lg px-3.5 py-2 text-[#5B6270] cursor-not-allowed text-xs"
                  />
                </div>

                <div>
                  <label className="text-[#5B6270] mb-1 block font-medium">Full Customer Name</label>
                  <input
                    type="text"
                    required
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    placeholder="Tanvir Ahmed"
                    className="w-full bg-white border border-neutral-200 focus:border-[#2F54D6] rounded-lg px-3.5 py-2 text-[#1B1E23] outline-hidden text-xs"
                  />
                </div>

                <div>
                  <label className="text-[#5B6270] mb-1 block font-medium">Mobile Phone Number</label>
                  <input
                    type="text"
                    required
                    value={profilePhone}
                    onChange={(e) => setProfilePhone(e.target.value)}
                    placeholder="01XXXXXXXXX"
                    className="w-full bg-white border border-neutral-200 focus:border-[#2F54D6] rounded-lg px-3.5 py-2 text-[#1B1E23] outline-hidden text-xs"
                  />
                </div>

                <div>
                  <label className="text-[#5B6270] mb-1 block font-medium">Default Street Address</label>
                  <textarea
                    rows={2}
                    value={profileStreet}
                    onChange={(e) => setProfileStreet(e.target.value)}
                    placeholder="House, Road, Area, Landmark"
                    className="w-full bg-white border border-neutral-200 focus:border-[#2F54D6] rounded-lg px-3.5 py-2 text-[#1B1E23] outline-hidden text-xs"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[#5B6270] mb-1 block font-medium">District</label>
                    <input
                      type="text"
                      value={profileDistrict}
                      onChange={(e) => setProfileDistrict(e.target.value)}
                      className="w-full bg-white border border-neutral-200 focus:border-[#2F54D6] rounded-lg px-3.5 py-2 text-[#1B1E23] outline-hidden text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[#5B6270] mb-1 block font-medium">Division</label>
                    <input
                      type="text"
                      value={profileDivision}
                      onChange={(e) => setProfileDivision(e.target.value)}
                      className="w-full bg-white border border-neutral-200 focus:border-[#2F54D6] rounded-lg px-3.5 py-2 text-[#1B1E23] outline-hidden text-xs"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-[#2F54D6] hover:bg-[#2445B8] text-white font-semibold py-2.5 rounded-lg transition-colors shadow-xs flex items-center justify-center space-x-2 text-xs"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Profile & Address</span>
                </button>
              </form>
            )}
          </div>
        )}

        {/* TAB 5: ADMIN MANAGEMENT */}
        {activeTab === 'admin' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
              <div className="flex items-center space-x-2">
                <LayoutDashboard className="w-5 h-5 text-[#2F54D6]" />
                <h2 className="text-lg font-bold text-[#1B1E23]">Store Admin Portal</h2>
              </div>
              <span className="bg-[#2F54D6]/10 text-[#2F54D6] font-semibold px-3 py-1 rounded-md text-xs border border-[#2F54D6]/30">
                Administrator
              </span>
            </div>

            {/* Cloud Firestore Database Seed / Sync Tool */}
            <div className="bg-[#FAF9F6] border border-neutral-200 rounded-2xl p-5 space-y-2 text-xs shadow-2xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="font-bold text-[#1B1E23] text-sm flex items-center space-x-1.5">
                    <Database className="w-4 h-4 text-[#2F54D6]" />
                    <span>Cloud Firestore Database Migration & Seeding</span>
                  </h3>
                  <p className="text-[#5B6270] text-xs mt-1">
                    Migrate verified product catalog, categories, phone variant groups, and customer reviews into Cloud Firestore using idempotent, stable document IDs.
                  </p>
                  {seedStatus && (
                    <div className="mt-2 text-xs font-semibold text-[#1F7A5C] bg-[#1F7A5C]/10 border border-[#1F7A5C]/20 px-3 py-1.5 rounded-lg inline-block">
                      {seedStatus}
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={handleSeedDatabase}
                  disabled={isSeeding}
                  className="bg-[#1B1E23] hover:bg-neutral-800 disabled:opacity-50 text-white font-semibold px-4 py-2.5 rounded-xl transition-colors shrink-0 text-xs flex items-center space-x-2 cursor-pointer shadow-xs"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isSeeding ? 'animate-spin' : ''}`} />
                  <span>{isSeeding ? 'Seeding Firestore...' : 'Sync Catalog to Firestore'}</span>
                </button>
              </div>
            </div>

            {/* Quick Add Product Form */}
            <div className="bg-[#FAFAFA] border border-neutral-200 rounded-2xl p-5 space-y-4 text-xs shadow-2xs">
              <h3 className="font-bold text-[#1B1E23] text-sm flex items-center space-x-1.5">
                <Plus className="w-4 h-4 text-[#2F54D6]" />
                <span>Add Product to Catalog</span>
              </h3>

              <form onSubmit={handleAddProductAdmin} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  placeholder="Product Name"
                  value={newProductName}
                  onChange={(e) => setNewProductName(e.target.value)}
                  className="bg-white border border-neutral-200 focus:border-[#2F54D6] rounded-lg px-3 py-2 text-[#1B1E23] outline-hidden text-xs"
                />
                <input
                  type="text"
                  placeholder="Brand (e.g. ASUS, Apple)"
                  value={newProductBrand}
                  onChange={(e) => setNewProductBrand(e.target.value)}
                  className="bg-white border border-neutral-200 focus:border-[#2F54D6] rounded-lg px-3 py-2 text-[#1B1E23] outline-hidden text-xs"
                />
                <select
                  value={newProductCategory}
                  onChange={(e) => setNewProductCategory(e.target.value as CategorySlug)}
                  className="bg-white border border-neutral-200 focus:border-[#2F54D6] rounded-lg px-3 py-2 text-[#1B1E23] outline-hidden text-xs"
                >
                  <option value="smartphones">Smartphones</option>
                  <option value="laptops">Laptops</option>
                  <option value="pc-components">PC Components</option>
                  <option value="monitors">Monitors</option>
                  <option value="audio">Audio</option>
                  <option value="wearables">Smartwatches</option>
                  <option value="accessories">Accessories</option>
                </select>
                <input
                  type="number"
                  placeholder="Price in ৳"
                  value={newProductPrice}
                  onChange={(e) => setNewProductPrice(e.target.value)}
                  className="bg-white border border-neutral-200 focus:border-[#2F54D6] rounded-lg px-3 py-2 text-[#1B1E23] outline-hidden text-xs"
                />
                <input
                  type="number"
                  placeholder="Stock Quantity"
                  value={newProductStock}
                  onChange={(e) => setNewProductStock(e.target.value)}
                  className="bg-white border border-neutral-200 focus:border-[#2F54D6] rounded-lg px-3 py-2 text-[#1B1E23] outline-hidden text-xs"
                />
                <input
                  type="text"
                  placeholder="Image URL"
                  value={newProductImg}
                  onChange={(e) => setNewProductImg(e.target.value)}
                  className="bg-white border border-neutral-200 focus:border-[#2F54D6] rounded-lg px-3 py-2 text-[#1B1E23] outline-hidden text-xs"
                />
                <button
                  type="submit"
                  className="sm:col-span-3 bg-[#2F54D6] hover:bg-[#2445B8] text-white font-semibold py-2.5 rounded-lg transition-colors shadow-2xs text-xs"
                >
                  Publish Product to Store
                </button>
              </form>
            </div>

            {/* Orders Management Table */}
            <div className="bg-[#FAFAFA] border border-neutral-200 rounded-2xl p-5 space-y-3 text-xs shadow-2xs">
              <h3 className="font-bold text-[#1B1E23] text-sm">Customer Orders Management</h3>
              
              {allAdminOrders.length === 0 ? (
                <p className="text-[#5B6270] py-4 text-center">No orders registered yet in database.</p>
              ) : (
                <div className="overflow-x-auto bg-white border border-neutral-200 rounded-xl">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-neutral-200 bg-[#F6F1E6] text-[#5B6270] text-[10px] uppercase tracking-wider">
                        <th className="py-2.5 px-3">Invoice Reference</th>
                        <th className="py-2.5 px-3">Customer</th>
                        <th className="py-2.5 px-3">Phone</th>
                        <th className="py-2.5 px-3">Amount</th>
                        <th className="py-2.5 px-3">Status</th>
                        <th className="py-2.5 px-3">Update Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100 text-[#1B1E23]">
                      {allAdminOrders.map(order => (
                        <tr key={order.id} className="hover:bg-[#FAFAFA]">
                          <td className="py-2.5 px-3 font-mono font-bold text-[#2F54D6]">{order.id}</td>
                          <td className="py-2.5 px-3 font-medium">{order.shippingAddress.fullName}</td>
                          <td className="py-2.5 px-3">{order.shippingAddress.phone}</td>
                          <td className="py-2.5 px-3 font-bold">{formatBDT(order.total)}</td>
                          <td className="py-2.5 px-3">
                            <span className="uppercase text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#2F54D6]/10 text-[#2F54D6]">
                              {order.status}
                            </span>
                          </td>
                          <td className="py-2.5 px-3">
                            <select
                              value={order.status}
                              onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value as any)}
                              className="bg-white border border-neutral-200 rounded-md px-2 py-1 text-[#1B1E23] text-[11px]"
                            >
                              <option value="pending">Pending</option>
                              <option value="processing">Processing</option>
                              <option value="shipped">Shipped</option>
                              <option value="delivered">Delivered</option>
                              <option value="cancelled">Cancelled</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

          </div>
        )}

      </main>

      {/* Global Footer */}
      <footer className="mt-16 bg-[#F6F1E6] border-t border-neutral-200 text-xs sm:text-sm text-[#5B6270] py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          
          <div className="space-y-3">
            <TechPulseLogo size="md" showTagline={true} />
            <p className="text-[#5B6270] text-xs sm:text-sm leading-relaxed">
              Leading electronics destination offering authentic laptops, flagship smartphones, PC hardware, monitors, and audio gear with official brand warranties.
            </p>
          </div>

          <div>
            <h4 className="font-bold text-[#1B1E23] uppercase tracking-wider text-xs mb-3">Shop Categories</h4>
            <ul className="space-y-2 text-xs sm:text-sm text-[#5B6270]">
              <li><button onClick={() => { setSelectedCategory('smartphones'); setActiveTab('home'); }} className="hover:text-[#1B1E23] transition-colors cursor-pointer">Smartphones</button></li>
              <li><button onClick={() => { setSelectedCategory('laptops'); setActiveTab('home'); }} className="hover:text-[#1B1E23] transition-colors cursor-pointer">Laptops</button></li>
              <li><button onClick={() => { setSelectedCategory('pc-components'); setActiveTab('home'); }} className="hover:text-[#1B1E23] transition-colors cursor-pointer">PC Components & GPUs</button></li>
              <li><button onClick={() => { setSelectedCategory('monitors'); setActiveTab('home'); }} className="hover:text-[#1B1E23] transition-colors cursor-pointer">Monitors & Displays</button></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-[#1B1E23] uppercase tracking-wider text-xs mb-3">Customer Service</h4>
            <ul className="space-y-2 text-xs sm:text-sm text-[#5B6270]">
              <li className="flex items-center"><ShieldCheck className="w-4 h-4 mr-1.5 text-[#1F7A5C]" /> Official Brand Warranty</li>
              <li>Inside Dhaka Express Delivery (৳80 • 1–2 Days)</li>
              <li>Nationwide Courier Delivery (৳150 • 2–4 Days)</li>
              <li>Cash on Delivery & Open-Box Parcel Inspection</li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-[#1B1E23] uppercase tracking-wider text-xs mb-3">Payment Options</h4>
            <PaymentBadgesGroup />
          </div>

        </div>

        <div className="max-w-7xl mx-auto border-t border-neutral-200/80 pt-5 text-center text-[#5B6270] text-xs">
          © {new Date().getFullYear()} TECHPULSE. All rights reserved.
        </div>
      </footer>

      {/* Floating Modals & Drawers */}
      <ProductDetailsModal
        product={selectedProduct}
        allProducts={products}
        onClose={() => setSelectedProduct(null)}
        onSelectProduct={(p) => setSelectedProduct(p)}
        onOpenAuth={() => setIsAuthOpen(true)}
      />

      <CompareModal />

      {/* Floating Compare Notification Toast */}
      {compareToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-[#1B1E23] text-white px-4 py-2.5 rounded-xl shadow-2xl border border-neutral-700 flex items-center space-x-3 text-xs font-medium"
        >
          <div className="p-1 bg-[#2F54D6] rounded-md text-white">
            <Scale className="w-3.5 h-3.5" />
          </div>
          <span>{compareToast}</span>
          <button
            onClick={dismissCompareToast}
            className="text-neutral-400 hover:text-white p-0.5 ml-1 cursor-pointer"
            aria-label="Dismiss toast"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Floating Comparison Quick Bar */}
      {compareProducts.length > 0 && !isCompareModalOpen && (
        <aside
          aria-label="Comparison quick dock"
          className="fixed bottom-18 md:bottom-6 right-4 sm:right-6 z-40 bg-[#1B1E23] text-white px-3.5 py-2.5 rounded-xl shadow-2xl flex items-center space-x-3 border border-neutral-700"
        >
          <div className="flex items-center space-x-2">
            <div className="p-1 bg-[#2F54D6] rounded-md text-white">
              <Scale className="w-3.5 h-3.5" />
            </div>
            <div className="leading-tight">
              <span className="text-xs font-bold block">Compare ({compareProducts.length}/3)</span>
              <span className="text-[10px] text-neutral-300 font-medium capitalize">
                {compareProducts[0].category.replace(/-/g, ' ')}
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-1.5 pl-2 border-l border-neutral-700">
            <button
              onClick={() => setIsCompareModalOpen(true)}
              className="bg-[#2F54D6] hover:bg-[#2445B8] text-white text-xs font-bold px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
            >
              View Matrix
            </button>
            <button
              onClick={clearCompare}
              className="text-neutral-400 hover:text-white p-1 rounded hover:bg-neutral-800 transition-colors cursor-pointer"
              title="Clear comparison list"
              aria-label="Clear comparison"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </aside>
      )}

      <CartDrawer
        onProceedCheckout={() => setIsCheckoutOpen(true)}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        onOrderSuccess={(order) => setConfirmedOrder(order)}
      />

      <OrderConfirmationModal
        order={confirmedOrder}
        onClose={() => setConfirmedOrder(null)}
        onViewOrders={() => setActiveTab('orders')}
      />

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
      />

      {/* Mobile Slide-Out Filter Drawer */}
      {isMobileFilterOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div 
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity" 
            onClick={() => setIsMobileFilterOpen(false)} 
          />
          <div className="relative ml-auto w-full max-w-xs bg-white h-full overflow-y-auto p-4 flex flex-col shadow-2xl z-10">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-200 mb-3">
              <h3 className="font-bold text-sm text-[#1B1E23] flex items-center space-x-2">
                <SlidersHorizontal className="w-4 h-4 text-[#2F54D6]" />
                <span>Filters & Real Brands</span>
              </h3>
              <button
                onClick={() => setIsMobileFilterOpen(false)}
                className="p-1 rounded-md text-[#5B6270] hover:text-[#1B1E23] hover:bg-neutral-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto no-scrollbar">
              <FilterSidebar
                filters={filters}
                onFilterChange={setFilters}
                allProducts={products}
                selectedCategory={selectedCategory}
                onCategorySelect={(cat) => {
                  setSelectedCategory(cat);
                  setFilters(prev => ({ ...prev, category: cat, brands: [], specFilters: {} }));
                }}
              />
            </div>

            <div className="mt-4 pt-3 border-t border-neutral-200 sticky bottom-0 bg-white">
              <button
                onClick={() => setIsMobileFilterOpen(false)}
                className="w-full bg-[#2F54D6] hover:bg-[#2445B8] text-white font-bold text-xs py-2.5 rounded-lg transition-colors shadow-xs cursor-pointer"
              >
                Show {filteredProducts.length} Results
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Sticky Bottom Navigation */}
      <MobileBottomNav
        activeTab={activeTab}
        onNavigateTab={(tab) => setActiveTab(tab)}
      />

    </div>
  );
};

// Root Component wrapped in Global Context Providers
export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <WishlistProvider>
          <CompareProvider>
            <AppContent />
          </CompareProvider>
        </WishlistProvider>
      </CartProvider>
    </AuthProvider>
  );
}
