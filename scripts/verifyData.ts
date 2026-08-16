import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs } from 'firebase/firestore';
import { existsSync, readFileSync } from 'fs';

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

async function main() {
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
    const catSnap = await getDocs(collection(db, 'categories'));
    const prodSnap = await getDocs(collection(db, 'products'));

    console.log(`\n================ FIRESTORE VERIFICATION ================`);
    console.log(`Project ID:        ${projectId}`);
    console.log(`Database:          (default)`);
    console.log(`Categories count:  ${catSnap.size}`);
    console.log(`Products count:    ${prodSnap.size}`);
    console.log(`---------------------------------------------------------`);
    console.log(`Category IDs:      ${catSnap.docs.map(d => d.id).join(', ')}`);
    console.log(`Sample Product IDs: ${prodSnap.docs.slice(0, 5).map(d => d.id).join(', ')}`);
    console.log(`=========================================================\n`);
    process.exit(0);
  } catch (e: any) {
    console.error(`Verification error:`, e.code || e.message);
    process.exit(1);
  }
}

main().catch(console.error);
