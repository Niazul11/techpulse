export type Category =
  | 'smartphones'
  | 'laptops'
  | 'pc-components'
  | 'monitors'
  | 'audio'
  | 'wearables'
  | 'accessories';

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: Category;
  price: number; // in BDT
  mrp?: number; // regular price, shown crossed out when higher than price
  images: string[];
  stock: number;
  warranty: string;
  description: string;
  specs: Record<string, string | undefined>;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export type DeliveryZone = 'dhaka' | 'outside';

export interface ShippingAddress {
  fullName: string;
  phone: string;
  email: string;
  fullAddress: string;
  district: string;
  division: string;
  deliveryZone: DeliveryZone;
}

export type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';

export interface Order {
  id: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: ShippingAddress;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  paymentMethod: 'cod';
  paymentStatus: 'pending' | 'paid';
  status: OrderStatus;
  createdAt: string;
}
