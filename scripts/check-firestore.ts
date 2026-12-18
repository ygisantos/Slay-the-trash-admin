import { config as loadEnv } from 'dotenv';
import { deleteApp, initializeApp } from 'firebase/app';
import {
  getCountFromServer,
  collection,
  initializeFirestore,
} from 'firebase/firestore';

import { createFirebaseConfig } from '../src/firebase/config';
import { COLLECTIONS } from '../src/firebase/schema';
import { USER_FIELD_MASKS } from '../src/services/userFieldMasks';

loadEnv({ path: ['.env.local', '.env'], quiet: true });

function requiredConfig() {
  try {
    return createFirebaseConfig(process.env);
  } catch (error) {
    throw new Error(
      error instanceof Error ? error.message : 'Invalid Firebase configuration.',
    );
  }
}

async function main() {
  const config = requiredConfig();
  const app = initializeApp({
    apiKey: config.apiKey,
    projectId: config.projectId,
    authDomain: config.authDomain,
    appId: config.appId,
    storageBucket: config.storageBucket,
    messagingSenderId: config.messagingSenderId,
  });

  try {
    const db = initializeFirestore(
      app,
      { experimentalForceLongPolling: true },
      config.firestoreDatabaseId,
    );

    const counts: Array<{ collection: string; documents: number }> = [];

    for (const collectionName of [
      COLLECTIONS.users,
      COLLECTIONS.points,
      COLLECTIONS.cardCollections,
      COLLECTIONS.activityLogs,
      COLLECTIONS.dailyQuest,
    ]) {
      const snapshot = await getCountFromServer(
        collection(db, collectionName),
      );

      counts.push({
        collection: collectionName,
        documents: snapshot.data().count,
      });
    }

    console.log(`Firebase project: ${config.projectId}`);
    console.table(counts);

    const endpoint =
      `https://firestore.googleapis.com/v1/projects/` +
      `${encodeURIComponent(config.projectId)}/databases/` +
      `${encodeURIComponent(config.firestoreDatabaseId)}/documents/` +
      `${COLLECTIONS.users}`;
    const params = new URLSearchParams({
      key: config.apiKey,
      pageSize: '1',
    });

    for (const field of USER_FIELD_MASKS) {
      params.append('mask.fieldPaths', field);
    }

    const response = await fetch(`${endpoint}?${params.toString()}`);

    if (!response.ok) {
      throw new Error(`Field-masked users read failed with HTTP ${response.status}.`);
    }

    const payload = (await response.json()) as {
      documents?: Array<{ fields?: Record<string, unknown> }>;
    };
    const fields = Object.keys(payload.documents?.[0]?.fields ?? {});
    const passwordPresent = fields.includes('password');

    console.log(`Field-masked users response fields: ${fields.join(', ') || '(none)'}`);
    console.log(`Password present in users response: ${passwordPresent}`);

    if (passwordPresent) {
      throw new Error('The users field mask unexpectedly returned a password field.');
    }

    console.log('Live Firestore read check passed.');
  } finally {
    await deleteApp(app);
  }
}

main().catch((error: unknown) => {
  console.error(
    error instanceof Error ? error.message : 'Firestore check failed.',
  );
  process.exitCode = 1;
});
