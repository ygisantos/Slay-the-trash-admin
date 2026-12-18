import type {
  ActivityLog,
  AdminUser,
  CardCollection,
  DailyQuestSet,
  PlayerPoints,
} from '../types/models';
import {
  summarizeActivity,
  type ActivityCount,
  type ActivitySummary,
  type ActivityUserCount,
} from './analytics/activityAnalytics';
import { summarizeCardCollections } from './analytics/cardAnalytics';
import {
  buildScoreboardRows,
  summarizeScanStats,
  type ScoreboardRow,
} from './analytics/pointsAnalytics';

export interface DashboardInput {
  users: AdminUser[];
  points: PlayerPoints[];
  activityLogs: ActivityLog[];
  cardCollections: CardCollection[];
  dailyQuestSets: DailyQuestSet[];
}

export interface DashboardStats {
  players: number;
  disabledPlayers: number;
  trackedPlayers: number;
  guestEvents: number;
  activityEvents: number;
  totalTrashScans: number;
  cardCopies: number;
  uniqueCardEntries: number;
  dailyRewards: number;
  dailyQuestDays: number;
  playersWithScores: number;
  recordedBestScoreEntries: number;
}

export interface DashboardSnapshot {
  stats: DashboardStats;
  activitySummary: ActivitySummary;
  recentActivity: ActivityLog[];
  topActiveUsers: ActivityUserCount[];
  topActions: ActivityCount[];
  topScores: ScoreboardRow[];
}

export function buildDashboardSnapshot(
  input: DashboardInput,
): DashboardSnapshot {
  const activitySummary = summarizeActivity(input.activityLogs);
  const scanSummary = summarizeScanStats(input.points);
  const cardSummary = summarizeCardCollections(input.cardCollections);
  const scoreboard = buildScoreboardRows(input.points, input.users);
  const recordedBestScoreEntries = input.points.reduce(
    (total, player) =>
      total +
      Object.values(player.dungeonBestScores).filter((score) => score > 0).length,
    0,
  );

  return {
    stats: {
      players: input.users.length,
      disabledPlayers: input.users.filter((user) => user.disabled).length,
      trackedPlayers: activitySummary.uniqueUsers,
      guestEvents: activitySummary.guestEvents,
      activityEvents: activitySummary.totalEvents,
      totalTrashScans: scanSummary.totalTrashScans,
      cardCopies: cardSummary.totalCopies,
      uniqueCardEntries: cardSummary.uniqueCardEntries,
      dailyRewards: scanSummary.dailyRewards,
      dailyQuestDays: input.dailyQuestSets.length,
      playersWithScores: input.points.filter((player) =>
        Object.values(player.dungeonBestScores).some((score) => score > 0),
      ).length,
      recordedBestScoreEntries,
    },
    activitySummary,
    recentActivity: input.activityLogs.slice(0, 8),
    topActiveUsers: activitySummary.byUser
      .filter((user) => user.username !== 'guest')
      .slice(0, 5),
    topActions: activitySummary.byAction.slice(0, 5),
    topScores: scoreboard.filter((row) => row.totalBestScore > 0).slice(0, 5),
  };
}
