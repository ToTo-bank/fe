import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createKrwAccount, depositToKrwAccount, getAccountProducts, getKrwAccountDetail, getMyAccounts, getTransactionHistory, getTransactions, transferFromKrwAccount } from '../api/accountsApi'
import { TransactionHistoryResponse } from '../types'

export const accountKeys = {
    all: ['accounts'] as const,
    detail: () => [...accountKeys.all, 'detail'] as const,
    list: () => [...accountKeys.all, 'list'] as const,
    products: () => [...accountKeys.all, 'products'] as const,
    transactions: () => [...accountKeys.all, 'transactions'] as const,
    history: (params: any) => [...accountKeys.all, 'history', params] as const,
}

export function useAccountQuery(accountId?: string) {
    return useQuery({
        queryKey: [...accountKeys.detail(), accountId],
        queryFn: () => getKrwAccountDetail(accountId!),
        enabled: !!accountId,
    })
}

export function useMyAccountsQuery() {
    return useQuery({
        queryKey: accountKeys.list(),
        queryFn: getMyAccounts,
    })
}

export function useAccountProductsQuery() {
    return useQuery({
        queryKey: accountKeys.products(),
        queryFn: getAccountProducts,
    })
}

export function useTransactionsQuery(accountId?: string) {
    return useQuery({
        queryKey: accountKeys.transactions(),
        queryFn: () => getTransactions(accountId!),
        enabled: !!accountId,
    })
}

export function useTransactionHistoryInfiniteQuery(accountId?: string, size: number = 10) {
    return useInfiniteQuery({
        queryKey: accountKeys.history({ accountId, size }),
        queryFn: ({ pageParam = 0 }) => getTransactionHistory(accountId!, { page: pageParam, size }),
        initialPageParam: 0,
        getNextPageParam: (lastPage) => {
            if (lastPage.page + 1 < lastPage.totalPages) {
                return lastPage.page + 1
            }
            return undefined
        },
        enabled: !!accountId,
    })
}

export function useCreateAccountMutation() {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: createKrwAccount,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: accountKeys.all })
        },
    })
}

export function useDepositMutation() {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: ({ accountId, amount }: { accountId: string; amount: string }) => depositToKrwAccount(accountId, amount),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: accountKeys.all })
        },
    })
}

export function useTransferMutation() {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: ({ accountId, payload }: { accountId: string; payload: any }) => transferFromKrwAccount(accountId, payload),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: accountKeys.all })
        },
    })
}
