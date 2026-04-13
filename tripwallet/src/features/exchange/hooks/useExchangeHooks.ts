import { useMutation, useQueries, useQuery, useQueryClient } from '@tanstack/react-query'

import {
  createExchangeReservation,
  exchangeCurrency,
  type ExchangeReservationRequest,
  type ExchangeResponse,
  type ExchangeRequest,
  getExchangeReservationDetail,
  getExchangeReservations,
  getExchangeRateCurrent,
  getExchangeRateHistory,
  getExchangeRates,
} from '@/features/exchange/api/exchangeApi'
import { groupAccountKeys } from '@/features/groups/hooks/useGroupAccountHooks'
import type { MultiCurrencyAccountData } from '@/features/groups/types/groupAccount'

const EXCHANGE_STALE_TIME_MS = 1000 * 60 * 5

export const exchangeKeys = {
  all: ['exchange'] as const,
  rates: () => [...exchangeKeys.all, 'rates'] as const,
  rateCurrent: (currency: string) => [...exchangeKeys.all, 'rate-current', currency] as const,
  rateHistory: (currency: string, hours: number) =>
    [...exchangeKeys.all, 'rate-history', currency, hours] as const,
  reservations: (clubId: string) => [...exchangeKeys.all, 'reservations', clubId] as const,
  reservationDetail: (clubId: string, reservationId: string) =>
    [...exchangeKeys.all, 'reservation-detail', clubId, reservationId] as const,
}

export function useExchangeRatesQuery() {
  return useQuery({
    queryKey: exchangeKeys.rates(),
    queryFn: getExchangeRates,
    staleTime: EXCHANGE_STALE_TIME_MS,
    refetchOnMount: false,
  })
}

export function useExchangeRateCurrentQuery(currency?: string, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: exchangeKeys.rateCurrent(currency ?? 'USD'),
    queryFn: () => getExchangeRateCurrent(currency ?? 'USD'),
    enabled: options?.enabled ?? Boolean(currency),
    staleTime: EXCHANGE_STALE_TIME_MS,
    refetchOnMount: false,
  })
}

export function useExchangeRateHistoryQuery(currency?: string, hours = 24) {
  return useQuery({
    queryKey: exchangeKeys.rateHistory(currency ?? 'USD', hours),
    queryFn: () => getExchangeRateHistory(currency ?? 'USD', hours),
    enabled: Boolean(currency),
    staleTime: EXCHANGE_STALE_TIME_MS,
    refetchOnMount: false,
  })
}

export function useExchangeRateHistoryMapQuery(currencies: string[], hours = 24) {
  const results = useQueries({
    queries: currencies.map((currency) => ({
      queryKey: exchangeKeys.rateHistory(currency, hours),
      queryFn: () => getExchangeRateHistory(currency, hours),
      enabled: Boolean(currency),
      staleTime: EXCHANGE_STALE_TIME_MS,
      refetchOnMount: false as const,
    })),
  })

  const historyByCurrency = currencies.reduce<Record<string, Awaited<ReturnType<typeof getExchangeRateHistory>>>>(
    (acc, currency, index) => {
      acc[currency] = results[index]?.data ?? []
      return acc
    },
    {},
  )

  return {
    historyByCurrency,
    isLoading: results.some((result) => result.isLoading),
  }
}

export function useExchangeMutation() {
  const queryClient = useQueryClient()

  const applyBalancePatch = (
    previous: MultiCurrencyAccountData,
    response: ExchangeResponse,
  ): MultiCurrencyAccountData => {
    const nextBalance = [...(previous.balance ?? [])]
    const upsert = (currency: string, amount: number) => {
      const target = currency.toUpperCase()
      const amountString = String(amount)
      const index = nextBalance.findIndex((item) => item.currency.toUpperCase() === target)
      if (index >= 0) {
        nextBalance[index] = { ...nextBalance[index], amount: amountString }
        return
      }
      nextBalance.push({ currency: target, amount: amountString })
    }

    upsert(response.data.fromCurrency, response.data.fromBalance)
    upsert(response.data.toCurrency, response.data.toBalance)

    return {
      ...previous,
      accountNo: response.data.accountNo || previous.accountNo,
      balance: nextBalance,
    }
  }

  return useMutation({
    mutationFn: ({ accountId, payload }: { accountId: string; payload: ExchangeRequest }) =>
      exchangeCurrency(accountId, payload),
    onSuccess: (response, variables) => {
      queryClient.setQueryData<MultiCurrencyAccountData | undefined>(
        groupAccountKeys.multicurrency(variables.accountId),
        (previous) => {
          if (!previous) return previous
          return applyBalancePatch(previous, response)
        },
      )
      queryClient.invalidateQueries({ queryKey: ['accounts'] })
      queryClient.invalidateQueries({ queryKey: exchangeKeys.all })
      queryClient.invalidateQueries({ queryKey: groupAccountKeys.all })
      queryClient.refetchQueries({ queryKey: groupAccountKeys.multicurrency(variables.accountId) })
    },
  })
}

export function useExchangeReservationsQuery(clubId?: string | null) {
  return useQuery({
    queryKey: exchangeKeys.reservations(clubId ?? ''),
    queryFn: () => getExchangeReservations(clubId ?? ''),
    enabled: Boolean(clubId),
    staleTime: EXCHANGE_STALE_TIME_MS,
    refetchOnMount: true,
  })
}

export function useExchangeReservationDetailQuery(clubId?: string | null, reservationId?: string | null) {
  return useQuery({
    queryKey: exchangeKeys.reservationDetail(clubId ?? '', reservationId ?? ''),
    queryFn: () => getExchangeReservationDetail(clubId ?? '', reservationId ?? ''),
    enabled: Boolean(clubId) && Boolean(reservationId),
    staleTime: EXCHANGE_STALE_TIME_MS,
    refetchOnMount: true,
  })
}

export function useExchangeReservationMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ clubId, payload }: { clubId: string; payload: ExchangeReservationRequest }) =>
      createExchangeReservation(clubId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: exchangeKeys.all })
      queryClient.invalidateQueries({ queryKey: ['accounts'] })
    },
  })
}
