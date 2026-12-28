import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut as fbSignOut,
  onAuthStateChanged,
  type Auth,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  runTransaction,
  serverTimestamp,
  type Firestore,
} from 'firebase/firestore/lite';
import { firebaseConfig, firebaseEnabled } from './firebaseConfig';
import { GUIDE_SLUG } from './guideIdentity';

export interface FirebaseServices {
  app: FirebaseApp;
  auth: Auth;
  db: Firestore;
  googleProvider: GoogleAuthProvider;
  signInWithPopup: typeof signInWithPopup;
  signInWithEmailAndPassword: typeof signInWithEmailAndPassword;
  createUserWithEmailAndPassword: typeof createUserWithEmailAndPassword;
  sendPasswordResetEmail: typeof sendPasswordResetEmail;
  signOut: typeof fbSignOut;
  onAuthStateChanged: typeof onAuthStateChanged;
  doc: typeof doc;
  getDoc: typeof getDoc;
  setDoc: typeof setDoc;
  runTransaction: typeof runTransaction;
  serverTimestamp: typeof serverTimestamp;
}

let cachedServices: FirebaseServices | null = null;

export function getFirebaseServices(): FirebaseServices | null {
  if (!firebaseEnabled) return null;
  if (cachedServices) return cachedServices;

  const existing = getApps()[0];
  const app = existing ?? initializeApp(firebaseConfig);
  const auth = getAuth(app);
  const db = getFirestore(app);
  const googleProvider = new GoogleAuthProvider();
  googleProvider.setCustomParameters({ prompt: 'select_account' });

  cachedServices = {
    app,
    auth,
    db,
    googleProvider,
    signInWithPopup,
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    sendPasswordResetEmail,
    signOut: fbSignOut,
    onAuthStateChanged,
    doc,
    getDoc,
    setDoc,
    runTransaction,
    serverTimestamp,
  };
  return cachedServices;
}

export function getGuideDocRef(services: FirebaseServices, userId: string) {
  return services.doc(services.db, 'users', userId, 'guides', GUIDE_SLUG);
}
