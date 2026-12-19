const ADMIN_ACTIVITY_ACTION = 'Administration';

function linkedConfig() {
  return {
    apiKey: process.env.VITE_FIREBASE_API_KEY ?? '',
    projectId: process.env.VITE_FIREBASE_PROJECT_ID ?? '',
    databaseId:
      process.env.VITE_FIREBASE_FIRESTORE_DATABASE_ID ?? '(default)',
  };
}

/**
 * Admin auth actions live in the existing game activity log so there is one
 * audit trail. Logging is best-effort and must never block sign-in or account
 * management.
 */
export async function logAdminActivity(
  actorUsername: string,
  description: string,
): Promise<void> {
  const { apiKey, projectId, databaseId } = linkedConfig();

  if (!apiKey || !projectId || !actorUsername.trim() || !description.trim()) {
    return;
  }

  try {
    const endpoint =
      `https://firestore.googleapis.com/v1/projects/` +
      `${encodeURIComponent(projectId)}/databases/${encodeURIComponent(databaseId)}/documents/activity_logs` +
      `?key=${encodeURIComponent(apiKey)}`;

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        fields: {
          username: { stringValue: actorUsername.trim().toLowerCase() },
          date_time: { timestampValue: new Date().toISOString() },
          action: { stringValue: ADMIN_ACTIVITY_ACTION },
          description: { stringValue: description },
        },
      }),
    });

    if (!response.ok) {
      console.error(`Could not write admin activity (${response.status}).`);
    }
  } catch (error) {
    console.error('Could not write admin activity.', error);
  }
}
