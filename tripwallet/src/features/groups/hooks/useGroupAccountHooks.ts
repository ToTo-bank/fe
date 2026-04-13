import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import {
  createGroupAccount,
  getClubAccount,
  depositToMultiCurrencyAccount,
  getClubAccountHistory,
  getMultiCurrencyAccount,
  transferFromMultiCurrencyAccount,
} from '@/features/groups/api/groupAccountsApi'
import type {
  AccountHistoryQueryParams,
  MultiCurrencyDepositRequest,
  MultiCurrencyTransferRequest,
} from '@/features/groups/types/groupAccount'

export const groupAccountKeys = {
  all: ['group-accounts'] as const,
  history: (clubId?: string, params?: AccountHistoryQueryParams) =>
    [...groupAccountKeys.all, 'history', clubId ?? 'none', params ?? {}] as const,
  historyInfinite: (clubId?: string, size?: number) =>
    [...groupAccountKeys.all, 'history-infinite', clubId ?? 'none', size ?? 10] as const,
  clubAccount: (clubId?: string) =>
    [...groupAccountKeys.all, 'club-account', clubId ?? 'none'] as const,
  multicurrency: (accountId?: string) =>
    [...groupAccountKeys.all, 'multicurrency', accountId ?? 'none'] as const,
}

export function useCreateGroupAccountMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ clubId, password }: { clubId: string; password: string }) =>
      createGroupAccount(clubId, password),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['accounts'] })
      queryClient.invalidateQueries({ queryKey: groupAccountKeys.all })
    },
  })
}

export function useClubAccountHistoryQuery(clubId?: string, params?: AccountHistoryQueryParams) {
  const queryParams: AccountHistoryQueryParams = params ?? { page: 0, size: 10 }

  return useQuery({
    queryKey: groupAccountKeys.history(clubId, queryParams),
    queryFn: () => getClubAccountHistory(clubId!, queryParams),
    enabled: Boolean(clubId),
  })
}

export function useClubAccountHistoryInfiniteQuery(clubId?: string, size: number = 10) {
  return useInfiniteQuery({
    queryKey: groupAccountKeys.historyInfinite(clubId, size),
    queryFn: ({ pageParam = 0 }) =>
      getClubAccountHistory(clubId!, {
        page: pageParam as number,
        size,
      }),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => (lastPage.hasNext ? lastPage.page + 1 : undefined),
    enabled: Boolean(clubId),
  })
}

export function useClubAccountQuery(clubId?: string) {
  return useQuery({
    queryKey: groupAccountKeys.clubAccount(clubId),
    queryFn: () => getClubAccount(clubId!),
    enabled: Boolean(clubId),
    staleTime: 0,
    refetchOnMount: 'always',
  })
}

export function useMultiCurrencyAccountQuery(accountId?: string) {
  return useQuery({
    queryKey: groupAccountKeys.multicurrency(accountId),
    queryFn: () => getMultiCurrencyAccount(accountId!),
    enabled: Boolean(accountId),
  })
}

export function useMultiCurrencyDepositMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      accountId,
      payload,
    }: {
      accountId: string
      payload: MultiCurrencyDepositRequest
    }) => depositToMultiCurrencyAccount(accountId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: groupAccountKeys.all })
      queryClient.invalidateQueries({ queryKey: ['accounts'] })
    },
  })
}

export function useMultiCurrencyTransferMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      accountId,
      payload,
    }: {
      accountId: string
      payload: MultiCurrencyTransferRequest
    }) => transferFromMultiCurrencyAccount(accountId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: groupAccountKeys.all })
      queryClient.invalidateQueries({ queryKey: ['accounts'] })
    },
  })
}
