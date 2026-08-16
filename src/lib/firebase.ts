import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, Auth } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';

// Environment variable configuration for Firebase
const env = (typeof import.meta !== 'undefined' && (import.meta as any).env) ? (import.meta as any).env : ({} as Record<string, string | undefined>);

// Safe optional local config loader for local development environments
let appletConfig: Record<string, string> = {};
try {
  const localConfigs = (import.meta as any).glob ? (import.meta as any).glob('/firebase-applet-config.json', { eager: true }) : {};
  appletConfig = ((localConfigs['/firebase-applet-config.json'] as any)?.default || {}) as Record<string, string>;
} catch {
  appletConfig = {};
}

const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY || appletConfig.apiKey || '',
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || appletConfig.authDomain || '',
  projectId: env.VITE_FIREBASE_PROJECT_ID || appletConfig.projectId || '',
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET || appletConfig.storageBucket || '',
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID || appletConfig.messagingSenderId || '',
  appId: env.VITE_FIREBASE_APP_ID || appletConfig.appId || '',
  firestoreDatabaseId: env.VITE_FIREBASE_DATABASE_ID || appletConfig.firestoreDatabaseId || '(default)',
};

export const isFirebaseConfigured = (): boolean => {
  return Boolean(firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.projectId !== 'unconfigured');
};

let app: FirebaseApp;
let authInstance: Auth;
let dbInstance: Firestore;

if (isFirebaseConfigured()) {
  app = !getApps().length ? initializeApp({
    apiKey: firebaseConfig.apiKey,
    authDomain: firebaseConfig.authDomain,
    projectId: firebaseConfig.projectId,
    storageBucket: firebaseConfig.storageBucket,
    messagingSenderId: firebaseConfig.messagingSenderId,
    appId: firebaseConfig.appId,
  }) : getApp();

  authInstance = getAuth(app);
  dbInstance = getFirestore(app, firebaseConfig.firestoreDatabaseId || '(default)');
} else {
  // Stub instances when unconfigured to prevent module crashes
  app = (!getApps().length ? initializeApp({
    apiKey: 'dummy-api-key',
    projectId: 'unconfigured',
  }) : getApp()) as FirebaseApp;
  authInstance = getAuth(app);
  dbInstance = getFirestore(app);
}

export const auth = authInstance;
export const db = dbInstance;
export const googleProvider = new GoogleAuthProvider();
export default app;
