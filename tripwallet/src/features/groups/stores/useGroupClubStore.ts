import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

import type { GroupClubReference } from '@/features/groups/types/group'

const GROUP_CLUB_STORE_KEY = 'tripwallet/group-club-store'

function normalizeId(value?: string | null): string | null {
  const trimmed = value?.trim()
  return trimmed ? trimmed : null
}

interface GroupClubState {
  selectedGroupId: string | null
  clubIdByGroupId: Record<string, string>
  setSelectedGroupId: (groupId: string | null | undefined) => void
  setGroupClubId: (groupId: string | null | undefined, clubId: string | null | undefined) => void
  setGroupClubIds: (entries: GroupClubReference[]) => void
}

export const useGroupClubStore = create<GroupClubState>()(
  persist(
    (set) => ({
      selectedGroupId: null,
      clubIdByGroupId: {},
      setSelectedGroupId: (groupId) => {
        set({ selectedGroupId: normalizeId(groupId) })
      },
      setGroupClubId: (groupId, clubId) => {
        const normalizedGroupId = normalizeId(groupId)
        const normalizedClubId = normalizeId(clubId)

        if (!normalizedGroupId || !normalizedClubId) {
          return
        }

        set((state) => ({
          clubIdByGroupId: {
            ...state.clubIdByGroupId,
            [normalizedGroupId]: normalizedClubId,
          },
        }))
      },
      setGroupClubIds: (entries) => {
        if (!entries.length) {
          return
        }

        set((state) => {
          const next = { ...state.clubIdByGroupId }

          entries.forEach(({ groupId, clubId }) => {
            const normalizedGroupId = normalizeId(groupId)
            const normalizedClubId = normalizeId(clubId)

            if (!normalizedGroupId || !normalizedClubId) {
              return
            }

            next[normalizedGroupId] = normalizedClubId
          })

          return { clubIdByGroupId: next }
        })
      },
    }),
    {
      name: GROUP_CLUB_STORE_KEY,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        selectedGroupId: state.selectedGroupId,
        clubIdByGroupId: state.clubIdByGroupId,
      }),
    },
  ),
)

interface ResolveClubIdOptions {
  allowGroupIdAsClubId?: boolean
}

export function getClubIdByGroup(groupId: string | null | undefined, options?: ResolveClubIdOptions): string | null {
  const normalizedGroupId = normalizeId(groupId)
  if (!normalizedGroupId) {
    return null
  }

  const stored = useGroupClubStore.getState().clubIdByGroupId[normalizedGroupId]
  if (stored) {
    return stored
  }

  if (options?.allowGroupIdAsClubId) {
    return normalizedGroupId
  }

  return null
}

export function getCurrentClubId(options?: ResolveClubIdOptions): string | null {
  const { selectedGroupId } = useGroupClubStore.getState()
  return getClubIdByGroup(selectedGroupId, options)
}
