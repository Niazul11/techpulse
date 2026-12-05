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

export interface Customer {
  id: number;
  name: string;
  email: string;
}

export interface CheckoutDetails {
  fullName: string;
  phone: string;
  address: string;
  district: string;
  division: string;
  deliveryZone: DeliveryZone;
}

export type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';

export interface OrderItem {
  productId: string;
  name: string;
  image: string | null;
  unitPrice: number;
  quantity: number;
}

export interface Order extends CheckoutDetails {
  id: number;
  customerName: string;
  subtotal: number;
  deliveryFee: number;
  total: number;
  paymentMethod: 'cod';
  status: OrderStatus;
  createdAt: string;
  items: OrderItem[];
}
