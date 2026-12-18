export interface FirebaseEnv {
  VITE_FIREBASE_API_KEY?: string;
  VITE_FIREBASE_PROJECT_ID?: string;
  VITE_FIREBASE_AUTH_DOMAIN?: string;
  VITE_FIREBASE_APP_ID?: string;
  VITE_FIREBASE_STORAGE_BUCKET?: string;
  VITE_FIREBASE_MESSAGING_SENDER_ID?: string;
  VITE_FIREBASE_FIRESTORE_DATABASE_ID?: string;
}

export interface FirebaseWebConfig {
  apiKey: string;
  projectId: string;
  authDomain?: string;
  appId?: string;
  storageBucket?: string;
  messagingSenderId?: string;
  firestoreDatabaseId: string;
}

function clean(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

/**
 * Build the client-side Firebase configuration. The API key identifies the
 * project; this local admin tool has no authentication layer.
 */
export function createFirebaseConfig(env: FirebaseEnv): FirebaseWebConfig {
  const apiKey = clean(env.VITE_FIREBASE_API_KEY);
  const projectId = clean(env.VITE_FIREBASE_PROJECT_ID);

  if (!apiKey || !projectId) {
    throw new Error(
      'Firebase is not configured. Copy .env.example to .env.local and set ' +
        'VITE_FIREBASE_API_KEY and VITE_FIREBASE_PROJECT_ID.',
    );
  }

  return {
    apiKey,
    projectId,
    authDomain: clean(env.VITE_FIREBASE_AUTH_DOMAIN),
    appId: clean(env.VITE_FIREBASE_APP_ID),
    storageBucket: clean(env.VITE_FIREBASE_STORAGE_BUCKET),
    messagingSenderId: clean(env.VITE_FIREBASE_MESSAGING_SENDER_ID),
    firestoreDatabaseId:
      clean(env.VITE_FIREBASE_FIRESTORE_DATABASE_ID) ?? '(default)',
  };
}
