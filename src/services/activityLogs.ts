import { collection } from 'firebase/firestore';

import { getDb } from '../firebase/client';
import { readCollectionBounded } from '../firebase/collectionReader';
import {
  COLLECTIONS,
  DEFAULT_COLLECTION_READ_LIMIT,
} from '../firebase/schema';
import type { ActivityLog, BoundedResult } from '../types/models';
import { mapActivityLog } from './mappers';

function occurredAtTime(log: ActivityLog): number {
  return log.occurredAt?.getTime() ?? Number.NEGATIVE_INFINITY;
}

export function compareActivityLogsNewestFirst(
  left: ActivityLog,
  right: ActivityLog,
): number {
  const difference = occurredAtTime(right) - occurredAtTime(left);

  if (!Number.isNaN(difference) && difference !== 0) {
    return difference;
  }

  return left.id.localeCompare(right.id);
}

/**
 * Fetch recent activity logs, newest first. The Unity game writes one
 * auto-ID document per event to the activity_logs collection.
 *
 * The whole bounded set is returned because the activity screen supports
 * text search and cross-field filtering; reducing that to server queries
 * would require composite indexes and still could not search descriptions.
 */
export async function fetchActivityLogs(
  maxRecords = DEFAULT_COLLECTION_READ_LIMIT,
): Promise<BoundedResult<ActivityLog>> {
  const result = await readCollectionBounded(
    collection(getDb(), COLLECTIONS.activityLogs),
    (document) => mapActivityLog(document.id, document.data()),
    maxRecords,
  );

  return {
    items: result.items.slice().sort(compareActivityLogsNewestFirst),
    truncated: result.truncated,
  };
}
