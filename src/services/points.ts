import { collection } from 'firebase/firestore';

import { getDb } from '../firebase/client';
import { readCollectionBounded } from '../firebase/collectionReader';
import {
  COLLECTIONS,
  DEFAULT_COLLECTION_READ_LIMIT,
} from '../firebase/schema';
import type { BoundedResult, PlayerPoints } from '../types/models';
import { mapPlayerPoints } from './mappers';

export async function fetchPlayerPoints(
  maxRecords = DEFAULT_COLLECTION_READ_LIMIT,
): Promise<BoundedResult<PlayerPoints>> {
  const result = await readCollectionBounded(
    collection(getDb(), COLLECTIONS.points),
    (document) => mapPlayerPoints(document.id, document.data()),
    maxRecords,
  );

  return {
    items: result.items.slice().sort((left, right) =>
      left.username.localeCompare(right.username, undefined, {
        sensitivity: 'base',
        numeric: true,
      }),
    ),
    truncated: result.truncated,
  };
}
