import { useEffect, useState } from 'react'
import { Calendar, ChevronRight, Users, Wallet } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

import { useGroupClubStore } from '@/features/groups/stores/useGroupClubStore'
import type { GroupResponse } from '@/features/groups/types/group'
import { travelApi } from '@/features/travels/api/travelsApi'
import type { ActiveTravelResponse } from '@/features/travels/types/travel'
import { ROUTES } from '@/utils/constants/routes'
import { calculateDDay, formatDDay } from '@/utils/date'

interface GroupCardProps {
  group: GroupResponse
}

export function GroupCard({ group }: GroupCardProps) {
  const navigate = useNavigate()
  const setSelectedGroupId = useGroupClubStore((state) => state.setSelectedGroupId)
  const setGroupClubId = useGroupClubStore((state) => state.setGroupClubId)
  const [activeTravel, setActiveTravel] = useState<ActiveTravelResponse | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchActiveTravel = async () => {
      const travel = await travelApi.getActiveTravel(group.clubId)
      setActiveTravel(travel)
      setIsLoading(false)
    }

    fetchActiveTravel()
  }, [group.clubId])

  return (
    <button
      onClick={() => {
        const clubId = group.clubId
        setGroupClubId(clubId, clubId)
        setSelectedGroupId(clubId)
        navigate(ROUTES.groupDetail(clubId), {
          state: {
            groupId: clubId,
            clubId,
            groupName: group.name,
            accountId: group.accountId,
            accountNo: group.accountNo,
            memberCount: group.memberCount,
            hasGroupAccount: Boolean(group.accountId?.trim()),
          },
        })
      }}
      className="overflow-hidden rounded-2xl bg-card text-left shadow-sm transition-all active:scale-[0.98]"
    >
      <div className="bg-linear-to-r from-[#93C5FD] to-[#60A5FA] px-5 py-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-lg font-bold text-white">{group.name}</p>
            <p className="mt-0.5 text-sm text-white/80">
              {activeTravel ? activeTravel.country : '여행지를 설정해주세요'}
            </p>
          </div>
          {activeTravel && (
            <div className="rounded-full bg-white/20 px-3 py-1 backdrop-blur-sm">
              <span className="text-sm font-bold text-white">{formatDDay(calculateDDay(activeTravel.startDate))}</span>
            </div>
          )}
          {!activeTravel && !isLoading && (
            <div className="rounded-full bg-white/20 px-3 py-1 backdrop-blur-sm">
              <span className="text-sm font-bold text-white">여행 미등록</span>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between px-5 py-4">
        <div className="flex items-start gap-4">
          <div className="mt-1 flex items-center gap-1.5 text-muted-foreground">
            <Users className="h-4 w-4" />
            <span className="text-sm">{group.memberCount ?? 0}명</span>
          </div>
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <Calendar className="h-4 w-4" />
              <span className="text-sm font-medium">
                {activeTravel ? `${activeTravel.startDate} ~ ${activeTravel.endDate}` : '일정을 아직 정하지 않았어요'}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-muted-foreground/50">
              <Wallet className="h-3.5 w-3.5" />
              <span className="text-[11px] font-medium tracking-tight">계좌 {group.accountNo || '-'}</span>
            </div>
          </div>
        </div>
        <ChevronRight className="h-5 w-5 text-muted-foreground/30" />
      </div>
    </button>
  )
}
