import React, { useState } from 'react';
import { Heart, Scale, ShoppingBag, Star, ShieldCheck, Check, Eye, Sparkles } from 'lucide-react';
import { Product } from '../types';
import { formatBDT } from '../utils/formatters';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useCompare } from '../context/CompareContext';

interface ProductCardProps {
  product: Product;
  onSelect: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onSelect }) => {
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { addToCompare, isInCompare, removeFromCompare } = useCompare();
  const [justAdded, setJustAdded] = useState(false);

  const isLiked = isInWishlist(product.id);
  const isCompared = isInCompare(product.id);

  // Calculate percentage discount
  const discountPercent = product.mrp && product.mrp > product.price
    ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
    : 0;

  const savingsAmount = product.mrp && product.mrp > product.price
    ? product.mrp - product.price
    : 0;

  const isLowStock = product.stock > 0 && product.stock <= 5;
  const isOutOfStock = product.stock <= 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isOutOfStock) return;
    addToCart(product, 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1400);
  };

  // Primary spec highlight for quick scannability
  const primarySpec = 
    (product.specs?.ram && product.specs?.storage) ? `${product.specs.ram} • ${product.specs.storage}` :
    product.specs?.cpu ||
    product.specs?.vram ||
    product.specs?.display ||
    product.specs?.clockSpeed ||
    product.specs?.panelType ||
    product.specs?.connectivity ||
    product.brand;

  return (
    <div
      id={`product-card-${product.id}`}
      onClick={() => onSelect(product)}
      className="group bg-white border border-neutral-200/80 hover:border-neutral-300 rounded-2xl p-3.5 flex flex-col justify-between transition-all duration-300 shadow-[0_2px_8px_-2px_rgba(27,30,35,0.04)] hover:shadow-[0_12px_32px_-6px_rgba(27,30,35,0.09),0_4px_12px_-2px_rgba(27,30,35,0.03)] hover:-translate-y-1 relative cursor-pointer"
    >
      {/* 1. TOP SECTION: STUDIO IMAGE STAGE & FLOATING BADGES */}
      <div>
        {/* Studio Product Podium */}
        <div className="relative aspect-square w-full rounded-xl overflow-hidden bg-gradient-to-b from-[#FAF9F6] via-[#F5F2EA] to-[#EEE8DC]/60 border border-neutral-200/70 p-5 sm:p-6 flex items-center justify-center mb-3 group-hover:border-neutral-300 transition-colors">
          {/* Subtle Radial Glow */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(47,84,214,0.05)_0%,transparent_70%)] pointer-events-none" />

          {/* Product Image */}
          <img
            src={product.images[0]}
            alt={product.name}
            className="w-full h-full max-h-[85%] object-contain drop-shadow-[0_4px_12px_rgba(0,0,0,0.06)] group-hover:scale-105 transition-transform duration-300 ease-out z-10"
            loading="lazy"
          />

          {/* Top-Left: Discount or Featured Badge */}
          <div className="absolute top-2 left-2 z-20 flex flex-col gap-1">
            {discountPercent > 0 && (
              <span className="bg-[#B23D22] text-white font-bold text-xs px-2 py-0.5 rounded-md shadow-xs tracking-tight">
                -{discountPercent}%
              </span>
            )}
            {product.isFeatured && discountPercent === 0 && (
              <span className="bg-[#1B1E23] text-white font-bold text-xs px-2 py-0.5 rounded-md shadow-xs flex items-center space-x-1">
                <Sparkles className="w-3 h-3 text-amber-300" />
                <span>Featured</span>
              </span>
            )}
          </div>

          {/* Top-Right: Quick Action Glass Buttons */}
          <div className="absolute top-2 right-2 z-20 flex flex-col gap-1.5">
            {/* Wishlist Heart */}
            <button
              id={`wishlist-btn-${product.id}`}
              onClick={(e) => {
                e.stopPropagation();
                toggleWishlist(product.id);
              }}
              className={`p-2 rounded-lg transition-all duration-200 shadow-2xs cursor-pointer backdrop-blur-md ${
                isLiked
                  ? 'bg-[#B23D22] text-white scale-105'
                  : 'bg-white/85 text-[#5B6270] hover:text-[#B23D22] hover:bg-white border border-neutral-200/80 hover:border-neutral-300'
              }`}
              title={isLiked ? 'Remove from Wishlist' : 'Add to Wishlist'}
              aria-label="Toggle wishlist"
            >
              <Heart className={`w-3.5 h-3.5 ${isLiked ? 'fill-current' : ''}`} />
            </button>

            {/* Compare Scale */}
            <button
              id={`compare-btn-${product.id}`}
              onClick={(e) => {
                e.stopPropagation();
                if (isCompared) {
                  removeFromCompare(product.id);
                } else {
                  addToCompare(product);
                }
              }}
              className={`p-2 rounded-lg transition-all duration-200 shadow-2xs cursor-pointer backdrop-blur-md ${
                isCompared
                  ? 'bg-[#2F54D6] text-white scale-105'
                  : 'bg-white/85 text-[#5B6270] hover:text-[#2F54D6] hover:bg-white border border-neutral-200/80 hover:border-neutral-300'
              }`}
              title={isCompared ? 'Remove from Comparison' : 'Add to Compare'}
              aria-label="Toggle comparison"
            >
              <Scale className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Quick View Pill (Hover reveal) */}
          <div className="absolute bottom-2 inset-x-4 z-20 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex justify-center pointer-events-none sm:pointer-events-auto">
            <span className="bg-[#1B1E23]/90 backdrop-blur-md text-white text-xs font-semibold px-3 py-1 rounded-full shadow-md flex items-center space-x-1.5 border border-white/20">
              <Eye className="w-3.5 h-3.5 text-neutral-300" />
              <span>Quick View</span>
            </span>
          </div>
        </div>

        {/* Brand & Stock Status Header */}
        <div className="flex items-center justify-between text-xs mb-1.5">
          <div className="flex items-center space-x-1.5">
            <span className="font-bold text-[#2F54D6] uppercase tracking-wider text-xs bg-[#2F54D6]/8 px-2 py-0.5 rounded-md">
              {product.brand}
            </span>
            <span className="text-[#1F7A5C] font-semibold text-xs bg-[#EBF5F1] px-2 py-0.5 rounded-md border border-[#1F7A5C]/20 hidden sm:inline-flex items-center space-x-0.5">
              <ShieldCheck className="w-3 h-3 text-[#1F7A5C]" />
              <span>Warranty</span>
            </span>
          </div>
          {isOutOfStock ? (
            <span className="text-[#5B6270] font-medium bg-neutral-100 px-2 py-0.5 rounded-md text-xs">
              Out of Stock
            </span>
          ) : isLowStock ? (
            <span className="text-[#B23D22] font-semibold bg-[#FBF0ED] px-2 py-0.5 rounded-md text-xs flex items-center">
              <span className="w-1.5 h-1.5 rounded-full bg-[#B23D22] mr-1 animate-pulse" />
              Only {product.stock} left
            </span>
          ) : (
            <span className="text-[#1F7A5C] font-semibold flex items-center text-xs bg-[#EBF5F1] px-2 py-0.5 rounded-md">
              <span className="w-1.5 h-1.5 rounded-full bg-[#1F7A5C] mr-1" />
              In Stock
            </span>
          )}
        </div>

        {/* Product Title */}
        <h3 className="font-semibold text-[#1B1E23] group-hover:text-[#2F54D6] transition-colors text-xs sm:text-sm line-clamp-2 leading-snug mb-1.5 min-h-[38px]">
          {product.name}
        </h3>

        {/* Key Spec Snippet */}
        <div className="text-xs text-[#5B6270] mb-2 line-clamp-1 bg-[#FAF8F5] px-2.5 py-1 rounded-lg border border-neutral-200/70 font-medium">
          {primarySpec}
        </div>

        {/* Region & Variant Pills */}
        {(product.variantRegion || (product.specs?.ram && product.specs?.storage)) && (
          <div className="flex flex-wrap items-center gap-1.5 mb-2.5">
            {product.variantRegion && (
              <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-[#F6F1E6] text-[#1B1E23] border border-neutral-200/90">
                {product.variantRegion}
              </span>
            )}
            {product.specs?.ram && product.specs?.storage && (
              <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-neutral-100 text-[#5B6270]">
                {product.specs.ram} / {product.specs.storage}
              </span>
            )}
          </div>
        )}
      </div>

      {/* 2. BOTTOM SECTION: PRICING, RATING & ADD TO CART */}
      <div className="pt-2.5 border-t border-neutral-100">
        {/* Pricing Block */}
        <div className="flex items-baseline justify-between mb-1.5">
          <div className="flex items-baseline space-x-1.5">
            <span className="text-base sm:text-lg font-black text-[#1B1E23] tracking-tight">
              {formatBDT(product.price)}
            </span>
            {product.mrp && product.mrp > product.price && (
              <span className="text-xs text-[#5B6270] line-through font-normal">
                {formatBDT(product.mrp)}
              </span>
            )}
          </div>

          {savingsAmount > 0 && (
            <span className="text-[10px] font-bold text-[#1F7A5C] hidden sm:inline">
              Save {formatBDT(savingsAmount)}
            </span>
          )}
        </div>

        {/* Rating and Cart Button Row */}
        <div className="flex items-center justify-between gap-2 mt-1">
          {/* Star Rating */}
          <div className="flex items-center text-xs text-[#5B6270]">
            <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500 mr-1 shrink-0" />
            <span className="font-bold text-[#1B1E23] text-xs">{product.rating}</span>
            <span className="text-[#5B6270] text-[10px] ml-1">({product.reviewCount})</span>
          </div>

          {/* Add to Cart Button */}
          <button
            id={`add-to-cart-btn-${product.id}`}
            disabled={isOutOfStock}
            onClick={handleAddToCart}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center space-x-1.5 transition-all duration-200 cursor-pointer shadow-2xs shrink-0 ${
              isOutOfStock
                ? 'bg-neutral-100 text-[#5B6270] cursor-not-allowed'
                : justAdded
                ? 'bg-[#1F7A5C] text-white scale-105'
                : 'bg-[#1B1E23] hover:bg-[#2F54D6] text-white active:scale-95 hover:shadow-xs'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Added</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Add</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

