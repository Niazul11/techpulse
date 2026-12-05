// All reads and writes to Firestore live in this file.
import { addDoc, collection, deleteDoc, doc, getDocs, onSnapshot, query, setDoc, where } from 'firebase/firestore';
import { db, firebaseReady } from './firebase';
import { SAMPLE_PRODUCTS } from '../data/products';
import type { Order, Product } from '../types';

// Products come from Firestore; if the collection is empty or unreachable, sample products are used.
export async function loadProducts(): Promise<Product[]> {
  if (!firebaseReady) return SAMPLE_PRODUCTS;
  try {
    const snapshot = await getDocs(collection(db, 'products'));
    if (snapshot.empty) return SAMPLE_PRODUCTS;
    return snapshot.docs.map((d) => ({ ...(d.data() as Product), id: d.id }));
  } catch (err) {
    console.warn('Could not load products, using samples', err);
    return SAMPLE_PRODUCTS;
  }
}

export async function placeOrder(order: Omit<Order, 'id'>): Promise<string> {
  const ref = await addDoc(collection(db, 'orders'), order);
  return ref.id;
}

// Calls back with the signed-in user's orders, newest first, and again whenever they change.
export function watchMyOrders(userId: string, onChange: (orders: Order[]) => void) {
  const q = query(collection(db, 'orders'), where('userId', '==', userId));
  return onSnapshot(
    q,
    (snapshot) => {
      const orders = snapshot.docs.map((d) => ({ ...(d.data() as Order), id: d.id }));
      orders.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      onChange(orders);
    },
    () => onChange([]),
  );
}

// Wishlist is stored as users/{uid}/wishlist/{productId}
export function watchWishlist(userId: string, onChange: (ids: string[]) => void) {
  return onSnapshot(collection(db, 'users', userId, 'wishlist'), (snapshot) => onChange(snapshot.docs.map((d) => d.id)));
}

export function setWishlisted(userId: string, productId: string, saved: boolean) {
  const ref = doc(db, 'users', userId, 'wishlist', productId);
  return saved ? setDoc(ref, { productId, addedAt: new Date().toISOString() }) : deleteDoc(ref);
}
