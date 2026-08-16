import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../lib/firebase';
import { Product, Category } from '../types';
import { DEMO_PRODUCTS } from '../data/demoProducts';
import { CATEGORIES } from '../data/categories';

const PRODUCTS_COLLECTION = 'products';
const CATEGORIES_COLLECTION = 'categories';

/**
 * Fetches all products from Cloud Firestore.
 * Automatically falls back to DEMO_PRODUCTS if Firestore is empty or unconfigured.
 */
export async function getProductsFromFirestore(): Promise<Product[]> {
  if (!isFirebaseConfigured()) {
    return DEMO_PRODUCTS;
  }

  try {
    const productsRef = collection(db, PRODUCTS_COLLECTION);
    const snapshot = await getDocs(productsRef);

    if (snapshot.empty) {
      return DEMO_PRODUCTS;
    }

    const fetched: Product[] = snapshot.docs.map(docSnap => {
      const data = docSnap.data();
      return {
        id: docSnap.id,
        ...data,
      } as Product;
    });

    return fetched;
  } catch (error) {
    console.warn('[ProductService] Error fetching products from Firestore, using local fallback:', error);
    return DEMO_PRODUCTS;
  }
}

/**
 * Fetches all categories from Cloud Firestore.
 * Falls back to CATEGORIES if Firestore is empty or offline.
 */
export async function getCategoriesFromFirestore(): Promise<Category[]> {
  if (!isFirebaseConfigured()) {
    return CATEGORIES;
  }

  try {
    const catRef = collection(db, CATEGORIES_COLLECTION);
    const snapshot = await getDocs(catRef);

    if (snapshot.empty) {
      return CATEGORIES;
    }

    const fetched: Category[] = snapshot.docs.map(docSnap => ({
      id: docSnap.id,
      ...docSnap.data()
    } as Category));

    return fetched;
  } catch (error) {
    console.warn('[ProductService] Error fetching categories from Firestore, using local fallback:', error);
    return CATEGORIES;
  }
}

/**
 * Fetches a single product by ID.
 */
export async function getProductById(productId: string): Promise<Product | null> {
  if (!isFirebaseConfigured()) {
    return DEMO_PRODUCTS.find(p => p.id === productId) || null;
  }

  try {
    const docRef = doc(db, PRODUCTS_COLLECTION, productId);
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      return { id: snap.id, ...snap.data() } as Product;
    }
    return DEMO_PRODUCTS.find(p => p.id === productId) || null;
  } catch (error) {
    console.warn(`[ProductService] Error getting product ${productId}:`, error);
    return DEMO_PRODUCTS.find(p => p.id === productId) || null;
  }
}

/**
 * Admin: Add or upsert a new product into Firestore.
 */
export async function createProductInFirestore(product: Product): Promise<Product> {
  if (!isFirebaseConfigured()) {
    return product;
  }

  try {
    const docRef = doc(db, PRODUCTS_COLLECTION, product.id);
    await setDoc(docRef, product, { merge: true });
    return product;
  } catch (error) {
    console.error('[ProductService] Error creating product in Firestore:', error);
    throw error;
  }
}

/**
 * Admin: Update an existing product in Firestore.
 */
export async function updateProductInFirestore(productId: string, updates: Partial<Product>): Promise<void> {
  if (!isFirebaseConfigured()) return;

  try {
    const docRef = doc(db, PRODUCTS_COLLECTION, productId);
    await updateDoc(docRef, updates);
  } catch (error) {
    console.error(`[ProductService] Error updating product ${productId}:`, error);
    throw error;
  }
}

/**
 * Admin: Delete a product from Firestore.
 */
export async function deleteProductFromFirestore(productId: string): Promise<void> {
  if (!isFirebaseConfigured()) return;

  try {
    const docRef = doc(db, PRODUCTS_COLLECTION, productId);
    await deleteDoc(docRef);
  } catch (error) {
    console.error(`[ProductService] Error deleting product ${productId}:`, error);
    throw error;
  }
}

/**
 * Admin: Add or upsert a new category into Firestore.
 */
export async function createCategoryInFirestore(category: Category): Promise<Category> {
  if (!isFirebaseConfigured()) {
    return category;
  }

  try {
    const docRef = doc(db, CATEGORIES_COLLECTION, category.id);
    await setDoc(docRef, category, { merge: true });
    return category;
  } catch (error) {
    console.error('[ProductService] Error creating category in Firestore:', error);
    throw error;
  }
}

/**
 * Admin: Update a category in Firestore.
 */
export async function updateCategoryInFirestore(categoryId: string, updates: Partial<Category>): Promise<void> {
  if (!isFirebaseConfigured()) return;

  try {
    const docRef = doc(db, CATEGORIES_COLLECTION, categoryId);
    await updateDoc(docRef, updates);
  } catch (error) {
    console.error(`[ProductService] Error updating category ${categoryId}:`, error);
    throw error;
  }
}

/**
 * Admin: Delete a category from Firestore.
 */
export async function deleteCategoryFromFirestore(categoryId: string): Promise<void> {
  if (!isFirebaseConfigured()) return;

  try {
    const docRef = doc(db, CATEGORIES_COLLECTION, categoryId);
    await deleteDoc(docRef);
  } catch (error) {
    console.error(`[ProductService] Error deleting category ${categoryId}:`, error);
    throw error;
  }
}

