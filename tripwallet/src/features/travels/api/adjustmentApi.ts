import { apiGet } from '@/services/api/client'
import { AdjustmentTransactionsResponse, AdjustmentResultsResponse } from '../types/adjustment'

export const adjustmentApi = {
  getAdjustmentTransactions: async (travelId: string): Promise<AdjustmentTransactionsResponse | null> => {
    try {
      const res = await apiGet<AdjustmentTransactionsResponse>(`/business/travels/${travelId}/adjustments/transactions`)
      return res.data
    } catch (error) {
      console.error(error)
      return null
    }
  },

  getAdjustmentResults: async (travelId: string): Promise<AdjustmentResultsResponse | null> => {
    try {
      const res = await apiGet<AdjustmentResultsResponse>(`/business/travels/${travelId}/adjustments/results`)
      return res.data
    } catch (error) {
      console.error(error)
      return null
    }
  }
}
