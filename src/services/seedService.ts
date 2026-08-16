import { collection, getDocs, doc, setDoc, writeBatch } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../lib/firebase';
import { DEMO_PRODUCTS } from '../data/demoProducts';
import { CATEGORIES } from '../data/categories';
import { INITIAL_DEMO_REVIEWS } from '../data/demoReviews';

export interface SeedResult {
  success: boolean;
  categoriesCount: number;
  productsCount: number;
  reviewsCount: number;
  message: string;
}

/**
 * Safe, intentional seed / migration function.
 * Uses stable document IDs (`cat.id`, `prod.id`, `rev.id`) with setDoc + merge: true
 * so repeated runs will NOT create duplicates or disrupt existing data.
 * Must NOT be run automatically on page reload in production.
 */
export async function seedFirestoreDatabase(force: boolean = false): Promise<SeedResult> {
  if (!isFirebaseConfigured()) {
    return {
      success: false,
      categoriesCount: 0,
      productsCount: 0,
      reviewsCount: 0,
      message: 'Firebase is not configured or offline mode is active.'
    };
  }

  try {
    const productsRef = collection(db, 'products');
    const existingSnap = await getDocs(productsRef);

    if (!existingSnap.empty && !force) {
      return {
        success: true,
        categoriesCount: CATEGORIES.length,
        productsCount: existingSnap.size,
        reviewsCount: 0,
        message: `Firestore already contains ${existingSnap.size} products. Use force seed to update documents.`
      };
    }

    console.log(`[SeedService] Migrating ${CATEGORIES.length} categories and ${DEMO_PRODUCTS.length} products to Firestore...`);

    // 1. Seed Categories with stable doc IDs
    for (const cat of CATEGORIES) {
      const catRef = doc(db, 'categories', cat.id);
      await setDoc(catRef, cat, { merge: true });
    }

    // 2. Seed Products with stable doc IDs (preserving variantGroupId, variantRegion, specs, etc.)
    for (const prod of DEMO_PRODUCTS) {
      const prodRef = doc(db, 'products', prod.id);
      await setDoc(prodRef, prod, { merge: true });
    }

    // 3. Seed Initial Demo Reviews with stable doc IDs
    for (const rev of INITIAL_DEMO_REVIEWS) {
      const revRef = doc(db, 'reviews', rev.id);
      await setDoc(revRef, rev, { merge: true });
    }

    console.log('[SeedService] Database migration completed successfully!');
    return {
      success: true,
      categoriesCount: CATEGORIES.length,
      productsCount: DEMO_PRODUCTS.length,
      reviewsCount: INITIAL_DEMO_REVIEWS.length,
      message: `Successfully seeded ${CATEGORIES.length} categories, ${DEMO_PRODUCTS.length} products, and ${INITIAL_DEMO_REVIEWS.length} reviews.`
    };
  } catch (error: any) {
    console.error('[SeedService] Error during Firestore database seeding:', error);
    return {
      success: false,
      categoriesCount: 0,
      productsCount: 0,
      reviewsCount: 0,
      message: error?.message || 'Database seeding encountered an error.'
    };
  }
}
