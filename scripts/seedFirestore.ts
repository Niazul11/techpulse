import { initializeApp } from 'firebase/app';
import { getFirestore, collection, doc, setDoc, getDocs } from 'firebase/firestore';
import { existsSync, readFileSync } from 'fs';
import { DEMO_PRODUCTS } from '../src/data/demoProducts.js';
import { CATEGORIES } from '../src/data/categories.js';

let config: Record<string, string> = {};
if (existsSync('./firebase-applet-config.json')) {
  try {
    config = JSON.parse(readFileSync('./firebase-applet-config.json', 'utf8'));
  } catch {
    config = {};
  }
}

const apiKey = process.env.VITE_FIREBASE_API_KEY || config.apiKey;
const authDomain = process.env.VITE_FIREBASE_AUTH_DOMAIN || config.authDomain;
const projectId = process.env.VITE_FIREBASE_PROJECT_ID || config.projectId;
const storageBucket = process.env.VITE_FIREBASE_STORAGE_BUCKET || config.storageBucket;
const messagingSenderId = process.env.VITE_FIREBASE_MESSAGING_SENDER_ID || config.messagingSenderId;
const appId = process.env.VITE_FIREBASE_APP_ID || config.appId;

if (!apiKey || !projectId) {
  console.error('Firebase configuration not found in environment variables or firebase-applet-config.json.');
  process.exit(1);
}

console.log('Targeting Firebase project:', projectId);

async function run() {
  const app = initializeApp({
    apiKey,
    authDomain,
    projectId,
    storageBucket,
    messagingSenderId,
    appId
  });

  const db = getFirestore(app);

  try {
    console.log(`Writing ${CATEGORIES.length} catalog categories...`);
    for (const cat of CATEGORIES) {
      await setDoc(doc(db, 'categories', cat.id), cat, { merge: true });
    }
    console.log(`Categories write completed.`);

    console.log(`Writing ${DEMO_PRODUCTS.length} catalog products...`);
    for (const prod of DEMO_PRODUCTS) {
      await setDoc(doc(db, 'products', prod.id), prod, { merge: true });
    }
    console.log(`Products write completed.`);

    const catSnap = await getDocs(collection(db, 'categories'));
    const prodSnap = await getDocs(collection(db, 'products'));

    console.log(`\n================ SEED REPORT ================`);
    console.log(`Firestore Database: (default)`);
    console.log(`Categories Count:   ${catSnap.size}`);
    console.log(`Products Count:     ${prodSnap.size}`);
    console.log(`==============================================\n`);

    process.exit(0);
  } catch (e: any) {
    console.error(`Migration error:`, e.code || e.message);
    process.exit(1);
  }
}

run();
