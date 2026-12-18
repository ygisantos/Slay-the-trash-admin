import { describe, expect, it } from 'vitest';

import {
  mapActivityLog,
  mapAdminUser,
  mapCardCollection,
  mapDailyQuestSet,
  mapDailyQuestUserProgress,
  mapPlayerPoints,
} from './mappers';

describe('Firestore document mappers', () => {
  it('maps activity log timestamps and fields', () => {
    const date = new Date('2026-10-01T10:00:00.000Z');
    const log = mapActivityLog('log-1', {
      username: 'alice',
      action: 'Authentication',
      description: 'User has logged in',
      date_time: date,
    });

    expect(log).toEqual({
      id: 'log-1',
      username: 'alice',
      action: 'Authentication',
      description: 'User has logged in',
      occurredAt: date,
    });
  });

  it('maps safe account fields and never adds a password property', () => {
    const user = mapAdminUser('user-doc-id', {
      userId: 'user-1',
      username: 'alice',
      email: ' alice@example.com ',
      password: 'plaintext-password',
      disabled: true,
      disabled_at: new Date('2026-10-02T00:00:00.000Z'),
      registered_at: new Date('2026-09-01T00:00:00.000Z'),
      logged_in_at: new Date('2026-10-01T10:00:00.000Z'),
      currencies: { total_water: 2, used_water: 5 },
      unlocked_skills: ['skill-a', '', 'skill-b'],
    });

    expect(user).toMatchObject({
      id: 'user-doc-id',
      userId: 'user-1',
      username: 'alice',
      email: 'alice@example.com',
      disabled: true,
      currencies: {
        totalWater: 2,
        usedWater: 5,
        availableWater: 0,
      },
      unlockedSkills: ['skill-a', 'skill-b'],
    });
    expect(user).not.toHaveProperty('password');
  });

  it('joins the five dungeon best-score fields and scan counters', () => {
    const points = mapPlayerPoints('alice', {
      userId: 'user-1',
      username: 'alice',
      total_trash: 10,
      recicled_trash: 4,
      non_bio_trash: 3,
      bio_trash: 3,
      dailies: 2,
      dun1: 11,
      dun2: 22,
      dun3: 33,
      dun4: 44,
      dun5: 55,
      plastic_scan_count: 1,
      paper_scan_count: 2,
      food_waste_scan_count: 3,
      metal_scan_count: 4,
      e_waste_scan_count: 5,
    });

    expect(points.dungeonBestScores).toEqual({
      1: 11,
      2: 22,
      3: 33,
      4: 44,
      5: 55,
    });
    expect(points.scanCounts).toEqual({
      plastic: 1,
      paper: 2,
      foodWaste: 3,
      metal: 4,
      ewaste: 5,
    });
    expect(points.recycledTrash).toBe(4);
  });

  it('maps card entries and legacy disabled-card lists', () => {
    const collection = mapCardCollection('alice', {
      username: 'alice',
      cards: [
        { trashType: 'plastic', cardName: 'Bottle Blaster', rarity: 1 },
        { cardName: '', trashType: '' },
      ],
      disabled_cards: ['Crumpled', ''],
      plastic_scan_count: 2,
    });

    expect(collection.cards).toEqual([
      { trashType: 'plastic', cardName: 'Bottle Blaster', rarity: 1 },
    ]);
    expect(collection.disabledCards).toEqual(['Crumpled']);
    expect(collection.storedScanCounts.plastic).toBe(2);
  });

  it('handles old daily quest documents without wasteType or schemaVersion', () => {
    const questSet = mapDailyQuestSet('2026-10-01', {
      date: '2026-10-01',
      quest1: {
        title: 'Classify {0} Items',
        minAmount: 1,
        maxAmount: 4,
        amount: 3,
      },
    });

    expect(questSet.schemaVersion).toBeNull();
    expect(questSet.quests).toEqual([
      {
        number: 1,
        title: 'Classify {0} Items',
        minAmount: 1,
        maxAmount: 4,
        targetAmount: 3,
        wasteType: null,
      },
    ]);
  });

  it('defaults missing daily quest reward flags to false', () => {
    const progress = mapDailyQuestUserProgress('2026-10-01', 'alice', {
      username: 'alice',
      quest1_progress: 2,
      quest1_completed: true,
    });

    expect(progress.quests[0]).toEqual({
      number: 1,
      progress: 2,
      completed: true,
      rewarded: false,
    });
    expect(progress.quests).toHaveLength(5);
  });
});
