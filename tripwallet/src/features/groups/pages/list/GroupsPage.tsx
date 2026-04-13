import { useEffect, useState } from 'react'
import { Plus } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

import { groupsApi } from '@/features/groups/api/groupsApi'
import { getClubAccount } from '@/features/groups/api/groupAccountsApi'
import { GroupCard } from '@/features/groups/components/GroupCard'
import { useGroupAccountStore } from '@/features/groups/stores/useGroupAccountStore'
import { GroupResponse } from '@/features/groups/types/group'
import { useGroupClubStore } from '@/features/groups/stores/useGroupClubStore'
import { ROUTES } from '@/utils/constants/routes'

export function GroupsPage() {
  const navigate = useNavigate()
  const [groups, setGroups] = useState<GroupResponse[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const setGroupClubIds = useGroupClubStore((state) => state.setGroupClubIds)
  const setGroupAccounts = useGroupAccountStore((state) => state.setGroupAccounts)

  useEffect(() => {
    const fetchGroups = async () => {
      try {
        const data = await groupsApi.getGroups()

        const groupsWithMemberCount = await Promise.all(
          data.map(async (group) => {
            try {
              const [detail, clubAccount] = await Promise.all([
                groupsApi.getGroupDetail(group.clubId),
                getClubAccount(group.clubId),
              ])
              const fetchedMemberCount = detail.members?.length ?? 0

              return {
                ...group,
                accountId: clubAccount?.accountId ?? '',
                accountNo: clubAccount?.accountNo ?? '',
                memberCount: fetchedMemberCount > 0 ? fetchedMemberCount : group.isLeader ? 1 : 0,
              }
            } catch (error) {
              console.error(`Failed to fetch member count for group ${group.clubId}:`, error)

              return {
                ...group,
                memberCount: group.isLeader ? 1 : 0,
              }
            }
          }),
        )

        setGroups(groupsWithMemberCount)
        setGroupClubIds(
          data.map((group) => ({
            groupId: group.clubId,
            clubId: group.clubId,
          })),
        )
        setGroupAccounts(
          groupsWithMemberCount
            .filter((group) => group.accountId?.trim())
            .map((group) => ({
              groupId: group.clubId,
              accountId: group.accountId,
              accountNo: group.accountNo,
            })),
        )
      } catch (error) {
        console.error('Failed to fetch groups:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchGroups()
  }, [setGroupAccounts, setGroupClubIds])

  return (
    <div className="scrollbar-hide min-h-screen overflow-y-auto pb-24">
      <div className="flex items-center justify-between px-5 pb-2 pt-4">
        <h1 className="text-2xl font-bold text-foreground">모임</h1>
        <button
          onClick={() => navigate(ROUTES.groupCreate)}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-linear-to-br from-[#93C5FD] to-[#60A5FA] text-white shadow-md shadow-[#93C5FD]/20 transition-transform active:scale-95"
          aria-label="모임 만들기"
        >
          <Plus className="h-5 w-5" />
        </button>
      </div>

      <div className="px-5 pt-4">
        <p className="text-sm font-medium text-muted-foreground">활성 모임 {groups.length}개</p>
        <div className="mt-3 flex flex-col gap-4">
          {isLoading ? (
            <div className="flex h-40 items-center justify-center">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
            </div>
          ) : (
            groups.map((group) => (
              <GroupCard key={group.clubId} group={group} />
            ))
          )}
        </div>
      </div>
    </div>
  )
}
