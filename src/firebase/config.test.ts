import { describe, expect, it } from 'vitest';

import { createFirebaseConfig } from './config';

describe('createFirebaseConfig', () => {
  it('requires an API key and project id', () => {
    expect(() => createFirebaseConfig({})).toThrow(/Firebase is not configured/);
    expect(() =>
      createFirebaseConfig({ VITE_FIREBASE_PROJECT_ID: 'demo' }),
    ).toThrow(/VITE_FIREBASE_API_KEY/);
  });

  it('trims values and defaults the Firestore database id', () => {
    const config = createFirebaseConfig({
      VITE_FIREBASE_API_KEY: ' key ',
      VITE_FIREBASE_PROJECT_ID: ' project ',
      VITE_FIREBASE_AUTH_DOMAIN: ' project.firebaseapp.com ',
    });

    expect(config).toEqual({
      apiKey: 'key',
      projectId: 'project',
      authDomain: 'project.firebaseapp.com',
      appId: undefined,
      storageBucket: undefined,
      messagingSenderId: undefined,
      firestoreDatabaseId: '(default)',
    });
  });
});
