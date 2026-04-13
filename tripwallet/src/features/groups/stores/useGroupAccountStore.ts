import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

import type { GroupAccountReference } from '@/features/groups/types/groupAccount'

const GROUP_ACCOUNT_STORE_KEY = 'tripwallet/group-account-store'

function normalize(value?: string | null): string | null {
  const trimmed = value?.trim()
  return trimmed ? trimmed : null
}

type GroupAccountMap = Record<string, { accountId: string; accountNo?: string }>

interface GroupAccountState {
  groupAccountByGroupId: GroupAccountMap
  setGroupAccount: (groupId: string | null | undefined, accountId: string | null | undefined, accountNo?: string | null) => void
  setGroupAccounts: (entries: GroupAccountReference[]) => void
}

export const useGroupAccountStore = create<GroupAccountState>()(
  persist(
    (set) => ({
      groupAccountByGroupId: {},
      setGroupAccount: (groupId, accountId, accountNo) => {
        const normalizedGroupId = normalize(groupId)
        const normalizedAccountId = normalize(accountId)
        const normalizedAccountNo = normalize(accountNo)

        if (!normalizedGroupId || !normalizedAccountId) {
          return
        }

        set((state) => ({
          groupAccountByGroupId: {
            ...state.groupAccountByGroupId,
            [normalizedGroupId]: {
              accountId: normalizedAccountId,
              accountNo: normalizedAccountNo ?? undefined,
            },
          },
        }))
      },
      setGroupAccounts: (entries) => {
        if (!entries.length) {
          return
        }

        set((state) => {
          const next = { ...state.groupAccountByGroupId }

          entries.forEach(({ groupId, accountId, accountNo }) => {
            const normalizedGroupId = normalize(groupId)
            const normalizedAccountId = normalize(accountId)

            if (!normalizedGroupId || !normalizedAccountId) {
              return
            }

            next[normalizedGroupId] = {
              accountId: normalizedAccountId,
              accountNo: normalize(accountNo) ?? undefined,
            }
          })

          return { groupAccountByGroupId: next }
        })
      },
    }),
    {
      name: GROUP_ACCOUNT_STORE_KEY,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        groupAccountByGroupId: state.groupAccountByGroupId,
      }),
    },
  ),
)
