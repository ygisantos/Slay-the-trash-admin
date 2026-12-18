import { toUtcDateKey } from '../../lib/dates';
import type { ActivityLog } from '../../types/models';

export interface ActivityLogFilter {
  action?: string;
  username?: string;
  search?: string;
  from?: Date | null;
  to?: Date | null;
}

export interface ActivityCount {
  label: string;
  count: number;
}

export interface ActivityDayCount {
  date: string;
  count: number;
}

export interface ActivityUserCount {
  username: string;
  count: number;
  lastOccurredAt: Date | null;
}

export interface ActivityHourCount {
  hour: number;
  count: number;
}

export interface ActivityTrendPoint {
  date: string;
  label: string;
  count: number;
}

export interface ActivitySummary {
  totalEvents: number;
  uniqueUsers: number;
  guestEvents: number;
  byAction: ActivityCount[];
  byDay: ActivityDayCount[];
  byUser: ActivityUserCount[];
  byHour: ActivityHourCount[];
}

export interface PaginatedResult<T> {
  items: T[];
  page: number;
  pageCount: number;
  total: number;
  startIndex: number;
  endIndex: number;
}

const trendDateFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
});

/**
 * Build a continuous daily series ending on the latest observed log date.
 * The admin data is often historical, so "latest" means latest activity, not
 * today's calendar date.
 */
export function buildActivityTrend(
  byDay: ActivityDayCount[],
  dayCount = 14,
): ActivityTrendPoint[] {
  if (byDay.length === 0 || dayCount <= 0) {
    return [];
  }

  const counts = new Map(byDay.map((entry) => [entry.date, entry.count]));
  const latestKey = byDay
    .map((entry) => entry.date)
    .sort((left, right) => left.localeCompare(right))
    .at(-1);
  const latestDate = latestKey
    ? new Date(`${latestKey}T00:00:00.000Z`)
    : null;

  if (!latestDate || Number.isNaN(latestDate.getTime())) {
    return [];
  }

  const safeDays = Math.min(90, Math.max(1, Math.floor(dayCount)));

  return Array.from({ length: safeDays }, (_, index) => {
    const date = new Date(
      latestDate.getTime() - (safeDays - 1 - index) * 24 * 60 * 60 * 1000,
    );
    const key = toUtcDateKey(date);

    return {
      date: key,
      label: trendDateFormatter.format(date),
      count: counts.get(key) ?? 0,
    };
  });
}

export function fillHourlyActivity(
  byHour: ActivityHourCount[],
): ActivityHourCount[] {
  const counts = new Map(byHour.map((entry) => [entry.hour, entry.count]));

  return Array.from({ length: 24 }, (_, hour) => ({
    hour,
    count: counts.get(hour) ?? 0,
  }));
}

function normalizedUsername(username: string): string {
  return username.trim().toLowerCase() || '(unknown)';
}

export function filterActivityLogs(
  logs: ActivityLog[],
  filter: ActivityLogFilter,
): ActivityLog[] {
  const action = filter.action?.trim().toLowerCase();
  const username = filter.username?.trim().toLowerCase();
  const search = filter.search?.trim().toLowerCase();
  const fromTime = filter.from?.getTime();
  const toTime = filter.to?.getTime();

  return logs.filter((log) => {
    if (action && log.action.trim().toLowerCase() !== action) {
      return false;
    }

    if (username && normalizedUsername(log.username) !== username) {
      return false;
    }

    if (search) {
      const haystack =
        `${log.username} ${log.action} ${log.description}`.toLowerCase();

      if (!haystack.includes(search)) {
        return false;
      }
    }

    if (fromTime !== undefined || toTime !== undefined) {
      if (!log.occurredAt) {
        return false;
      }

      const time = log.occurredAt.getTime();

      if (fromTime !== undefined && time < fromTime) {
        return false;
      }

      if (toTime !== undefined && time > toTime) {
        return false;
      }
    }

    return true;
  });
}

export function filterActivityLogsByUtcDay(
  logs: ActivityLog[],
  dateKey: string,
): ActivityLog[] {
  return logs.filter(
    (log) => log.occurredAt !== null && toUtcDateKey(log.occurredAt) === dateKey,
  );
}

export function summarizeActivity(logs: ActivityLog[]): ActivitySummary {
  const byAction = new Map<string, number>();
  const byDay = new Map<string, number>();
  const byUser = new Map<string, ActivityUserCount>();
  const byHour = new Map<number, number>();
  const trackedUsers = new Set<string>();
  let guestEvents = 0;

  for (const log of logs) {
    const action = log.action.trim() || '(unknown)';
    byAction.set(action, (byAction.get(action) ?? 0) + 1);

    const username = normalizedUsername(log.username);

    if (username === 'guest') {
      guestEvents += 1;
    } else if (username !== '(unknown)') {
      trackedUsers.add(username);
    }

    const existingUser = byUser.get(username);

    if (existingUser) {
      existingUser.count += 1;

      if (
        log.occurredAt &&
        (!existingUser.lastOccurredAt ||
          log.occurredAt.getTime() > existingUser.lastOccurredAt.getTime())
      ) {
        existingUser.lastOccurredAt = log.occurredAt;
      }
    } else {
      byUser.set(username, {
        username,
        count: 1,
        lastOccurredAt: log.occurredAt,
      });
    }

    if (log.occurredAt) {
      const date = toUtcDateKey(log.occurredAt);
      byDay.set(date, (byDay.get(date) ?? 0) + 1);

      const hour = log.occurredAt.getUTCHours();
      byHour.set(hour, (byHour.get(hour) ?? 0) + 1);
    }
  }

  return {
    totalEvents: logs.length,
    uniqueUsers: trackedUsers.size,
    guestEvents,
    byAction: [...byAction.entries()]
      .map(([label, count]) => ({ label, count }))
      .sort((left, right) => right.count - left.count || left.label.localeCompare(right.label)),
    byDay: [...byDay.entries()]
      .map(([date, count]) => ({ date, count }))
      .sort((left, right) => left.date.localeCompare(right.date)),
    byUser: [...byUser.values()].sort(
      (left, right) =>
        right.count - left.count || left.username.localeCompare(right.username),
    ),
    byHour: [...byHour.entries()]
      .map(([hour, count]) => ({ hour, count }))
      .sort((left, right) => left.hour - right.hour),
  };
}

export function paginateItems<T>(
  items: T[],
  pageIndex: number,
  pageSize: number,
): PaginatedResult<T> {
  const safePageSize = Math.max(1, Math.floor(pageSize));
  const pageCount = Math.max(1, Math.ceil(items.length / safePageSize));
  const safePageIndex = Math.min(Math.max(0, Math.floor(pageIndex)), pageCount - 1);
  const startIndex = safePageIndex * safePageSize;
  const endIndex = Math.min(startIndex + safePageSize, items.length);

  return {
    items: items.slice(startIndex, endIndex),
    page: safePageIndex,
    pageCount,
    total: items.length,
    startIndex,
    endIndex,
  };
}
