import { describe, expect, it } from 'vitest';

import {
  makeActivityLog,
  makeAdminUser,
  makeCardCollection,
  makeDailyQuestSet,
  makePlayerPoints,
} from '../test/factories';
import { buildDashboardSnapshot } from './dashboard';

describe('buildDashboardSnapshot', () => {
  it('combines users, activity, scores, cards, and quest days', () => {
    const snapshot = buildDashboardSnapshot({
      users: [
        makeAdminUser({ username: 'alice' }),
        makeAdminUser({ username: 'bob', disabled: true }),
      ],
      points: [
        makePlayerPoints({
          username: 'alice',
          dungeonBestScores: { 1: 100, 2: 200, 3: 0, 4: 0, 5: 0 },
        }),
      ],
      activityLogs: [
        makeActivityLog({ id: 'a', username: 'alice', action: 'Authentication' }),
        makeActivityLog({ id: 'b', username: 'alice', action: 'DailyQuest' }),
        makeActivityLog({ id: 'c', username: 'guest', action: 'Authentication' }),
      ],
      cardCollections: [
        makeCardCollection({
          cards: [{ trashType: 'plastic', cardName: 'Bottle Blaster', rarity: 1 }],
        }),
      ],
      dailyQuestSets: [makeDailyQuestSet()],
    });

    expect(snapshot.stats).toMatchObject({
      players: 2,
      disabledPlayers: 1,
      trackedPlayers: 1,
      guestEvents: 1,
      activityEvents: 3,
      cardCopies: 1,
      uniqueCardEntries: 1,
      dailyQuestDays: 1,
      playersWithScores: 1,
      recordedBestScoreEntries: 2,
    });
    expect(snapshot.recentActivity).toHaveLength(3);
    expect(snapshot.topActiveUsers.map((user) => user.username)).toEqual(['alice']);
    expect(snapshot.topScores[0]).toMatchObject({
      username: 'alice',
      totalBestScore: 300,
    });
  });
});
