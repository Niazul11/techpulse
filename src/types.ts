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
  role: 'customer' | 'owner';
  demo: boolean;
}

export interface CheckoutDetails {
  fullName: string;
  phone: string;
  address: string;
  district: string;
  division: string;
  deliveryZone: DeliveryZone;
}

export type OrderStatus = 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'returned';

export interface OrderEvent {
  kind: OrderStatus | 'no_answer';
  person: string;
  at: string;
}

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
  events: OrderEvent[];
}

// What the shop owner sees.
export interface OwnerOrder extends Omit<Order, 'fullName' | 'paymentMethod'> {
  next: OrderStatus[]; // the steps this order can take now
}

export interface OwnerSummary {
  toCall: number;
  toPack: number;
  toSend: number;
  onTheWay: number;
  refusedPercent: number;
  days: { date: string; orders: number; sales: number }[];
  best: { id: string; name: string; sold: number }[];
  low: { id: string; name: string; stock: number }[];
}

export interface ProductChange {
  kind: 'stock' | 'price';
  change: number;
  now: number;
  reason: string;
  person: string | null;
  at: string;
}
