import { useMemo } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { fetchActivityLogs } from '../services/activityLogs';
import { fetchCardCollections } from '../services/cardCollections';
import {
  fetchDailyQuestProgress,
  fetchDailyQuestSets,
} from '../services/dailyQuests';
import { buildDashboardSnapshot } from '../services/dashboard';
import { fetchPlayerPoints } from '../services/points';
import { fetchUsers, resetUserPassword } from '../services/users';

export const queryKeys = {
  activityLogs: ['activity_logs'] as const,
  users: ['users'] as const,
  points: ['Points'] as const,
  cardCollections: ['card_collections'] as const,
  dailyQuestSets: ['daily_quest', 'sets'] as const,
  dailyQuestProgress: (date: string) =>
    ['daily_quest', 'progress', date] as const,
};

export function useActivityLogs() {
  return useQuery({
    queryKey: queryKeys.activityLogs,
    queryFn: () => fetchActivityLogs(),
  });
}

export function useUsers() {
  return useQuery({
    queryKey: queryKeys.users,
    queryFn: ({ signal }) => fetchUsers(signal),
  });
}

export function useResetUserPassword() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: {
      userDocumentId: string;
      username: string;
      newPassword: string;
    }) =>
      resetUserPassword(
        input.userDocumentId,
        input.username,
        input.newPassword,
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.users });
      void queryClient.invalidateQueries({ queryKey: queryKeys.activityLogs });
    },
  });
}

export function usePlayerPoints() {
  return useQuery({
    queryKey: queryKeys.points,
    queryFn: () => fetchPlayerPoints(),
  });
}

export function useCardCollections() {
  return useQuery({
    queryKey: queryKeys.cardCollections,
    queryFn: () => fetchCardCollections(),
  });
}

export function useDailyQuestSets() {
  return useQuery({
    queryKey: queryKeys.dailyQuestSets,
    queryFn: () => fetchDailyQuestSets(),
  });
}

export function useDailyQuestProgress(date: string) {
  return useQuery({
    queryKey: queryKeys.dailyQuestProgress(date),
    queryFn: () => fetchDailyQuestProgress(date),
    enabled: Boolean(date),
  });
}

export function useDashboardData() {
  const users = useUsers();
  const points = usePlayerPoints();
  const activityLogs = useActivityLogs();
  const cardCollections = useCardCollections();
  const dailyQuestSets = useDailyQuestSets();

  const data = useMemo(() => {
    if (
      !users.data ||
      !points.data ||
      !activityLogs.data ||
      !cardCollections.data ||
      !dailyQuestSets.data
    ) {
      return undefined;
    }

    return buildDashboardSnapshot({
      users: users.data,
      points: points.data.items,
      activityLogs: activityLogs.data.items,
      cardCollections: cardCollections.data.items,
      dailyQuestSets: dailyQuestSets.data.items,
    });
  }, [
    activityLogs.data,
    cardCollections.data,
    dailyQuestSets.data,
    points.data,
    users.data,
  ]);

  const error =
    users.error ?? points.error ?? activityLogs.error ?? cardCollections.error ?? dailyQuestSets.error;

  return {
    data,
    isLoading:
      users.isPending ||
      points.isPending ||
      activityLogs.isPending ||
      cardCollections.isPending ||
      dailyQuestSets.isPending,
    isFetching:
      users.isFetching ||
      points.isFetching ||
      activityLogs.isFetching ||
      cardCollections.isFetching ||
      dailyQuestSets.isFetching,
    error,
    truncated:
      Boolean(points.data?.truncated) ||
      Boolean(activityLogs.data?.truncated) ||
      Boolean(cardCollections.data?.truncated) ||
      Boolean(dailyQuestSets.data?.truncated),
    refetch: async () => {
      await Promise.all([
        users.refetch(),
        points.refetch(),
        activityLogs.refetch(),
        cardCollections.refetch(),
        dailyQuestSets.refetch(),
      ]);
    },
  };
}
