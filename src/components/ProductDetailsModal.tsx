import React, { useState, useEffect, useMemo } from 'react';
import { X, ArrowLeft, Heart, Scale, ShoppingBag, Star, ShieldCheck, Truck, MessageSquare } from 'lucide-react';
import { Product } from '../types';
import { formatBDT } from '../utils/formatters';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useCompare } from '../context/CompareContext';
import { getProductRecommendations } from '../services/recommendations';
import { ProductReviews } from './ProductReviews';

interface ProductDetailsModalProps {
  product: Product | null;
  allProducts: Product[];
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
  onOpenAuth?: () => void;
}

export const ProductDetailsModal: React.FC<ProductDetailsModalProps> = ({
  product,
  allProducts,
  onClose,
  onSelectProduct,
  onOpenAuth,
}) => {
  // Local active product state to allow immediate in-place variant switching without modal closing/reopening
  const [activeProduct, setActiveProduct] = useState<Product | null>(product);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [activeTab, setActiveTab] = useState<'overview' | 'specs' | 'reviews' | 'recommendations'>('overview');
  
  // Real-time live review counts
  const [reviewsCount, setReviewsCount] = useState<number>(product?.reviewCount || 0);
  const [ratingScore, setRatingScore] = useState<number>(product?.rating || 4.8);

  useEffect(() => {
    if (!product) {
      setActiveProduct(null);
      return;
    }
    setActiveProduct(prev => {
      // If switching within the same variant family, maintain smooth continuity
      if (prev && prev.variantGroupId && product.variantGroupId && prev.variantGroupId === product.variantGroupId) {
        return product;
      }
      setSelectedImageIndex(0);
      return product;
    });
    setReviewsCount(product.reviewCount || 0);
    setRatingScore(product.rating || 4.8);
  }, [product]);

  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { addToCompare, isInCompare, removeFromCompare } = useCompare();

  // Find all sibling variants in the same variant group
  const groupVariants = useMemo(() => {
    if (!activeProduct?.variantGroupId) return activeProduct ? [activeProduct] : [];
    return allProducts.filter(p => p.variantGroupId === activeProduct.variantGroupId);
  }, [activeProduct?.variantGroupId, allProducts, activeProduct]);

  // Extract unique regions available in this variant group
  const availableRegions = useMemo(() => {
    const regions = new Set<string>();
    groupVariants.forEach(p => {
      if (p.variantRegion) regions.add(p.variantRegion);
    });
    return Array.from(regions);
  }, [groupVariants]);

  // Extract unique RAM + Storage combinations available in this variant group
  const availableRamRomOptions = useMemo(() => {
    const map = new Map<string, { ram?: string; storage?: string; label: string; key: string }>();
    groupVariants.forEach(p => {
      if (p.specs?.ram || p.specs?.storage) {
        const ram = p.specs?.ram || '';
        const storage = p.specs?.storage || '';
        const label = [ram, storage].filter(Boolean).join(' / ');
        const key = `${ram}__${storage}`;
        if (!map.has(key)) {
          map.set(key, { ram, storage, label, key });
        }
      }
    });
    return Array.from(map.values());
  }, [groupVariants]);

  // Resolved gallery images (reused across siblings if applicable)
  const displayImages = useMemo(() => {
    if (!activeProduct) return [];
    if (activeProduct.images && activeProduct.images.length > 0) return activeProduct.images;
    const sibling = groupVariants.find(p => p.images && p.images.length > 0);
    return sibling ? sibling.images : [];
  }, [activeProduct, groupVariants]);

  if (!activeProduct) return null;

  const isLiked = isInWishlist(activeProduct.id);
  const isCompared = isInCompare(activeProduct.id);

  // Switch Version In-Page
  const handleSelectRegion = (region: string) => {
    if (activeProduct.variantRegion === region) return;

    // Prefer variant with same RAM/Storage if available
    const currentRam = activeProduct.specs?.ram;
    const currentStorage = activeProduct.specs?.storage;

    const exactMatch = groupVariants.find(
      p => p.variantRegion === region && p.specs?.ram === currentRam && p.specs?.storage === currentStorage
    );
    const target = exactMatch || groupVariants.find(p => p.variantRegion === region);

    if (target) {
      setActiveProduct(target);
      onSelectProduct(target);
      setReviewsCount(target.reviewCount || 0);
      setRatingScore(target.rating || 4.8);
      setSelectedImageIndex(prev => Math.min(prev, (target.images?.length || 1) - 1));
    }
  };

  // Switch RAM + Storage In-Page
  const handleSelectRamRom = (ram?: string, storage?: string) => {
    const isCurrent = activeProduct.specs?.ram === ram && activeProduct.specs?.storage === storage;
    if (isCurrent) return;

    // Prefer variant with current region if available
    const exactMatch = groupVariants.find(
      p => p.variantRegion === activeProduct.variantRegion && p.specs?.ram === ram && p.specs?.storage === storage
    );
    const target = exactMatch || groupVariants.find(
      p => p.specs?.ram === ram && p.specs?.storage === storage
    );

    if (target) {
      setActiveProduct(target);
      onSelectProduct(target);
      setReviewsCount(target.reviewCount || 0);
      setRatingScore(target.rating || 4.8);
      setSelectedImageIndex(prev => Math.min(prev, (target.images?.length || 1) - 1));
    }
  };

  // Recommendations
  const recommendations = getProductRecommendations(activeProduct, allProducts, 4);

  const discountPercent = activeProduct.mrp && activeProduct.mrp > activeProduct.price
    ? Math.round(((activeProduct.mrp - activeProduct.price) / activeProduct.mrp) * 100)
    : 0;

  const currentRamRomString = [activeProduct.specs?.ram, activeProduct.specs?.storage].filter(Boolean).join(' / ');
  const safeImageIndex = Math.min(selectedImageIndex, Math.max(0, displayImages.length - 1));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs">
      <div className="relative w-full max-w-4xl bg-white border border-neutral-200 rounded-2xl p-4 sm:p-6 shadow-2xl text-[#1B1E23] text-xs max-h-[92vh] flex flex-col">
        
        {/* Top Header with Back Navigation & Close */}
        <div className="flex items-center justify-between pb-3 border-b border-neutral-100 mb-3">
          <button
            onClick={onClose}
            className="flex items-center space-x-1.5 text-[#5B6270] hover:text-[#1B1E23] text-xs font-semibold py-1 px-2 rounded-lg hover:bg-[#F6F1E6] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to catalog</span>
          </button>

          <button
            onClick={onClose}
            className="text-[#5B6270] hover:text-[#1B1E23] p-1.5 rounded-lg hover:bg-[#F6F1E6] transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scrollable Container */}
        <div className="overflow-y-auto flex-1 pr-1 space-y-5">
          
          {/* Main Showcase Grid */}
          <div className="grid md:grid-cols-2 gap-6">
            
            {/* Image Gallery */}
            <div className="space-y-3">
              <div className="aspect-square w-full bg-gradient-to-b from-[#FFFFFF] via-[#FAF9F6] to-[#F3EFE6]/70 rounded-2xl border border-neutral-200/90 p-6 sm:p-8 flex items-center justify-center relative shadow-inner overflow-hidden group">
                {/* Radial Glow */}
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(47,84,214,0.06)_0%,transparent_70%)] pointer-events-none" />

                <img
                  src={displayImages[safeImageIndex] || displayImages[0]}
                  alt={activeProduct.name}
                  className="max-h-full max-w-full object-contain drop-shadow-sm group-hover:scale-105 transition-transform duration-300 ease-out z-10"
                />
                
                {discountPercent > 0 && (
                  <span className="absolute top-3.5 left-3.5 z-20 bg-[#B23D22] text-white font-extrabold text-xs px-2.5 py-1 rounded-md shadow-xs flex items-center space-x-1">
                    <span>-{discountPercent}% OFF</span>
                  </span>
                )}
              </div>

              {/* Thumbnails */}
              {displayImages.length > 1 && (
                <div className="flex space-x-2.5 overflow-x-auto no-scrollbar py-1">
                  {displayImages.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedImageIndex(idx)}
                      className={`w-16 h-16 bg-white rounded-xl border p-1.5 shrink-0 transition-all duration-200 cursor-pointer ${
                        safeImageIndex === idx 
                          ? 'border-[#2F54D6] ring-2 ring-[#2F54D6]/30 shadow-xs scale-102' 
                          : 'border-neutral-200 hover:border-neutral-300 opacity-75 hover:opacity-100'
                      }`}
                    >
                      <img src={img} alt="thumbnail" className="w-full h-full object-contain" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Product Meta, Variant Selectors & Actions */}
            <div className="space-y-3.5 flex flex-col justify-between">
              <div className="space-y-3">
                
                {/* 1. Brand & Category & Product Name */}
                <div>
                  <div className="flex items-center space-x-2 text-[10px] font-bold text-[#5B6270] uppercase tracking-wider mb-1">
                    <span>{activeProduct.brand}</span>
                    <span>•</span>
                    <span>{activeProduct.category}</span>
                  </div>

                  <h1 className="text-lg sm:text-xl font-bold text-[#1B1E23] leading-tight">
                    {activeProduct.name}
                  </h1>
                </div>

                {/* 2. Rating & Reviews Trigger */}
                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={() => setActiveTab('reviews')}
                    className="flex items-center text-amber-500 font-semibold hover:opacity-80 transition-opacity cursor-pointer group"
                    title="Click to view all reviews"
                  >
                    <Star className="w-4 h-4 fill-amber-500 mr-1" />
                    <span className="font-bold text-sm text-[#1B1E23]">{ratingScore}</span>
                    <span className="text-[#5B6270] group-hover:text-[#2F54D6] font-medium text-xs ml-1.5 underline decoration-dotted">
                      ({reviewsCount} customer {reviewsCount === 1 ? 'review' : 'reviews'})
                    </span>
                  </button>
                </div>

                {/* 3. Price */}
                <div className="bg-[#F6F1E6] p-3.5 rounded-xl border border-neutral-200/80">
                  <div className="flex items-baseline space-x-3">
                    <span className="text-2xl font-black text-[#1B1E23]">
                      {formatBDT(activeProduct.price)}
                    </span>
                    {activeProduct.mrp && activeProduct.mrp > activeProduct.price && (
                      <span className="text-xs sm:text-sm text-[#5B6270] line-through font-medium">
                        {formatBDT(activeProduct.mrp)}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#5B6270] mt-0.5 font-medium">
                    Price inclusive of all taxes • Official Brand Warranty & VAT Invoice Included
                  </p>
                </div>

                {/* 4. Version Selector (In-Page) */}
                {availableRegions.length > 1 && (
                  <div className="space-y-1.5 pt-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[#1B1E23]">Version / Region:</span>
                      <span className="text-[#2F54D6] font-bold text-xs">
                        {activeProduct.variantRegion ? `${activeProduct.variantRegion} Version` : 'Global Version'}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {availableRegions.map(region => {
                        const isSelected = (activeProduct.variantRegion || 'Global') === region;
                        return (
                          <button
                            key={region}
                            type="button"
                            onClick={() => handleSelectRegion(region)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                              isSelected
                                ? 'bg-[#2F54D6] text-white border-[#2F54D6] shadow-2xs ring-1 ring-[#2F54D6]'
                                : 'bg-white text-[#1B1E23] border-neutral-200 hover:border-neutral-300 hover:bg-[#F6F1E6]'
                            }`}
                          >
                            {region}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* 5. RAM + Storage Selector (In-Page) */}
                {availableRamRomOptions.length > 1 && (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[#1B1E23]">RAM + Storage:</span>
                      <span className="text-[#2F54D6] font-bold text-xs font-mono">
                        {currentRamRomString}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {availableRamRomOptions.map(opt => {
                        const isSelected = activeProduct.specs?.ram === opt.ram && activeProduct.specs?.storage === opt.storage;
                        return (
                          <button
                            key={opt.key}
                            type="button"
                            onClick={() => handleSelectRamRom(opt.ram, opt.storage)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                              isSelected
                                ? 'bg-[#2F54D6] text-white border-[#2F54D6] shadow-2xs ring-1 ring-[#2F54D6]'
                                : 'bg-white text-[#1B1E23] border-neutral-200 hover:border-neutral-300 hover:bg-[#F6F1E6]'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* 6. Stock Status */}
                <div className="text-xs">
                  {activeProduct.stock > 5 ? (
                    <span className="text-[#1F7A5C] font-semibold flex items-center bg-[#EBF5F1] px-2.5 py-1 rounded-md text-xs w-fit">
                      <ShieldCheck className="w-4 h-4 mr-1.5 text-[#1F7A5C]" /> In Stock ({activeProduct.stock} units available)
                    </span>
                  ) : activeProduct.stock > 0 ? (
                    <span className="text-[#B23D22] font-semibold flex items-center bg-[#FBF0ED] px-2.5 py-1 rounded-md text-xs w-fit">
                      Only {activeProduct.stock} units left in stock
                    </span>
                  ) : (
                    <span className="text-[#5B6270] font-medium bg-neutral-100 px-2.5 py-1 rounded-md text-xs w-fit">
                      Out of Stock
                    </span>
                  )}
                </div>

                {/* 7. Warranty */}
                <div className="bg-[#FAFAFA] p-3 rounded-lg border border-neutral-200 text-xs text-[#5B6270] space-y-1">
                  <p className="flex items-center text-[#1B1E23] font-semibold">
                    <ShieldCheck className="w-4 h-4 mr-1.5 text-[#2F54D6]" />
                    <span>Warranty: {activeProduct.warranty || '1 Year Official Brand Warranty'}</span>
                  </p>
                  {activeProduct.variantRegion && (
                    <p className="text-xs text-[#5B6270]">
                      Edition: {activeProduct.variantRegion} Version import with verified serial authenticity.
                    </p>
                  )}
                </div>

                {/* 8. Delivery Information Box */}
                <div className="bg-white border border-neutral-200 rounded-xl p-3 space-y-2">
                  <div className="flex items-center space-x-1.5 text-[#1B1E23] font-bold text-xs border-b border-neutral-100 pb-1">
                    <Truck className="w-4 h-4 text-[#2F54D6]" />
                    <span>Doorstep Delivery Schedule</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="bg-[#FAFAFA] p-2 rounded-lg border border-neutral-100">
                      <span className="text-[#5B6270] block">Inside Dhaka:</span>
                      <strong className="text-[#1B1E23]">৳80</strong> <span className="text-[#5B6270] font-normal">(1–2 Days)</span>
                    </div>
                    <div className="bg-[#FAFAFA] p-2 rounded-lg border border-neutral-100">
                      <span className="text-[#5B6270] block">Outside Dhaka:</span>
                      <strong className="text-[#1B1E23]">৳150</strong> <span className="text-[#5B6270] font-normal">(3–5 Days)</span>
                    </div>
                  </div>
                </div>

              </div>

              {/* 9. Action Buttons */}
              <div className="space-y-2 pt-2 border-t border-neutral-100">
                <div className="flex items-center space-x-2">
                  <button
                    disabled={activeProduct.stock <= 0}
                    onClick={() => addToCart(activeProduct, 1)}
                    className="flex-1 bg-[#2F54D6] hover:bg-[#2445B8] disabled:bg-neutral-200 disabled:text-[#5B6270] text-white font-semibold py-2.5 rounded-lg transition-colors shadow-xs flex items-center justify-center space-x-2 text-xs cursor-pointer"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>Add to Cart</span>
                  </button>

                  <button
                    onClick={() => toggleWishlist(activeProduct.id)}
                    className={`p-2.5 rounded-lg border transition-colors cursor-pointer ${
                      isLiked ? 'bg-[#B23D22] text-white border-[#B23D22]' : 'bg-white text-[#5B6270] border-neutral-200 hover:bg-[#F6F1E6]'
                    }`}
                    title={isLiked ? 'Remove from Saved' : 'Save for Later'}
                  >
                    <Heart className="w-4 h-4 fill-current" />
                  </button>

                  <button
                    onClick={() => isCompared ? removeFromCompare(activeProduct.id) : addToCompare(activeProduct)}
                    className={`p-2.5 rounded-lg border transition-colors cursor-pointer ${
                      isCompared ? 'bg-[#2F54D6] text-white border-[#2F54D6]' : 'bg-white text-[#5B6270] border-neutral-200 hover:bg-[#F6F1E6]'
                    }`}
                    title={isCompared ? 'Remove from Comparison' : 'Add to Compare'}
                  >
                    <Scale className="w-4 h-4" />
                  </button>
                </div>
              </div>

            </div>
          </div>

          {/* 10. Navigation Tabs (Overview, Specs, Reviews, Similar Items) */}
          <div className="border-t border-neutral-100 pt-4">
            <div className="flex items-center space-x-4 sm:space-x-6 border-b border-neutral-200 pb-2 overflow-x-auto">
              <button
                onClick={() => setActiveTab('overview')}
                className={`font-semibold pb-1.5 transition-colors border-b-2 whitespace-nowrap cursor-pointer ${
                  activeTab === 'overview' ? 'text-[#2F54D6] border-[#2F54D6]' : 'border-transparent text-[#5B6270] hover:text-[#1B1E23]'
                }`}
              >
                Overview
              </button>
              <button
                onClick={() => setActiveTab('specs')}
                className={`font-semibold pb-1.5 transition-colors border-b-2 whitespace-nowrap cursor-pointer ${
                  activeTab === 'specs' ? 'text-[#2F54D6] border-[#2F54D6]' : 'border-transparent text-[#5B6270] hover:text-[#1B1E23]'
                }`}
              >
                Technical Specifications
              </button>
              <button
                onClick={() => setActiveTab('reviews')}
                className={`font-semibold pb-1.5 transition-colors border-b-2 flex items-center space-x-1.5 whitespace-nowrap cursor-pointer ${
                  activeTab === 'reviews' ? 'text-[#2F54D6] border-[#2F54D6]' : 'border-transparent text-[#5B6270] hover:text-[#1B1E23]'
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Customer Reviews ({reviewsCount})</span>
              </button>
              <button
                onClick={() => setActiveTab('recommendations')}
                className={`font-semibold pb-1.5 transition-colors border-b-2 flex items-center space-x-1.5 whitespace-nowrap cursor-pointer ${
                  activeTab === 'recommendations' ? 'text-[#2F54D6] border-[#2F54D6]' : 'border-transparent text-[#5B6270] hover:text-[#1B1E23]'
                }`}
              >
                <span>Related Products ({recommendations.length})</span>
              </button>
            </div>

            {/* Tab Contents */}
            <div className="pt-3">
              {activeTab === 'overview' && (
                <div className="text-[#5B6270] text-xs leading-relaxed space-y-2 bg-[#FAFAFA] p-4 rounded-xl border border-neutral-200">
                  <p>{activeProduct.description}</p>
                </div>
              )}

              {activeTab === 'specs' && (
                <div className="bg-[#FAFAFA] p-4 rounded-xl border border-neutral-200 space-y-2">
                  {activeProduct.variantRegion && (
                    <div className="flex justify-between py-1.5 border-b border-neutral-200/60 text-xs">
                      <span className="text-[#5B6270] font-medium">Regional Import Edition:</span>
                      <span className="text-[#1B1E23] font-semibold text-right">{activeProduct.variantRegion} Version</span>
                    </div>
                  )}
                  {activeProduct.specs && Object.entries(activeProduct.specs).map(([key, val]) => (
                    <div key={key} className="flex justify-between py-1.5 border-b border-neutral-200/60 last:border-0 text-xs">
                      <span className="text-[#5B6270] capitalize font-medium">{key.replace(/([A-Z])/g, ' $1')}:</span>
                      <span className="text-[#1B1E23] font-semibold text-right">{val}</span>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'reviews' && (
                <ProductReviews 
                  product={activeProduct}
                  onOpenAuth={onOpenAuth}
                  onReviewCountChange={(count, avg) => {
                    setReviewsCount(count);
                    setRatingScore(avg);
                  }}
                />
              )}

              {activeTab === 'recommendations' && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {recommendations.map(rec => (
                    <div
                      key={rec.product.id}
                      onClick={() => {
                        setActiveProduct(rec.product);
                        onSelectProduct(rec.product);
                      }}
                      className="bg-white border border-neutral-200 hover:border-[#2F54D6] rounded-xl p-3 cursor-pointer transition-colors space-y-1.5 shadow-2xs"
                    >
                      <div className="aspect-square bg-[#FAFAFA] rounded-lg p-2 flex items-center justify-center">
                        <img src={rec.product.images[0]} alt={rec.product.name} className="max-h-full object-contain" />
                      </div>
                      <p className="text-[10px] text-[#5B6270] uppercase font-bold">{rec.product.brand}</p>
                      <h4 className="font-semibold text-[#1B1E23] truncate text-xs">{rec.product.name}</h4>
                      <p className="text-[#1B1E23] font-bold text-xs">{formatBDT(rec.product.price)}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};

