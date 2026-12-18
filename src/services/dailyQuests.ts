import { collection } from 'firebase/firestore';

import { getDb } from '../firebase/client';
import { readCollectionBounded } from '../firebase/collectionReader';
import {
  COLLECTIONS,
  DAILY_QUEST_USERS_SUBCOLLECTION,
  DEFAULT_DAILY_QUEST_DATE_LIMIT,
  DEFAULT_DAILY_QUEST_PROGRESS_LIMIT,
} from '../firebase/schema';
import { isDateOnlyString } from '../lib/dates';
import type {
  BoundedResult,
  DailyQuestSet,
  DailyQuestUserProgress,
} from '../types/models';
import {
  mapDailyQuestSet,
  mapDailyQuestUserProgress,
} from './mappers';

/**
 * daily_quest/{date} documents hold the shared quest definitions for each UTC
 * day. Progress lives in the per-date `users` subcollection.
 */
export async function fetchDailyQuestSets(
  maxRecords = DEFAULT_DAILY_QUEST_DATE_LIMIT,
): Promise<BoundedResult<DailyQuestSet>> {
  const result = await readCollectionBounded(
    collection(getDb(), COLLECTIONS.dailyQuest),
    (document) => mapDailyQuestSet(document.id, document.data()),
    maxRecords,
  );

  return {
    items: result.items.slice().sort((left, right) =>
      right.date.localeCompare(left.date),
    ),
    truncated: result.truncated,
  };
}

export async function fetchDailyQuestProgress(
  date: string,
  maxRecords = DEFAULT_DAILY_QUEST_PROGRESS_LIMIT,
): Promise<BoundedResult<DailyQuestUserProgress>> {
  if (!isDateOnlyString(date)) {
    return { items: [], truncated: false };
  }

  const result = await readCollectionBounded(
    collection(
      getDb(),
      COLLECTIONS.dailyQuest,
      date,
      DAILY_QUEST_USERS_SUBCOLLECTION,
    ),
    (document) => mapDailyQuestUserProgress(date, document.id, document.data()),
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
