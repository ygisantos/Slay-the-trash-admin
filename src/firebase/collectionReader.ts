import {
  documentId,
  getDocs,
  limit,
  orderBy,
  query,
  startAfter,
  type CollectionReference,
  type DocumentData,
  type QueryConstraint,
  type QueryDocumentSnapshot,
} from 'firebase/firestore';

import type { BoundedResult } from '../types/models';

/**
 * Read at most maxRecords documents from a collection, ordered by document ID.
 * One extra document is fetched so callers can tell whether the result was
 * truncated. Document-ID ordering is built in and needs no composite index.
 */
export async function readCollectionBounded<T>(
  collectionRef: CollectionReference<DocumentData>,
  mapDocument: (document: QueryDocumentSnapshot<DocumentData>) => T,
  maxRecords: number,
  pageSize = 300,
): Promise<BoundedResult<T>> {
  const safeMax = Math.max(0, Math.floor(maxRecords));

  if (safeMax === 0) {
    return { items: [], truncated: false };
  }

  const fetchBudget = safeMax + 1;
  const safePageSize = Math.max(1, Math.min(300, Math.floor(pageSize)));
  const items: T[] = [];
  let cursor: QueryDocumentSnapshot<DocumentData> | null = null;

  while (items.length < fetchBudget) {
    const remaining = fetchBudget - items.length;
    const requested = Math.min(safePageSize, remaining);
    const constraints: QueryConstraint[] = [orderBy(documentId())];

    if (cursor) {
      constraints.push(startAfter(cursor));
    }

    constraints.push(limit(requested));

    const snapshot = await getDocs(query(collectionRef, ...constraints));

    if (snapshot.docs.length === 0) {
      break;
    }

    for (const document of snapshot.docs) {
      items.push(mapDocument(document));
    }

    cursor = snapshot.docs[snapshot.docs.length - 1] ?? null;

    if (snapshot.docs.length < requested || !cursor) {
      break;
    }
  }

  return {
    items: items.slice(0, safeMax),
    truncated: items.length > safeMax,
  };
}
