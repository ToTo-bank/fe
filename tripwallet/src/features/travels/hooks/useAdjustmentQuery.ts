import { useQuery } from '@tanstack/react-query'
import { adjustmentApi } from '../api/adjustmentApi'

export const useAdjustmentTransactionsQuery = (travelId: string) => {
  return useQuery({
    queryKey: ['adjustments', 'transactions', travelId],
    queryFn: () => adjustmentApi.getAdjustmentTransactions(travelId),
    enabled: !!travelId,
  })
}

export const useAdjustmentResultsQuery = (travelId: string) => {
  return useQuery({
    queryKey: ['adjustments', 'results', travelId],
    queryFn: () => adjustmentApi.getAdjustmentResults(travelId),
    enabled: !!travelId,
  })
}
