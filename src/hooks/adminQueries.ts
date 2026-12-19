import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  changeAdminPassword,
  createAdminAccount,
  deleteAdminAccount,
  fetchAdminAccounts,
  fetchAdminMe,
  setAdminDisabled,
} from '../services/adminApi';

const ACTIVITY_LOGS_QUERY_KEY = ['activity_logs'] as const;

export const adminQueryKeys = {
  me: ['admin', 'me'] as const,
  users: ['admin', 'users'] as const,
};

export function useAdminMe() {
  return useQuery({
    queryKey: adminQueryKeys.me,
    queryFn: fetchAdminMe,
    retry: false,
    staleTime: 5 * 60_000,
  });
}

export function useAdminUsers() {
  return useQuery({
    queryKey: adminQueryKeys.users,
    queryFn: fetchAdminAccounts,
    retry: false,
  });
}

export function useCreateAdminAccount() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createAdminAccount,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminQueryKeys.users });
      void queryClient.invalidateQueries({ queryKey: ACTIVITY_LOGS_QUERY_KEY });
    },
  });
}

export function useSetAdminDisabled() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: { username: string; disabled: boolean }) =>
      setAdminDisabled(input.username, input.disabled),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminQueryKeys.users });
      void queryClient.invalidateQueries({ queryKey: adminQueryKeys.me });
      void queryClient.invalidateQueries({ queryKey: ACTIVITY_LOGS_QUERY_KEY });
    },
  });
}

export function useDeleteAdminAccount() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteAdminAccount,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminQueryKeys.users });
      void queryClient.invalidateQueries({ queryKey: ACTIVITY_LOGS_QUERY_KEY });
    },
  });
}

export function useChangeAdminPassword() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: changeAdminPassword,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ACTIVITY_LOGS_QUERY_KEY });
    },
  });
}
