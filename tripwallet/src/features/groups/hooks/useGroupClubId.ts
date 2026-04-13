import { useMemo } from 'react'

import { getClubIdByGroup, getCurrentClubId, useGroupClubStore } from '@/features/groups/stores/useGroupClubStore'

interface UseClubIdOptions {
  allowGroupIdAsClubId?: boolean
}

export function useClubIdByGroupId(groupId: string | null | undefined, options?: UseClubIdOptions): string | null {
  return useMemo(() => {
    const normalizedGroupId = groupId?.trim()
    if (!normalizedGroupId) {
      return null
    }
    return normalizedGroupId
  }, [groupId, options?.allowGroupIdAsClubId])
}

export function useCurrentClubId(options?: UseClubIdOptions): string | null {
  const selectedGroupId = useGroupClubStore((state) => state.selectedGroupId)
  return useClubIdByGroupId(selectedGroupId, options)
}

export { getClubIdByGroup, getCurrentClubId }
