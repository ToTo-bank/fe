import { useNavigate, useParams } from 'react-router-dom'
import { ScreenHeader } from '@/components/common/ScreenHeader'
import { BottomTabNav } from '@/components/navigation/BottomTabNav'
import { Empty, EmptyHeader, EmptyTitle, EmptyDescription } from '@/components/ui/empty'
import { Spinner } from '@/components/ui/spinner'
import { ROUTES } from '@/utils/constants/routes'
import { useTravelHistoryQuery } from '../../hooks/useTravelHistoryQuery'
import { TravelHistoryCard } from '../../components/TravelHistoryCard'
import {
  isCompletedAdjustmentStatus,
  isDraftAdjustmentStatus,
} from '../../utils/adjustmentStatus'

export function TravelHistoryPage() {
  const navigate = useNavigate()
  const { groupId: clubId } = useParams<{ groupId: string }>()
  const { data: travels, isLoading } = useTravelHistoryQuery(clubId || '')

  const handleBack = () => {
    navigate(-1)
  }

  return (
    <div className="flex flex-col min-h-dvh pb-20">
      <ScreenHeader title="지난 여행" onBack={handleBack} />

      <main className="flex-1 px-4 py-4 overflow-y-auto">
        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <Spinner />
          </div>
        ) : travels && travels.length > 0 ? (
          <div className="space-y-4">
            {travels.map((travel) => (
              <TravelHistoryCard
                key={travel.travelId}
                travel={travel}
                onClick={() => {
                  const isDraft = isDraftAdjustmentStatus(travel.adjustmentStatus)

                  navigate(
                    isDraft
                      ? ROUTES.groupSettlement(clubId || '')
                      : ROUTES.groupSettlementResult(clubId || ''),
                    {
                      state: isDraft
                        ? {
                          selectedTravel: travel,
                        }
                        : {
                          travelId: travel.travelId,
                          defaultTab: isCompletedAdjustmentStatus(travel.adjustmentStatus)
                            ? 'completed'
                            : 'pending',
                        },
                    },
                  )
                }}
              />
            ))}

            {/* End of list message as shown in screenshot */}
            <p className="text-center text-muted-foreground/60 text-sm py-8 font-medium">
              기록된 여행이 더 이상 없습니다
            </p>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-[60vh]">
            <Empty className="border-none">
              <EmptyHeader>
                <EmptyTitle>지난 여행 기록이 없습니다</EmptyTitle>
                <EmptyDescription>새로운 여행을 계획해보세요</EmptyDescription>
              </EmptyHeader>
            </Empty>
          </div>
        )}
      </main>

      <BottomTabNav />
    </div>
  )
}
