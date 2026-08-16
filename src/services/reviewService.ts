import {
  collection,
  doc,
  addDoc,
  getDoc,
  updateDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  Unsubscribe
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../lib/firebase';
import { Review } from '../types';
import { INITIAL_DEMO_REVIEWS } from '../data/demoReviews';

const REVIEWS_COLLECTION = 'reviews';
const LOCAL_REVIEWS_STORAGE_KEY = 'techpulse_custom_reviews_v1';

function getStoredReviews(): Review[] {
  try {
    const raw = localStorage.getItem(LOCAL_REVIEWS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveStoredReviews(reviews: Review[]): void {
  try {
    localStorage.setItem(LOCAL_REVIEWS_STORAGE_KEY, JSON.stringify(reviews));
  } catch (e) {
    console.warn('[ReviewService] LocalStorage save error:', e);
  }
}

/**
 * Creates a new customer review in Firestore and local storage cache.
 */
export async function createReviewInFirestore(reviewData: Omit<Review, 'id' | 'createdAt'>): Promise<Review> {
  const now = new Date().toISOString();
  const id = 'REV-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 1000);

  const newReviewDoc: Review = {
    id,
    ...reviewData,
    createdAt: now,
    likes: 0,
    likedBy: [],
    verifiedPurchase: reviewData.verifiedPurchase !== false,
  };

  // Immediate local cache update
  const currentLocal = getStoredReviews();
  saveStoredReviews([newReviewDoc, ...currentLocal]);

  if (!isFirebaseConfigured()) {
    return newReviewDoc;
  }

  try {
    const reviewsRef = collection(db, REVIEWS_COLLECTION);
    const docRef = await addDoc(reviewsRef, newReviewDoc);
    return {
      ...newReviewDoc,
      id: docRef.id || id,
    };
  } catch (err) {
    console.warn('[ReviewService] Error saving review to Firestore:', err);
    return newReviewDoc;
  }
}

/**
 * Subscribes to real-time reviews for a specific product.
 */
export function subscribeToProductReviews(
  productId: string,
  callback: (reviews: Review[]) => void
): Unsubscribe {
  const mergeAndEmit = (firestoreReviews: Review[] = []) => {
    const localUserReviews = getStoredReviews().filter(r => r.productId === productId);
    const demoBaseReviews = INITIAL_DEMO_REVIEWS.filter(r => r.productId === productId);

    const map = new Map<string, Review>();
    demoBaseReviews.forEach(r => map.set(r.id, r));
    localUserReviews.forEach(r => map.set(r.id, r));
    firestoreReviews.forEach(r => map.set(r.id, r));

    const combined = Array.from(map.values()).sort((a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    callback(combined);
  };

  // Initial immediate emit
  mergeAndEmit();

  if (!isFirebaseConfigured()) {
    return () => {};
  }

  try {
    const reviewsRef = collection(db, REVIEWS_COLLECTION);
    const q = query(reviewsRef, orderBy('createdAt', 'desc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const liveReviews: Review[] = snapshot.docs
        .map(docSnap => ({ id: docSnap.id, ...docSnap.data() } as Review))
        .filter(r => r.productId === productId);
      mergeAndEmit(liveReviews);
    }, (err) => {
      console.warn('[ReviewService] Reviews subscription offline mode:', err);
      mergeAndEmit();
    });

    return unsubscribe;
  } catch (err) {
    console.warn('[ReviewService] Firestore reviews subscription catch:', err);
    mergeAndEmit();
    return () => {};
  }
}

/**
 * Toggles helpful upvote for a review in Firestore.
 */
export async function toggleReviewHelpfulInFirestore(reviewId: string, userId: string): Promise<void> {
  // 1. Update local cache
  const currentLocal = getStoredReviews();
  const idx = currentLocal.findIndex(r => r.id === reviewId);
  if (idx !== -1) {
    const rev = currentLocal[idx];
    const likedBy = rev.likedBy || [];
    const hasLiked = likedBy.includes(userId);
    const updatedLikedBy = hasLiked ? likedBy.filter(id => id !== userId) : [...likedBy, userId];
    const updatedLikes = Math.max(0, (rev.likes || 0) + (hasLiked ? -1 : 1));
    currentLocal[idx] = { ...rev, likes: updatedLikes, likedBy: updatedLikedBy };
    saveStoredReviews(currentLocal);
  }

  if (!isFirebaseConfigured()) return;

  // 2. Update Firestore
  try {
    const reviewRef = doc(db, REVIEWS_COLLECTION, reviewId);
    const snap = await getDoc(reviewRef);
    if (snap.exists()) {
      const data = snap.data() as Review;
      const likedBy = data.likedBy || [];
      const hasLiked = likedBy.includes(userId);
      const updatedLikedBy = hasLiked ? likedBy.filter(id => id !== userId) : [...likedBy, userId];
      const updatedLikes = Math.max(0, (data.likes || 0) + (hasLiked ? -1 : 1));
      await updateDoc(reviewRef, { likes: updatedLikes, likedBy: updatedLikedBy });
    }
  } catch (err) {
    console.warn('[ReviewService] Helpful toggle fallback:', err);
  }
}
