import { describe, expect, it } from 'vitest';

import {
  makeDailyQuestProgress,
  makeDailyQuestSet,
  makeQuestDefinition,
} from '../../test/factories';
import {
  buildQuestProgressRows,
  summarizeQuestDefinitions,
  summarizeQuestProgress,
} from './dailyQuestAnalytics';

describe('daily quest analytics', () => {
  it('joins progress with definitions and fills missing definitions', () => {
    const questSet = makeDailyQuestSet({
      quests: [
        makeQuestDefinition({ number: 1, title: 'Classify {0} Items', targetAmount: 3 }),
        makeQuestDefinition({
          number: 2,
          title: 'Classify {0} Plastic Items',
          targetAmount: 4,
          wasteType: 'plastic',
        }),
      ],
    });
    const progress = makeDailyQuestProgress({
      username: 'alice',
      quests: [
        { number: 1, progress: 2, completed: false, rewarded: false },
        { number: 2, progress: 4, completed: true, rewarded: false },
        { number: 3, progress: 0, completed: false, rewarded: false },
      ],
    });

    const rows = buildQuestProgressRows(questSet, [progress]);

    expect(rows).toHaveLength(3);
    expect(rows[1]).toMatchObject({
      questNumber: 2,
      title: 'Classify {0} Plastic Items',
      target: 4,
      wasteType: 'plastic',
      completed: true,
    });
    expect(rows[2]).toMatchObject({
      questNumber: 3,
      title: 'Quest 3',
      target: 0,
    });
    expect(summarizeQuestProgress(rows)).toEqual({
      totalRows: 3,
      completedQuests: 1,
      rewardedQuests: 0,
      users: 1,
    });
  });

  it('summarizes completion by quest definition', () => {
    const questSet = makeDailyQuestSet({
      quests: [
        makeQuestDefinition({ number: 1, targetAmount: 3 }),
        makeQuestDefinition({ number: 2, targetAmount: 4 }),
      ],
    });
    const rows = buildQuestProgressRows(questSet, [
      makeDailyQuestProgress({
        quests: [
          { number: 1, progress: 2, completed: false, rewarded: false },
          { number: 2, progress: 4, completed: true, rewarded: true },
        ],
      }),
    ]);

    expect(summarizeQuestDefinitions(questSet, rows)).toMatchObject([
      {
        questNumber: 1,
        players: 1,
        completed: 0,
        rewarded: 0,
        totalProgress: 2,
      },
      {
        questNumber: 2,
        players: 1,
        completed: 1,
        rewarded: 1,
        totalProgress: 4,
      },
    ]);
  });

  it('returns no rows when the date document is missing', () => {
    expect(buildQuestProgressRows(null, [makeDailyQuestProgress()])).toEqual([]);
  });
});
