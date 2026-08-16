export type CategorySlug = 
  | 'smartphones' 
  | 'laptops' 
  | 'pc-components' 
  | 'monitors' 
  | 'audio' 
  | 'wearables' 
  | 'accessories'
  | 'audio-accessories';

export interface ProductSpecs {
  // Smartphone
  display?: string;
  processor?: string;
  chipset?: string;
  ram?: string;
  storage?: string;
  camera?: string;
  battery?: string;
  charging?: string;

  // Laptop
  cpu?: string;
  gpu?: string;
  screenSize?: string;

  // Component / GPU
  vram?: string;
  architecture?: string;
  memoryType?: string;
  clockSpeed?: string;
  powerDraw?: string;

  // Monitor
  panelType?: string;
  resolution?: string;
  refreshRate?: string;
  ports?: string;

  // Audio / Wearables / Accessories
  connectivity?: string;
  anc?: string;
  waterResistance?: string;
  weight?: string;

  [key: string]: string | undefined;
}

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: CategorySlug;
  price: number; // in BDT
  mrp?: number;  // original price in BDT for discount calculation
  images: string[];
  rating: number;
  reviewCount: number;
  stock: number;
  warranty: string;
  description: string;
  isFeatured?: boolean;
  isPopular?: boolean;
  isNewArrival?: boolean;
  modelNumber?: string;
  variantRegion?: 'Global' | 'Indian' | 'Chinese';
  variantGroupId?: string;
  specs: ProductSpecs;
  createdAt?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: CategorySlug;
  iconName: string;
  description: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface BDAddress {
  fullName?: string;
  phone?: string;
  email?: string;
  street?: string;
  division: string;
  district: string;
  area?: string;
  fullAddress?: string;
  postalCode?: string;
  deliveryZone?: 'dhaka' | 'outside';
}

export type PaymentMethod = 'cod' | 'bkash' | 'nagad' | 'rocket' | 'card';
export type PaymentStatus = 'pending' | 'paid' | 'failed';
export type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';

export interface TrackingStep {
  status: OrderStatus;
  timestamp: string;
  note: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  brand: string;
  price: number;
  quantity: number;
  image: string;
}

export interface Order {
  id: string;
  userId: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  shippingAddress: BDAddress;
  items: CartItem[];
  subtotal: number;
  deliveryFee?: number;
  shippingCharge?: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paymentTxnId?: string;
  status: OrderStatus;
  notes?: string;
  createdAt: string;
  updatedAt?: string;
  trackingHistory?: TrackingStep[];
}

export interface UserProfile {
  uid: string;
  email: string;
  name: string;
  phone: string;
  role?: 'customer' | 'admin';
  address?: BDAddress;
  createdAt: string;
}

export interface Review {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  userEmail?: string;
  userAvatar?: string;
  rating: number; // 1 to 5
  title?: string;
  comment: string;
  verifiedPurchase?: boolean;
  createdAt: string;
  likes?: number;
  likedBy?: string[];
  pros?: string[];
  cons?: string[];
}

export interface FilterState {
  searchQuery: string;
  category: CategorySlug | 'all';
  brands: string[];
  minPrice: number;
  maxPrice: number;
  inStockOnly: boolean;
  specFilters: Record<string, string[]>;
  sortBy: 'featured' | 'price-asc' | 'price-desc' | 'price-low' | 'price-high' | 'rating' | 'newest';
}

export interface RecommendationResult {
  product: Product;
  score: number;
  reason: string;
}
