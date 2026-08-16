import {
  collection,
  doc,
  addDoc,
  updateDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  Unsubscribe
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../lib/firebase';
import { Order, OrderStatus } from '../types';

const ORDERS_COLLECTION = 'orders';

/**
 * Creates a new order document in Cloud Firestore.
 * Requires authenticated user id matching the security rules.
 */
export async function createOrderInFirestore(orderData: Partial<Order>): Promise<Order> {
  const now = new Date().toISOString();
  const id = 'ORD-' + Math.floor(100000 + Math.random() * 900000);

  const orderDoc: Order = {
    id,
    userId: orderData.userId || '',
    customerName: orderData.customerName || orderData.shippingAddress?.fullName || 'Customer',
    customerEmail: orderData.customerEmail || orderData.shippingAddress?.email || '',
    customerPhone: orderData.customerPhone || orderData.shippingAddress?.phone || '',
    shippingAddress: orderData.shippingAddress || {
      division: 'Dhaka',
      district: 'Dhaka'
    },
    items: orderData.items || [],
    subtotal: orderData.subtotal || 0,
    deliveryFee: orderData.deliveryFee || 80,
    shippingCharge: orderData.deliveryFee || orderData.shippingCharge || 80,
    total: orderData.total || 0,
    paymentMethod: orderData.paymentMethod || 'cod',
    // All initial unverified orders default to pending payment status
    paymentStatus: 'pending',
    status: orderData.status || 'pending',
    notes: orderData.notes || '',
    createdAt: now,
    updatedAt: now,
    trackingHistory: [
      {
        status: 'pending',
        timestamp: now,
        note: 'Order placed and awaiting verification by dispatch team'
      }
    ]
  };

  if (!isFirebaseConfigured() || !orderDoc.userId) {
    return orderDoc;
  }

  try {
    const ordersRef = collection(db, ORDERS_COLLECTION);
    const docRef = await addDoc(ordersRef, orderDoc);
    return {
      ...orderDoc,
      id: docRef.id || id
    };
  } catch (error) {
    console.warn('[OrderService] Error creating order in Firestore, falling back locally:', error);
    return orderDoc;
  }
}

/**
 * Subscribes to real-time orders for a specific signed-in user.
 */
export function subscribeToUserOrders(
  userId: string,
  _userEmail: string | null | undefined,
  callback: (orders: Order[]) => void
): Unsubscribe {
  if (!isFirebaseConfigured() || !userId) {
    callback([]);
    return () => {};
  }

  try {
    const ordersRef = collection(db, ORDERS_COLLECTION);
    const q = query(ordersRef, where('userId', '==', userId));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const orders: Order[] = snapshot.docs.map(d => ({
        id: d.id,
        ...d.data()
      } as Order));

      orders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      callback(orders);
    }, (error) => {
      console.warn('[OrderService] Error in user orders listener:', error);
      callback([]);
    });

    return unsubscribe;
  } catch (error) {
    console.warn('[OrderService] Could not establish user orders subscription:', error);
    callback([]);
    return () => {};
  }
}

/**
 * Subscribes to all orders in Firestore (Admin access).
 */
export function subscribeToAllOrders(callback: (orders: Order[]) => void): Unsubscribe {
  if (!isFirebaseConfigured()) {
    callback([]);
    return () => {};
  }

  try {
    const ordersRef = collection(db, ORDERS_COLLECTION);
    const q = query(ordersRef, orderBy('createdAt', 'desc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const orders: Order[] = snapshot.docs.map(d => ({
        id: d.id,
        ...d.data()
      } as Order));
      callback(orders);
    }, (error) => {
      console.warn('[OrderService] Error in admin orders listener:', error);
      callback([]);
    });

    return unsubscribe;
  } catch (error) {
    console.warn('[OrderService] Could not establish all orders subscription:', error);
    callback([]);
    return () => {};
  }
}

/**
 * Updates status of an order in Firestore (Admin).
 */
export async function updateOrderStatusInFirestore(orderId: string, status: OrderStatus): Promise<void> {
  if (!isFirebaseConfigured()) return;

  try {
    const orderRef = doc(db, ORDERS_COLLECTION, orderId);
    await updateDoc(orderRef, {
      status,
      updatedAt: new Date().toISOString()
    });
  } catch (error) {
    console.error(`[OrderService] Error updating order ${orderId} status:`, error);
    throw error;
  }
}
