import { Loader2, UserPlus } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'

import { ScreenHeader } from '@/components/common/ScreenHeader'
import { Card, CardContent } from '@/components/ui/card'
import { groupsApi } from '@/features/groups/api/groupsApi'
import { avatarColors } from '@/features/groups/constants/avatarColors'
import type { GroupMemberSummary } from '@/features/groups/types/group'
import { isGroupLeader } from '@/features/groups/utils/memberRole'
import { ROUTES } from '@/utils/constants/routes'

export function GroupMembersPage() {
  const navigate = useNavigate()
  const { groupId = '1' } = useParams<{ groupId: string }>()
  const [members, setMembers] = useState<GroupMemberSummary[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchMembers = async () => {
      setIsLoading(true)

      try {
        const groupDetail = await groupsApi.getGroupDetail(groupId)
        setMembers(groupDetail.members ?? [])
      } catch (error) {
        console.error('Failed to fetch group members:', error)
        setMembers([])
      } finally {
        setIsLoading(false)
      }
    }

    void fetchMembers()
  }, [groupId])

  return (
    <div className="scrollbar-hide min-h-screen overflow-y-auto bg-background pb-24">
      <ScreenHeader title="멤버" onBack={() => navigate(-1)} />

      <div className="flex items-center justify-between px-5 pb-4 pt-2">
        <h2 className="text-xl font-bold text-foreground">모임 멤버</h2>
        <button
          onClick={() => navigate(ROUTES.groupInviteCode(groupId))}
          className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-md shadow-primary/20 transition-transform active:scale-95"
        >
          <UserPlus className="h-4 w-4" />
          초대
        </button>
      </div>

      <div className="px-5">
        <Card className="rounded-3xl border-border/60 py-0 shadow-sm">
          <CardContent className="p-5">
            <p className="mb-3 text-sm font-medium text-muted-foreground">{members.length}명</p>
            {isLoading ? (
              <div className="flex min-h-[240px] items-center justify-center text-sm text-muted-foreground">
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                멤버 정보를 불러오는 중입니다.
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {members.map((member, idx) => (
                  <button
                    key={member.userId}
                    type="button"
                    className="flex items-center justify-between rounded-2xl border border-border/60 bg-secondary/25 px-4 py-3.5 text-left shadow-xs transition-all active:scale-[0.98]"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-full bg-linear-to-br ${avatarColors[idx % avatarColors.length]}`}
                      >
                        <span className="text-sm font-bold text-white">{member.name.charAt(0)}</span>
                      </div>
                      <div>
                        <p className="font-semibold text-foreground">{member.name}</p>
                        <p className="text-xs text-muted-foreground">{isGroupLeader(member) ? '모임장' : '멤버'}</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
