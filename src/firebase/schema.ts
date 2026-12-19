import type { DungeonNumber } from '../types/models';

export const COLLECTIONS = {
  users: 'users',
  points: 'Points',
  cardCollections: 'card_collections',
  activityLogs: 'activity_logs',
  dailyQuest: 'daily_quest',
} as const;

export const DAILY_QUEST_USERS_SUBCOLLECTION = 'users';

export const DUNGEON_FIELDS = {
  1: 'dun1',
  2: 'dun2',
  3: 'dun3',
  4: 'dun4',
  5: 'dun5',
} as const satisfies Record<DungeonNumber, string>;

export const DUNGEON_LABELS = {
  1: 'Dungeon 1',
  2: 'Dungeon 2',
  3: 'Dungeon 3',
  4: 'Dungeon 4',
  5: 'Dungeon 5',
} as const satisfies Record<DungeonNumber, string>;

export const RARITY_LABELS: Record<number, string> = {
  0: 'Bronze',
  1: 'Silver',
  2: 'Gold',
};

export const SCORE_HISTORY_LIMITATION =
  'Each player has one best score per dungeon. ' +
  'Individual run history is not recorded.';

export const DEFAULT_COLLECTION_READ_LIMIT = 5000;
export const DEFAULT_DAILY_QUEST_DATE_LIMIT = 2000;
export const DEFAULT_DAILY_QUEST_PROGRESS_LIMIT = 2000;

export const POINT_FIELDS = [
  'total_trash',
  'recicled_trash',
  'non_bio_trash',
  'bio_trash',
  'dailies',
  'dun1',
  'dun2',
  'dun3',
  'dun4',
  'dun5',
] as const;

export const SCAN_COUNT_FIELDS = [
  'plastic_scan_count',
  'paper_scan_count',
  'food_waste_scan_count',
  'metal_scan_count',
  'e_waste_scan_count',
] as const;

export const SCORE_HISTORY_ACTIONS = {
  authentication: 'Authentication',
  game: 'Game',
  collection: 'Collection',
  dailyQuest: 'DailyQuest',
  leaderboard: 'Leaderboard',
  administration: 'Administration',
} as const;
