import { useQuery } from '@tanstack/react-query'
import { travelApi } from '../api/travelsApi'

export const useTravelHistoryQuery = (clubId: string) => {
  return useQuery({
    queryKey: ['travels', 'history', clubId],
    queryFn: () => travelApi.getTravelHistory(clubId),
    enabled: !!clubId,
  })
}
