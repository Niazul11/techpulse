import React, { useState, useEffect } from 'react';
import { 
  Truck, 
  BadgeCheck, 
  ArrowRight, 
  ShieldCheck, 
  CreditCard,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Zap,
  RotateCcw,
  Flame,
  CheckCircle2
} from 'lucide-react';
import { Product, CategorySlug } from '../types';
import { formatBDT } from '../utils/formatters';

interface HeroSlide {
  id: string;
  badge: string;
  tagline: string;
  title: string;
  subtitle: string;
  specsHighlight: string[];
  price: number;
  mrp: number;
  image: string;
  category: CategorySlug;
  productId: string;
  accentColor: string;
  glowColor: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'slide-sp-01',
    badge: 'FLAGSHIP TITANIUM • 2025',
    tagline: 'Aerospace Natural Titanium',
    title: 'Apple iPhone 15 Pro Max',
    subtitle: 'A17 Pro 3nm Industry-First Architecture, 48MP Pro Photonic Camera with 5x Telephoto Optical Zoom, Action Button & USB-C 3.2.',
    specsHighlight: ['8 GB Unified RAM', '256 GB NVMe', '6.7" 120Hz ProMotion', 'A17 Pro (3nm)'],
    price: 168999,
    mrp: 179999,
    image: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=1000&q=80',
    category: 'smartphones',
    productId: 'prod-sp-01',
    accentColor: '#2F54D6',
    glowColor: 'rgba(47, 84, 214, 0.15)'
  },
  {
    id: 'slide-lp-01',
    badge: 'EXTREME WORKSTATION & GAMING',
    tagline: 'OLED 240Hz Nebula Display',
    title: 'ASUS ROG Zephyrus G16',
    subtitle: 'Intel Core Ultra 9 185H with dedicated AI NPU, NVIDIA GeForce RTX 4080 12GB GDDR6, CNC Aluminum Chassis with Slash Lighting.',
    specsHighlight: ['32 GB LPDDR5X', '1 TB Gen4 SSD', '240Hz 2.5K OLED', 'RTX 4080 12GB'],
    price: 315000,
    mrp: 335000,
    image: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=1000&q=80',
    category: 'laptops',
    productId: 'prod-lp-03',
    accentColor: '#B23D22',
    glowColor: 'rgba(178, 61, 34, 0.15)'
  },
  {
    id: 'slide-sp-02',
    badge: 'GALAXY AI TITAN • S-PEN',
    tagline: 'Snapdragon 8 Gen 3 for Galaxy',
    title: 'Samsung Galaxy S24 Ultra 5G',
    subtitle: 'Next-generation Galaxy AI with Circle to Search, 200MP Quad-Tele Camera System, 2600 nits LTPO AMOLED 2X, and Grade-2 Titanium frame.',
    specsHighlight: ['12 GB RAM', '256 GB UFS 4.0', '200MP Quad OIS', '5000 mAh Battery'],
    price: 154999,
    mrp: 165000,
    image: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&w=1000&q=80',
    category: 'smartphones',
    productId: 'prod-sp-02',
    accentColor: '#1F7A5C',
    glowColor: 'rgba(31, 122, 92, 0.15)'
  },
  {
    id: 'slide-pc-01',
    badge: 'NEXT-GEN HARDWARE & OVERCLOCKING',
    tagline: 'DDR5 6000MHz CL30 RGB High-Speed Kit',
    title: 'Corsair Vengeance RGB DDR5',
    subtitle: 'Ultra-low latency CL30 timings for Intel XMP 3.0 & AMD EXPO, panoramic 10-zone RGB lighting, and custom onboard PMIC power regulation.',
    specsHighlight: ['32 GB (2x16GB)', 'DDR5-6000MHz', 'CL30 Timings', 'Lifetime Warranty'],
    price: 18500,
    mrp: 20000,
    image: 'https://images.unsplash.com/photo-1562976540-1502c2145186?auto=format&fit=crop&w=1000&q=80',
    category: 'pc-components',
    productId: 'prod-pc-ram-01',
    accentColor: '#2F54D6',
    glowColor: 'rgba(47, 84, 214, 0.15)'
  }
];

const POPULAR_BRANDS = [
  { name: 'Apple', logo: ' Apple', category: 'smartphones' as CategorySlug },
  { name: 'Samsung', logo: 'Samsung Galaxy', category: 'smartphones' as CategorySlug },
  { name: 'ASUS', logo: 'ASUS ROG', category: 'laptops' as CategorySlug },
  { name: 'Dell', logo: 'Dell XPS', category: 'laptops' as CategorySlug },
  { name: 'HP', logo: 'HP Victus', category: 'laptops' as CategorySlug },
  { name: 'Lenovo', logo: 'Lenovo Legion', category: 'laptops' as CategorySlug },
  { name: 'Intel', logo: 'Intel Core', category: 'pc-components' as CategorySlug },
  { name: 'AMD', logo: 'AMD Ryzen', category: 'pc-components' as CategorySlug },
  { name: 'MSI', logo: 'MSI Gaming', category: 'pc-components' as CategorySlug },
  { name: 'Gigabyte', logo: 'Gigabyte', category: 'pc-components' as CategorySlug },
  { name: 'Corsair', logo: 'Corsair', category: 'pc-components' as CategorySlug },
  { name: 'G.Skill', logo: 'G.Skill Trident', category: 'pc-components' as CategorySlug },
  { name: 'Western Digital', logo: 'WD_BLACK', category: 'pc-components' as CategorySlug },
  { name: 'Google', logo: 'Google Pixel', category: 'smartphones' as CategorySlug },
  { name: 'Xiaomi', logo: 'Xiaomi', category: 'smartphones' as CategorySlug },
  { name: 'OnePlus', logo: 'OnePlus', category: 'smartphones' as CategorySlug },
  { name: 'Nothing', logo: 'Nothing', category: 'smartphones' as CategorySlug },
  { name: 'Sony', logo: 'Sony Audio', category: 'audio' as CategorySlug },
  { name: 'Bose', logo: 'Bose QC', category: 'audio' as CategorySlug },
  { name: 'Logitech', logo: 'Logitech', category: 'accessories' as CategorySlug },
  { name: 'Razer', logo: 'Razer Chroma', category: 'accessories' as CategorySlug }
];

interface HeroPromosProps {
  onShopFeatured?: (product?: Product) => void;
  allProducts?: Product[];
  onSelectBrand?: (brand: string, category?: CategorySlug) => void;
  onSelectCategory?: (category: CategorySlug) => void;
}

export const HeroPromos: React.FC<HeroPromosProps> = ({ 
  onShopFeatured,
  allProducts = [],
  onSelectBrand,
  onSelectCategory
}) => {
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Auto slide rotation every 5 seconds
  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      setCurrentSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5500);
    return () => clearInterval(interval);
  }, [isPaused]);

  const currentSlide = HERO_SLIDES[currentSlideIndex];

  const handleNextSlide = () => {
    setCurrentSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length);
  };

  const handlePrevSlide = () => {
    setCurrentSlideIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  const handleActionClick = () => {
    if (onShopFeatured) {
      const match = allProducts.find(p => p.id === currentSlide.productId || p.name.includes(currentSlide.title));
      onShopFeatured(match);
    }
  };

  return (
    <div className="space-y-4 my-2">
      
      {/* 1. TOP LIVE TICKER / ANNOUNCEMENT STRIP */}
      <div className="bg-[#1B1E23] text-white rounded-xl px-4 py-2 flex items-center justify-between shadow-xs text-xs overflow-hidden">
        <div className="flex items-center space-x-2 truncate">
          <span className="flex items-center space-x-1 bg-[#2F54D6] text-white font-bold text-xs uppercase px-2.5 py-0.5 rounded-full shrink-0 tracking-wider">
            <Flame className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
            <span>Tech Deals</span>
          </span>
          <span className="text-neutral-200 text-xs sm:text-sm font-medium truncate">
            Special Ramadan & Flagship Deals: 0% EMI Available on iPhones, Galaxy S24 & RTX 40-Series Laptops!
          </span>
        </div>
        <div className="hidden sm:flex items-center space-x-3 text-xs text-neutral-300 shrink-0 font-medium pl-4">
          <span className="flex items-center space-x-1">
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            <span>Fast Express Delivery</span>
          </span>
          <span>•</span>
          <span className="text-[#3DD598] font-bold">100% Official Brand Warranty</span>
        </div>
      </div>

      {/* 2. FLAGSHIP INTERACTIVE HERO CAROUSEL */}
      <div 
        className="relative overflow-hidden bg-gradient-to-br from-[#FAF8F5] via-[#F6F1E6] to-[#ECE5D8] border border-neutral-200/90 rounded-2xl shadow-xs"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        {/* Background Subtle Tech Glow Gradients */}
        <div 
          className="absolute -top-24 -right-24 w-96 h-96 rounded-full blur-3xl pointer-events-none transition-all duration-700 opacity-60"
          style={{ backgroundColor: currentSlide.glowColor }}
        />
        <div 
          className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full blur-3xl pointer-events-none transition-all duration-700 opacity-40"
          style={{ backgroundColor: currentSlide.glowColor }}
        />

        <div className="relative z-10 p-6 sm:p-8 md:p-10">
          <div className="grid md:grid-cols-12 gap-8 items-center">
            
            {/* Left Content Column (7 cols) */}
            <div className="md:col-span-7 space-y-4">
              
              {/* Badge & Category Tag */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center space-x-1.5 bg-white border border-neutral-200 text-[#1B1E23] text-xs font-bold px-3 py-1 rounded-full shadow-2xs">
                  <Sparkles className="w-3.5 h-3.5 text-[#2F54D6]" />
                  <span>{currentSlide.badge}</span>
                </span>

                <span className="text-xs text-[#5B6270] font-semibold uppercase tracking-wider bg-neutral-200/60 px-3 py-1 rounded-full">
                  {currentSlide.tagline}
                </span>
              </div>

              {/* Main Headline */}
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#1B1E23] tracking-tight leading-tight">
                {currentSlide.title}
              </h1>

              {/* Subtitle Description */}
              <p className="text-[#5B6270] text-xs sm:text-sm leading-relaxed max-w-xl">
                {currentSlide.subtitle}
              </p>

              {/* Spec Highlights Grid Chips */}
              <div className="flex flex-wrap gap-2 pt-1">
                {currentSlide.specsHighlight.map((spec, i) => (
                  <span 
                    key={i}
                    className="inline-flex items-center space-x-1 bg-white/90 border border-neutral-200/90 text-[#1B1E23] text-xs font-semibold px-2.5 py-1 rounded-lg shadow-2xs"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#1F7A5C]" />
                    <span>{spec}</span>
                  </span>
                ))}
              </div>

              {/* Pricing & Call to Actions */}
              <div className="pt-3 flex flex-wrap items-center gap-4 sm:gap-6">
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="text-xl sm:text-2xl lg:text-3xl font-black text-[#1B1E23] tracking-tight">
                      {formatBDT(currentSlide.price)}
                    </span>
                    {currentSlide.mrp > currentSlide.price && (
                      <span className="text-xs sm:text-sm text-[#5B6270] line-through font-medium">
                        {formatBDT(currentSlide.mrp)}
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-[#1F7A5C] font-bold block mt-0.5">
                    Save {formatBDT(currentSlide.mrp - currentSlide.price)} • Official Stock with 100% Genuine Seal
                  </span>
                </div>

                <div className="flex items-center space-x-2.5">
                  <button
                    onClick={handleActionClick}
                    className="bg-[#2F54D6] hover:bg-[#2445B8] text-white font-bold text-xs sm:text-sm px-5 py-2.5 rounded-xl transition-all shadow-xs flex items-center space-x-2 group cursor-pointer hover:shadow-md"
                  >
                    <span>View Specifications</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </button>

                  {onSelectCategory && (
                    <button
                      onClick={() => onSelectCategory(currentSlide.category)}
                      className="bg-white hover:bg-neutral-50 text-[#1B1E23] font-semibold text-xs sm:text-sm px-4 py-2.5 rounded-xl border border-neutral-200 transition-colors shadow-2xs cursor-pointer"
                    >
                      Explore {currentSlide.category === 'smartphones' ? 'Smartphones' : currentSlide.category === 'laptops' ? 'Laptops' : 'Components'}
                    </button>
                  )}
                </div>
              </div>

            </div>

            {/* Right Product Image & Badge Column (5 cols) */}
            <div className="md:col-span-5 relative flex justify-center items-center">
              <div className="w-full max-w-sm bg-white rounded-2xl border border-neutral-200/90 p-4 sm:p-5 flex flex-col justify-between shadow-md group transition-all">
                
                {/* Top Bar: Official Warranty & Authenticity Badge (Never overlaps image) */}
                <div className="flex items-center justify-between mb-2">
                  <div className="bg-[#EBF5F1] text-[#1F7A5C] border border-[#1F7A5C]/20 text-xs font-bold px-3 py-1 rounded-full flex items-center space-x-1 shadow-2xs">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Official Warranty</span>
                  </div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#2F54D6] bg-[#2F54D6]/8 px-2.5 py-1 rounded-md">
                    100% Authentic Product
                  </span>
                </div>

                {/* Main Showcase Image Stage with dedicated breathing room */}
                <div className="relative w-full h-44 sm:h-52 my-1 rounded-xl overflow-hidden bg-gradient-to-b from-[#FAF9F6] to-[#F5F2EA]/70 flex items-center justify-center p-3 border border-neutral-100/80">
                  <img
                    src={currentSlide.image}
                    alt={currentSlide.title}
                    className="max-h-full max-w-full object-contain drop-shadow-md group-hover:scale-105 transition-transform duration-300 ease-out"
                  />
                </div>

                {/* Bottom Bar: Stock & Dispatch Status with Live Price */}
                <div className="flex items-center justify-between mt-2 pt-2 border-t border-neutral-100">
                  <div className="bg-[#1B1E23] text-white font-bold text-xs px-2.5 py-1 rounded-lg shadow-xs flex items-center space-x-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#3DD598] animate-pulse" />
                    <span>In Stock • Ready to Dispatch</span>
                  </div>
                  <span className="text-xs sm:text-sm font-bold text-[#1B1E23]">
                    {formatBDT(currentSlide.price)}
                  </span>
                </div>

              </div>
            </div>

          </div>
        </div>

        {/* Carousel Bottom Control Bar */}
        <div className="relative z-10 px-6 py-3 bg-white/60 backdrop-blur-xs border-t border-neutral-200/80 flex items-center justify-between">
          
          {/* Slide Progress Dots / Names */}
          <div className="flex items-center space-x-2">
            {HERO_SLIDES.map((slide, idx) => (
              <button
                key={slide.id}
                onClick={() => setCurrentSlideIndex(idx)}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  currentSlideIndex === idx
                    ? 'bg-[#2F54D6] text-white shadow-2xs'
                    : 'text-[#5B6270] hover:text-[#1B1E23] hover:bg-neutral-100'
                }`}
              >
                <span className="text-xs">{idx + 1}</span>
                <span className="hidden sm:inline text-xs truncate max-w-[120px]">
                  {slide.title.split(' ')[0]} {slide.title.split(' ')[1]}
                </span>
              </button>
            ))}
          </div>

          {/* Navigation Arrows */}
          <div className="flex items-center space-x-1.5">
            <button
              onClick={handlePrevSlide}
              className="p-1.5 rounded-lg bg-white border border-neutral-200 text-[#5B6270] hover:text-[#1B1E23] hover:bg-neutral-50 transition-colors shadow-2xs cursor-pointer"
              aria-label="Previous Slide"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={handleNextSlide}
              className="p-1.5 rounded-lg bg-white border border-neutral-200 text-[#5B6270] hover:text-[#1B1E23] hover:bg-neutral-50 transition-colors shadow-2xs cursor-pointer"
              aria-label="Next Slide"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* 3. AUTHORIZED BRAND SHOWCASE BAR */}
      <div className="bg-white border border-neutral-200 rounded-xl p-3 shadow-2xs">
        <div className="flex items-center justify-between gap-2 overflow-x-auto no-scrollbar">
          <span className="text-xs font-bold text-[#5B6270] uppercase tracking-wider shrink-0 mr-2 flex items-center space-x-1">
            <BadgeCheck className="w-4 h-4 text-[#2F54D6]" />
            <span>Authorized Brands:</span>
          </span>

          <div className="flex items-center space-x-2 shrink-0">
            {POPULAR_BRANDS.map((brand) => (
              <button
                key={brand.name}
                id={`brand-showcase-${brand.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                onClick={() => {
                  if (onSelectBrand) {
                    onSelectBrand(brand.name, brand.category);
                  }
                }}
                className="px-3.5 py-1.5 rounded-lg bg-[#FAFAFA] hover:bg-[#F6F1E6] border border-neutral-200 text-xs font-bold text-[#1B1E23] hover:text-[#2F54D6] transition-colors cursor-pointer shrink-0"
              >
                {brand.logo}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 4. 4-PILLAR VALUE PROPOSITION HIGHLIGHTS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white border border-neutral-200 rounded-xl p-3.5 flex items-center space-x-3 shadow-2xs hover:border-[#2F54D6]/40 transition-colors">
          <div className="w-10 h-10 rounded-xl bg-[#2F54D6]/10 text-[#2F54D6] flex items-center justify-center shrink-0">
            <BadgeCheck className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs sm:text-sm font-bold text-[#1B1E23]">100% Genuine & Sealed Stock</p>
            <p className="text-xs text-[#5B6270] leading-normal">Official brand seals & serial verification</p>
          </div>
        </div>

        <div className="bg-white border border-neutral-200 rounded-xl p-3.5 flex items-center space-x-3 shadow-2xs hover:border-[#2F54D6]/40 transition-colors">
          <div className="w-10 h-10 rounded-xl bg-[#1F7A5C]/10 text-[#1F7A5C] flex items-center justify-center shrink-0">
            <Truck className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs sm:text-sm font-bold text-[#1B1E23]">Express Doorstep Delivery</p>
            <p className="text-xs text-[#5B6270] leading-normal">Dhaka 1–2 Days • Nationwide 2–4 Days</p>
          </div>
        </div>

        <div className="bg-white border border-neutral-200 rounded-xl p-3.5 flex items-center space-x-3 shadow-2xs hover:border-[#2F54D6]/40 transition-colors">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center shrink-0">
            <CreditCard className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs sm:text-sm font-bold text-[#1B1E23]">bKash, Nagad & Cash on Delivery</p>
            <p className="text-xs text-[#5B6270] leading-normal">Inspect parcel upon delivery arrival</p>
          </div>
        </div>

        <div className="bg-white border border-neutral-200 rounded-xl p-3.5 flex items-center space-x-3 shadow-2xs hover:border-[#2F54D6]/40 transition-colors">
          <div className="w-10 h-10 rounded-xl bg-[#B23D22]/10 text-[#B23D22] flex items-center justify-center shrink-0">
            <RotateCcw className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs sm:text-sm font-bold text-[#1B1E23]">7-Day Replacement Policy</p>
            <p className="text-xs text-[#5B6270] leading-normal">Brand authorized service support</p>
          </div>
        </div>
      </div>

    </div>
  );
};
