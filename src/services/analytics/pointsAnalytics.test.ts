import { describe, expect, it } from 'vitest';

import {
  makeAdminUser,
  makePlayerPoints,
} from '../../test/factories';
import {
  buildScoreboardRows,
  getBestDungeon,
  rankPointsByDungeon,
  summarizeScanStats,
  totalBestScore,
} from './pointsAnalytics';

const alice = makePlayerPoints({
  id: 'alice',
  username: 'alice',
  userId: 'user-alice',
  dungeonBestScores: { 1: 100, 2: 50, 3: 0, 4: 0, 5: 0 },
  scanCounts: { plastic: 2, paper: 1, foodWaste: 1, metal: 1, ewaste: 0 },
});

const bob = makePlayerPoints({
  id: 'bob',
  username: 'bob',
  userId: 'user-bob',
  totalTrash: 2,
  recycledTrash: 1,
  nonBioTrash: 1,
  bioTrash: 0,
  dailies: 1,
  dungeonBestScores: { 1: 0, 2: 200, 3: 10, 4: 0, 5: 0 },
  scanCounts: { plastic: 0, paper: 2, foodWaste: 0, metal: 0, ewaste: 1 },
});

describe('score analytics', () => {
  it('ranks a dungeon from positive scores only', () => {
    expect(rankPointsByDungeon([alice, bob], 2)).toEqual([
      { rank: 1, username: 'bob', score: 200 },
      { rank: 2, username: 'alice', score: 50 },
    ]);
  });

  it('builds a left-joined scoreboard with users and Points-only players', () => {
    const users = [
      makeAdminUser({ username: 'alice', userId: 'user-alice' }),
      makeAdminUser({ username: 'carol', userId: 'user-carol' }),
    ];
    const rows = buildScoreboardRows([alice, bob], users);

    expect(rows.map((row) => row.username)).toEqual(['bob', 'alice', 'carol']);
    expect(rows.find((row) => row.username === 'carol')).toMatchObject({
      hasAccount: true,
      hasPoints: false,
      totalBestScore: 0,
    });
    expect(rows.find((row) => row.username === 'bob')).toMatchObject({
      hasAccount: false,
      hasPoints: true,
      totalBestScore: 210,
    });
    expect(rows.find((row) => row.username === 'alice')?.totalBestScore).toBe(150);
  });

  it('finds the highest-scoring dungeon and handles zero scores', () => {
    expect(getBestDungeon(alice.dungeonBestScores)).toEqual({
      dungeon: 1,
      score: 100,
    });
    expect(getBestDungeon({ 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 })).toBeNull();
  });

  it('sums personal bests and scan stats', () => {
    expect(totalBestScore(alice.dungeonBestScores)).toBe(150);
    expect(summarizeScanStats([alice, bob])).toEqual({
      totalTrashScans: 7,
      recycledTrash: 3,
      nonBioTrash: 3,
      bioTrash: 1,
      dailyRewards: 3,
      plastic: 2,
      paper: 3,
      foodWaste: 1,
      metal: 1,
      ewaste: 1,
    });
  });
});
