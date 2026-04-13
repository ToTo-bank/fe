import { useQuery } from '@tanstack/react-query'
import { groupsApi } from '../api/groupsApi'

export const groupKeys = {
  all: ['groups'] as const,
  detail: (clubId: string) => [...groupKeys.all, 'detail', clubId] as const,
}

export function useGroupDetailQuery(clubId: string) {
  return useQuery({
    queryKey: groupKeys.detail(clubId),
    queryFn: () => groupsApi.getGroupDetail(clubId),
    enabled: !!clubId,
  })
}
