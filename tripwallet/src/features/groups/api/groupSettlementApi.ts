import { apiDelete, apiGet, apiPatch, apiPost } from '@/services/api/client'

import type {
  AdjustmentResultResponse,
  SettlementTransactionResponse,
} from '@/features/groups/types/settlement'

export interface SettlementTransactionsQuery {
  date?: string
  startDate?: string
  endDate?: string
}

function buildQueryString(query?: SettlementTransactionsQuery) {
  if (!query) {
    return ''
  }

  const params = new URLSearchParams()

  if (query.date) {
    params.set('date', query.date)
  }

  if (query.startDate) {
    params.set('startDate', query.startDate)
  }

  if (query.endDate) {
    params.set('endDate', query.endDate)
  }

  const queryString = params.toString()
  return queryString ? `?${queryString}` : ''
}

export const groupSettlementApi = {
  getTransactions: async (
    travelId: string,
    query?: SettlementTransactionsQuery,
  ): Promise<SettlementTransactionResponse> => {
    const res = await apiGet<SettlementTransactionResponse>(
      `/business/travels/${travelId}/adjustments/transactions${buildQueryString(query)}`,
    )

    return res.data
  },
  addTransactionParticipant: async (
    travelId: string,
    transactionId: string,
    participantId: string,
  ): Promise<void> => {
    await apiPost(
      `/business/travels/${travelId}/adjustments/transactions/${transactionId}/participants/${participantId}`,
      {},
    )
  },
  removeTransactionParticipant: async (
    travelId: string,
    transactionId: string,
    participantId: string,
  ): Promise<void> => {
    await apiDelete(
      `/business/travels/${travelId}/adjustments/transactions/${transactionId}/participants/${participantId}`,
    )
  },
  createAdjustment: async (travelId: string): Promise<void> => {
    await apiPost(`/business/travels/${travelId}/adjustments`, {})
  },
  completeParticipantAdjustment: async (
    travelId: string,
    participantId: string,
  ): Promise<void> => {
    await apiPatch(
      `/business/travels/${travelId}/adjustments/results/participants/${participantId}/complete`,
      {},
    )
  },
  getMyAdjustmentResult: async (travelId: string): Promise<AdjustmentResultResponse> => {
    const res = await apiGet<AdjustmentResultResponse>(
      `/business/travels/${travelId}/adjustments/results/me`,
    )

    return res.data
  },
  getParticipantAdjustmentResult: async (
    travelId: string,
    participantId: string,
  ): Promise<AdjustmentResultResponse> => {
    const res = await apiGet<AdjustmentResultResponse>(
      `/business/travels/${travelId}/adjustments/results/participants/${participantId}`,
    )

    return res.data
  },
  getAdjustmentResults: async (travelId: string): Promise<AdjustmentResultResponse> => {
    const res = await apiGet<AdjustmentResultResponse>(
      `/business/travels/${travelId}/adjustments/results`,
    )

    return res.data
  },
}
