import { initializeApp, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type Auth,
  type User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  getFirestore,
  onSnapshot,
  serverTimestamp,
  setDoc,
  type Firestore,
} from 'firebase/firestore';
import { parseSaveJson, SAVE_VERSION } from '../engine/gameEngine';
import type { SaveState } from '../types/game';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY as string | undefined,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID as string | undefined,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET as string | undefined,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID as string | undefined,
  appId: import.meta.env.VITE_FIREBASE_APP_ID as string | undefined,
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.authDomain &&
    firebaseConfig.projectId &&
    firebaseConfig.appId
);

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;

if (isFirebaseConfigured) {
  try {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
  } catch {
    app = null;
    auth = null;
    db = null;
  }
}

export interface CloudUserInfo {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string | null;
}

function toUserInfo(u: User | null): CloudUserInfo | null {
  if (!u) return null;
  return {
    uid: u.uid,
    displayName: u.displayName ?? 'นักผจญภัย',
    email: u.email ?? '',
    photoURL: u.photoURL,
  };
}

export function subscribeAuthState(cb: (user: CloudUserInfo | null) => void): () => void {
  if (!auth) {
    cb(null);
    return () => undefined;
  }
  return onAuthStateChanged(auth, (u) => cb(toUserInfo(u)));
}

export async function signInWithGoogle(): Promise<CloudUserInfo> {
  if (!auth) {
    throw new Error('ยังไม่ได้ตั้งค่า Firebase Config ในไฟล์ .env');
  }
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const cred = await signInWithPopup(auth, provider);
  const info = toUserInfo(cred.user);
  if (!info) throw new Error('ไม่สามารถเข้าสู่ระบบ Google ได้');
  return info;
}

export async function signOutGoogle(): Promise<void> {
  if (!auth) return;
  await signOut(auth);
}

export async function loadCloudSave(uid: string): Promise<SaveState | null> {
  if (!db) return null;
  const ref = doc(db, 'users', uid, 'saves', 'main');
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  const data = snap.data();
  if (typeof data?.saveJson !== 'string') return null;
  return parseSaveJson(data.saveJson);
}

export async function saveToCloud(uid: string, state: SaveState): Promise<void> {
  if (!db) throw new Error('ยังไม่ได้เชื่อมต่อ Firebase Firestore');
  const saveJson = JSON.stringify(state);
  const ref = doc(db, 'users', uid, 'saves', 'main');
  await setDoc(ref, {
    uid,
    version: SAVE_VERSION,
    updatedAt: serverTimestamp(),
    saveJson,
  });
}

/**
 * Subscribes to live Cloud Firestore updates for the user's canonical save slot
 * so playing on another device automatically syncs to open tabs in real time.
 */
export function subscribeCloudSave(
  uid: string,
  onRemoteSave: (save: SaveState) => void,
  onError?: (err: Error) => void
): () => void {
  if (!db) return () => undefined;
  const ref = doc(db, 'users', uid, 'saves', 'main');
  return onSnapshot(
    ref,
    (snap) => {
      // Ignore local pending writes echoed back from this same device
      if (snap.metadata.hasPendingWrites || !snap.exists()) return;
      const data = snap.data();
      if (typeof data?.saveJson !== 'string') return;
      const parsed = parseSaveJson(data.saveJson);
      if (parsed) onRemoteSave(parsed);
    },
    (err) => {
      if (onError) onError(err);
    }
  );
}
