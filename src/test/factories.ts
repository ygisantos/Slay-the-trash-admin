import type {
  ActivityLog,
  AdminUser,
  CardCollection,
  DailyQuestDefinition,
  DailyQuestSet,
  DailyQuestUserProgress,
  PlayerPoints,
} from '../types/models';

export function makeActivityLog(
  overrides: Partial<ActivityLog> = {},
): ActivityLog {
  return {
    id: 'log-1',
    username: 'alice',
    action: 'Authentication',
    description: 'User has logged in',
    occurredAt: new Date('2026-10-01T10:00:00.000Z'),
    ...overrides,
  };
}

export function makeAdminUser(
  overrides: Partial<AdminUser> = {},
): AdminUser {
  return {
    id: 'user-1',
    userId: 'user-1',
    username: 'alice',
    email: 'alice@example.com',
    disabled: false,
    disabledAt: null,
    registeredAt: new Date('2026-09-01T00:00:00.000Z'),
    createdAt: new Date('2026-09-01T00:00:00.000Z'),
    loggedInAt: new Date('2026-10-01T10:00:00.000Z'),
    emailUpdatedAt: null,
    passwordUpdatedAt: null,
    currencies: {
      totalWater: 10,
      usedWater: 3,
      availableWater: 7,
    },
    unlockedSkills: ['skill-1'],
    ...overrides,
  };
}

export function makePlayerPoints(
  overrides: Partial<PlayerPoints> = {},
): PlayerPoints {
  const base: PlayerPoints = {
    id: 'alice',
    userId: 'user-1',
    username: 'alice',
    totalTrash: 5,
    recycledTrash: 2,
    nonBioTrash: 2,
    bioTrash: 1,
    dailies: 2,
    dungeonBestScores: { 1: 100, 2: 0, 3: 0, 4: 0, 5: 0 },
    scanCounts: {
      plastic: 2,
      paper: 1,
      foodWaste: 1,
      metal: 1,
      ewaste: 0,
    },
  };

  return {
    ...base,
    ...overrides,
    dungeonBestScores: {
      ...base.dungeonBestScores,
      ...overrides.dungeonBestScores,
    },
    scanCounts: {
      ...base.scanCounts,
      ...overrides.scanCounts,
    },
  };
}

export function makeCardCollection(
  overrides: Partial<CardCollection> = {},
): CardCollection {
  return {
    id: 'alice',
    username: 'alice',
    cards: [],
    disabledCards: [],
    storedScanCounts: { plastic: 0, paper: 0, foodWaste: 0 },
    ...overrides,
  };
}

export function makeDailyQuestSet(
  overrides: Partial<DailyQuestSet> = {},
): DailyQuestSet {
  return {
    id: '2026-10-01',
    date: '2026-10-01',
    schemaVersion: 3,
    quests: [makeQuestDefinition({ number: 1, title: 'Classify {0} Items' })],
    ...overrides,
  };
}

export function makeQuestDefinition(
  overrides: Partial<DailyQuestDefinition> = {},
): DailyQuestDefinition {
  return {
    number: 1,
    title: 'Classify {0} Items',
    minAmount: 1,
    maxAmount: 4,
    targetAmount: 3,
    wasteType: null,
    ...overrides,
  };
}

export function makeDailyQuestProgress(
  overrides: Partial<DailyQuestUserProgress> = {},
): DailyQuestUserProgress {
  return {
    date: '2026-10-01',
    username: 'alice',
    quests: [
      { number: 1, progress: 2, completed: false, rewarded: false },
    ],
    seenTypes: [],
    ...overrides,
  };
}
