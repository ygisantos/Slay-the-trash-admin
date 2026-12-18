import {
  addDoc,
  collection,
  doc,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';

import { getDb } from '../firebase/client';
import { getFirebaseConfig } from '../firebase/env';
import { COLLECTIONS, SCORE_HISTORY_ACTIONS } from '../firebase/schema';
import {
  getRestDocumentId,
  restDocumentToRecord,
  type RestDocument,
} from '../lib/restValues';
import type { AdminUser } from '../types/models';
import { mapAdminUser } from './mappers';
import { USER_FIELD_MASKS } from './userFieldMasks';

interface ListDocumentsResponse {
  documents?: RestDocument[];
  nextPageToken?: string;
}

/**
 * Read account summaries with a Firestore REST field mask. The Firebase Web
 * SDK has no field projection, so this one collection is read over REST to
 * keep passwords out of the browser response.
 *
 * The Unity game writes plaintext passwords to these documents. The field
 * mask is data minimisation for this local admin tool; the Unity project is
 * not modified and no authentication layer is included.
 */
export async function fetchUsers(signal?: AbortSignal): Promise<AdminUser[]> {
  const config = getFirebaseConfig();
  const databaseId = encodeURIComponent(config.firestoreDatabaseId);
  const endpoint =
    `https://firestore.googleapis.com/v1/projects/` +
    `${encodeURIComponent(config.projectId)}/databases/${databaseId}/documents/` +
    `${COLLECTIONS.users}`;

  const users: AdminUser[] = [];
  let pageToken: string | undefined;
  let previousToken: string | undefined;

  do {
    const params = new URLSearchParams();
    params.set('key', config.apiKey);
    params.set('pageSize', '300');

    if (pageToken) {
      params.set('pageToken', pageToken);
    }

    for (const field of USER_FIELD_MASKS) {
      params.append('mask.fieldPaths', field);
    }

    const response = await fetch(`${endpoint}?${params.toString()}`, { signal });

    if (!response.ok) {
      let details = '';

      try {
        const payload = (await response.json()) as {
          error?: { message?: string };
        };
        details = payload.error?.message ? `: ${payload.error.message}` : '';
      } catch {
        // Keep the HTTP status as the fallback error detail.
      }

      console.error(`Could not load users: ${response.status}${details}`);

      throw new Error(
        `Could not load users (${response.status}). Check the connection and try again.`,
      );
    }

    const payload = (await response.json()) as ListDocumentsResponse;

    for (const document of payload.documents ?? []) {
      users.push(
        mapAdminUser(
          getRestDocumentId(document),
          restDocumentToRecord(document),
        ),
      );
    }

    previousToken = pageToken;
    pageToken = payload.nextPageToken;
  } while (pageToken && pageToken !== previousToken);

  return users.sort((left, right) =>
    left.username.localeCompare(right.username, undefined, {
      sensitivity: 'base',
      numeric: true,
    }),
  );
}

/**
 * Mirrors FBAuthentication.ChangePassword: the game stores the password and
 * its update timestamp directly on the user document.
 *
 * The credential update is the operation that matters. The activity entry is
 * best-effort, matching the game's own fire-and-forget logging behavior.
 */
export async function resetUserPassword(
  userDocumentId: string,
  username: string,
  newPassword: string,
): Promise<void> {
  if (!userDocumentId) {
    throw new Error('A user must be selected to reset a password.');
  }

  if (newPassword.length < 8) {
    throw new Error('The new password must be at least 8 characters.');
  }

  const db = getDb();

  try {
    await updateDoc(doc(db, COLLECTIONS.users, userDocumentId), {
      password: newPassword,
      password_update_at: serverTimestamp(),
    });
  } catch (error) {
    console.error('Could not reset the user password.', error);

    throw new Error(
      'Could not reset the password. Check that the account still exists and try again.',
    );
  }

  try {
    await addDoc(collection(db, COLLECTIONS.activityLogs), {
      username: username.trim().toLowerCase(),
      date_time: serverTimestamp(),
      action: SCORE_HISTORY_ACTIONS.authentication,
      description: 'Administrator reset the password',
    });
  } catch {
    // A failed audit trail entry must not turn a successful reset into an error.
  }
}
