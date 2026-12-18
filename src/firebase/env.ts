import { createFirebaseConfig, type FirebaseWebConfig } from './config';

let cachedConfig: FirebaseWebConfig | null = null;

export function getFirebaseConfig(): FirebaseWebConfig {
  if (cachedConfig) {
    return cachedConfig;
  }

  cachedConfig = createFirebaseConfig(import.meta.env);
  return cachedConfig;
}
