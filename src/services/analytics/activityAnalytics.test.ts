import { describe, expect, it } from 'vitest';

import { makeActivityLog } from '../../test/factories';
import {
  buildActivityTrend,
  fillHourlyActivity,
  filterActivityLogs,
  filterActivityLogsByUtcDay,
  paginateItems,
  summarizeActivity,
} from './activityAnalytics';

const logs = [
  makeActivityLog({
    id: 'a',
    username: 'alice',
    action: 'Authentication',
    description: 'User has logged in',
    occurredAt: new Date('2026-10-01T10:15:00.000Z'),
  }),
  makeActivityLog({
    id: 'b',
    username: 'guest',
    action: 'Authentication',
    description: 'App opened with no saved session',
    occurredAt: new Date('2026-10-01T11:00:00.000Z'),
  }),
  makeActivityLog({
    id: 'c',
    username: 'alice',
    action: 'DailyQuest',
    description: 'User claimed a daily quest reward',
    occurredAt: new Date('2026-10-02T00:30:00.000Z'),
  }),
  makeActivityLog({
    id: 'd',
    username: 'bob',
    action: 'Game',
    description: 'User played Dungeon 1',
    occurredAt: null,
  }),
];

describe('filterActivityLogs', () => {
  it('filters exact action and username case-insensitively', () => {
    const filtered = filterActivityLogs(logs, {
      action: 'authentication',
      username: 'ALICE',
    });

    expect(filtered.map((log) => log.id)).toEqual(['a']);
  });

  it('searches user, action, and description fields', () => {
    const filtered = filterActivityLogs(logs, { search: 'dungeon' });

    expect(filtered.map((log) => log.id)).toEqual(['d']);
  });

  it('applies inclusive date boundaries and drops undated logs', () => {
    const filtered = filterActivityLogs(logs, {
      from: new Date('2026-10-01T10:15:00.000Z'),
      to: new Date('2026-10-01T11:00:00.000Z'),
    });

    expect(filtered.map((log) => log.id)).toEqual(['a', 'b']);
  });
});

describe('summarizeActivity', () => {
  it('summarizes actions, users, UTC days, and hours', () => {
    const summary = summarizeActivity(logs);

    expect(summary.totalEvents).toBe(4);
    expect(summary.uniqueUsers).toBe(2);
    expect(summary.guestEvents).toBe(1);
    expect(summary.byAction).toEqual([
      { label: 'Authentication', count: 2 },
      { label: 'DailyQuest', count: 1 },
      { label: 'Game', count: 1 },
    ]);
    expect(summary.byDay).toEqual([
      { date: '2026-10-01', count: 2 },
      { date: '2026-10-02', count: 1 },
    ]);
    expect(summary.byUser.map((entry) => entry.username)).toEqual([
      'alice',
      'bob',
      'guest',
    ]);
    expect(summary.byHour).toEqual([
      { hour: 0, count: 1 },
      { hour: 10, count: 1 },
      { hour: 11, count: 1 },
    ]);
  });
});

describe('filterActivityLogsByUtcDay', () => {
  it('keeps only events on the requested UTC day', () => {
    expect(filterActivityLogsByUtcDay(logs, '2026-10-01').map((log) => log.id)).toEqual([
      'a',
      'b',
    ]);
  });
});

describe('activity chart helpers', () => {
  it('fills missing days and ends on the latest observed date', () => {
    const trend = buildActivityTrend(
      [
        { date: '2026-10-01', count: 2 },
        { date: '2026-10-03', count: 1 },
      ],
      4,
    );

    expect(trend).toEqual([
      { date: '2026-09-30', label: 'Sep 30', count: 0 },
      { date: '2026-10-01', label: 'Oct 1', count: 2 },
      { date: '2026-10-02', label: 'Oct 2', count: 0 },
      { date: '2026-10-03', label: 'Oct 3', count: 1 },
    ]);
  });

  it('returns no trend points for an empty series', () => {
    expect(buildActivityTrend([], 14)).toEqual([]);
  });

  it('fills all 24 hourly buckets', () => {
    const buckets = fillHourlyActivity(
      [
        { hour: 0, count: 1 },
        { hour: 23, count: 4 },
      ],
    );

    expect(buckets).toHaveLength(24);
    expect(buckets[0]).toEqual({ hour: 0, count: 1 });
    expect(buckets[12]).toEqual({ hour: 12, count: 0 });
    expect(buckets[23]).toEqual({ hour: 23, count: 4 });
  });
});

describe('paginateItems', () => {
  it('calculates a page slice and clamps an out-of-range page', () => {
    const result = paginateItems([1, 2, 3, 4, 5], 1, 2);

    expect(result).toEqual({
      items: [3, 4],
      page: 1,
      pageCount: 3,
      total: 5,
      startIndex: 2,
      endIndex: 4,
    });

    expect(paginateItems([1, 2, 3, 4, 5], 99, 2).page).toBe(2);
  });

  it('returns one empty page for an empty list', () => {
    expect(paginateItems([], 0, 25)).toEqual({
      items: [],
      page: 0,
      pageCount: 1,
      total: 0,
      startIndex: 0,
      endIndex: 0,
    });
  });
});
