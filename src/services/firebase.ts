import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import { connectAuthEmulator, getAuth, type Auth } from 'firebase/auth';
import { connectFirestoreEmulator, getFirestore, type Firestore } from 'firebase/firestore';
import { connectFunctionsEmulator, getFunctions, type Functions } from 'firebase/functions';
import { connectStorageEmulator, getStorage, type FirebaseStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY?.trim() || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN?.trim() || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID?.trim() || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET?.trim() || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID?.trim() || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID?.trim() || '',
};

const placeholderMarkers = ['your-api-key', 'your-project-id', 'your-app-id'];

export const isFirebaseConfigured: boolean =
  Boolean(firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId) &&
  !placeholderMarkers.some(
    (marker) =>
      firebaseConfig.apiKey.includes(marker) ||
      firebaseConfig.projectId.includes(marker) ||
      firebaseConfig.appId.includes(marker),
  );

/**
 * When false (default), runs in Firebase Spark (free plan) compatible mode:
 * orders are written directly to Firestore with fresh price/availability checks
 * and real-time tracking via `orderStatus/{trackingToken}`.
 *
 * When true (Blaze plan), orders & tracking go through Cloud Functions for
 * strict server-side validation.
 */
export const useCloudFunctions: boolean =
  import.meta.env.VITE_USE_CLOUD_FUNCTIONS === 'true';

export const FUNCTIONS_REGION =
  import.meta.env.VITE_FIREBASE_FUNCTIONS_REGION?.trim() || 'asia-south1';

let app: FirebaseApp | null = null;
let db: Firestore | null = null;
let auth: Auth | null = null;
let storage: FirebaseStorage | null = null;
let functions: Functions | null = null;

if (isFirebaseConfigured) {
  app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
  db = getFirestore(app);
  auth = getAuth(app);
  storage = getStorage(app);
  functions = getFunctions(app, FUNCTIONS_REGION);

  if (import.meta.env.VITE_USE_FIREBASE_EMULATORS === 'true') {
    try {
      connectFirestoreEmulator(db, '127.0.0.1', 8080);
      connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
      connectStorageEmulator(storage, '127.0.0.1', 9199);
      connectFunctionsEmulator(functions, '127.0.0.1', 5001);
    } catch {
      // Emulators already connected during HMR
    }
  }
}

export { app, db, auth, storage, functions, firebaseConfig };
