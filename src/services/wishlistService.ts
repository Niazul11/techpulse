import {
  collection,
  doc,
  getDocs,
  setDoc,
  deleteDoc,
  onSnapshot,
  Unsubscribe
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../lib/firebase';

const LOCAL_STORAGE_WISHLIST_KEY = 'techpulse_wishlist_ids';

/**
 * Gets cached wishlist IDs from localStorage.
 */
export function getLocalWishlistIds(): string[] {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_WISHLIST_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

/**
 * Saves wishlist IDs to localStorage.
 */
export function saveLocalWishlistIds(ids: string[]): void {
  try {
    localStorage.setItem(LOCAL_STORAGE_WISHLIST_KEY, JSON.stringify(ids));
  } catch (e) {
    console.warn('[WishlistService] LocalStorage error:', e);
  }
}

/**
 * Subscribes to real-time wishlist items in the user subcollection:
 * users/{userId}/wishlist/{productId}
 */
export function subscribeToUserWishlist(
  userId: string,
  callback: (productIds: string[]) => void
): Unsubscribe {
  if (!isFirebaseConfigured() || !userId) {
    callback(getLocalWishlistIds());
    return () => {};
  }

  try {
    const wishlistCollectionRef = collection(db, 'users', userId, 'wishlist');
    
    const unsubscribe = onSnapshot(wishlistCollectionRef, (snapshot) => {
      const ids = snapshot.docs.map(docSnap => docSnap.id);
      saveLocalWishlistIds(ids);
      callback(ids);
    }, (error) => {
      console.warn('[WishlistService] Error reading wishlist subcollection:', error);
      callback(getLocalWishlistIds());
    });

    return unsubscribe;
  } catch (error) {
    console.warn('[WishlistService] Subscription error:', error);
    callback(getLocalWishlistIds());
    return () => {};
  }
}

/**
 * Adds a product to the user's wishlist subcollection:
 * users/{userId}/wishlist/{productId}
 */
export async function addProductToUserWishlist(userId: string, productId: string): Promise<void> {
  // Update local storage first
  const current = getLocalWishlistIds();
  if (!current.includes(productId)) {
    saveLocalWishlistIds([...current, productId]);
  }

  if (!isFirebaseConfigured() || !userId) return;

  try {
    const itemDocRef = doc(db, 'users', userId, 'wishlist', productId);
    await setDoc(itemDocRef, {
      productId,
      addedAt: new Date().toISOString()
    }, { merge: true });
  } catch (error) {
    console.warn(`[WishlistService] Error adding ${productId} to user wishlist in Firestore:`, error);
  }
}

/**
 * Removes a product from the user's wishlist subcollection:
 * users/{userId}/wishlist/{productId}
 */
export async function removeProductFromUserWishlist(userId: string, productId: string): Promise<void> {
  // Update local storage first
  const current = getLocalWishlistIds();
  saveLocalWishlistIds(current.filter(id => id !== productId));

  if (!isFirebaseConfigured() || !userId) return;

  try {
    const itemDocRef = doc(db, 'users', userId, 'wishlist', productId);
    await deleteDoc(itemDocRef);
  } catch (error) {
    console.warn(`[WishlistService] Error removing ${productId} from user wishlist in Firestore:`, error);
  }
}
