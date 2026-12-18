import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import { getFirestore, type Firestore } from 'firebase/firestore';

import { getFirebaseConfig } from './env';

let cachedApp: FirebaseApp | null = null;
let cachedDb: Firestore | null = null;

export function getFirebaseApp(): FirebaseApp {
  if (cachedApp) {
    return cachedApp;
  }

  cachedApp = getApps().length > 0 ? getApp() : initializeApp(createFirebaseOptions());
  return cachedApp;
}

function createFirebaseOptions() {
  const config = getFirebaseConfig();

  return {
    apiKey: config.apiKey,
    projectId: config.projectId,
    authDomain: config.authDomain,
    appId: config.appId,
    storageBucket: config.storageBucket,
    messagingSenderId: config.messagingSenderId,
  };
}

export function getDb(): Firestore {
  if (cachedDb) {
    return cachedDb;
  }

  const config = getFirebaseConfig();
  cachedDb =
    config.firestoreDatabaseId === '(default)'
      ? getFirestore(getFirebaseApp())
      : getFirestore(getFirebaseApp(), config.firestoreDatabaseId);

  return cachedDb;
}
