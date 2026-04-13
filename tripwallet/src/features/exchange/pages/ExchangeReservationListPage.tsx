import { FileClock, Plus } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'

import { ScreenHeader } from '@/components/common/ScreenHeader'
import { ExchangeReservationListItem } from '@/features/exchange/components/reservation/ExchangeReservationListItem'
import { reservationFilterTabs } from '@/features/exchange/constants/reservationUi'
import { useExchangeReservationsQuery } from '@/features/exchange/hooks/useExchangeHooks'
import { useCurrentClubId } from '@/features/groups/hooks/useGroupClubId'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { ROUTES } from '@/utils/constants/routes'
import type { ReservationFilterStatus } from '@/features/exchange/types'

function ReservationListSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 3 }).map((_, index) => (
        <Card key={index} className="gap-0 rounded-2xl py-4">
          <CardContent className="space-y-3 px-4">
            <div className="flex items-center justify-between">
              <Skeleton className="h-5 w-28 rounded-md" />
              <Skeleton className="h-5 w-16 rounded-md" />
            </div>
            <Skeleton className="h-[72px] w-full rounded-xl" />
            <Skeleton className="h-3 w-40 rounded-md" />
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

export function ExchangeReservationListPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const [activeFilter, setActiveFilter] =
    useState<ReservationFilterStatus>('all')
  const clubIdFromState =
    (location.state as { clubId?: string | null } | null)?.clubId ?? null
  const currentClubId = useCurrentClubId({ allowGroupIdAsClubId: true })
  const clubId = clubIdFromState ?? currentClubId
  const {
    data: reservations = [],
    isLoading,
    isError,
    refetch,
  } = useExchangeReservationsQuery(clubId)

  const created = searchParams.get('created') === '1'

  const filteredReservations = useMemo(() => {
    if (activeFilter === 'all') return reservations
    return reservations.filter(
      (reservation) => reservation.status === activeFilter,
    )
  }, [activeFilter, reservations])

  const handleCloseCreatedBanner = () => {
    const nextParams = new URLSearchParams(searchParams)
    nextParams.delete('created')
    setSearchParams(nextParams, { replace: true })
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      <ScreenHeader
        title="?섏쟾 ?덉빟 ?댁뿭"
        onBack={() => navigate(-1)}
        rightAction={
          <button
            type="button"
            onClick={() => navigate(ROUTES.exchangeReservationCreate)}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform active:scale-95"
            aria-label="???섏쟾 ?덉빟"
          >
            <Plus className="h-4 w-4" />
          </button>
        }
      />

      <main className="space-y-4 px-5 pb-4 pt-2">
        {created ? (
          <Alert className="rounded-2xl border border-primary/20 bg-primary/5">
            <FileClock className="h-4 w-4 text-primary" />
            <AlertTitle className="text-sm font-semibold text-foreground">
              ?섏쟾 ?덉빟???깅줉?섏뿀?댁슂
            </AlertTitle>
            <AlertDescription className="flex items-center justify-between gap-2">
              <span>紐⑺몴 ?섏쑉 ?꾨떖 ???먮룞?쇰줈 ?섏쟾??吏꾪뻾?⑸땲??</span>
              <Button
                type="button"
                variant="ghost"
                className="h-8 rounded-lg px-2 text-xs"
                onClick={handleCloseCreatedBanner}
              >
                ?リ린
              </Button>
            </AlertDescription>
          </Alert>
        ) : null}

        <Tabs
          value={activeFilter}
          onValueChange={(value) => setActiveFilter(value as ReservationFilterStatus)}
        >
          <TabsList className="grid h-10 w-full grid-cols-4 rounded-xl">
            {reservationFilterTabs.map((tab) => (
              <TabsTrigger
                key={tab.value}
                value={tab.value}
                className="rounded-lg px-1 text-xs font-medium"
              >
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        {isError ? (
          <Alert className="rounded-2xl border border-destructive/20 bg-destructive/5">
            <AlertTitle className="text-sm font-semibold text-foreground">
              ?덉빟 紐⑸줉??遺덈윭?ㅼ? 紐삵뻽?댁슂
            </AlertTitle>
            <AlertDescription className="mt-2 flex items-center justify-between gap-2">
              <span>?좎떆 ???ㅼ떆 ?쒕룄??二쇱꽭??</span>
              <Button
                type="button"
                variant="outline"
                className="h-8 rounded-lg px-3 text-xs"
                onClick={() => refetch()}
              >
                ?ㅼ떆 ?쒕룄
              </Button>
            </AlertDescription>
          </Alert>
        ) : null}

        {isLoading ? (
          <ReservationListSkeleton />
        ) : filteredReservations.length ? (
          <div className="space-y-3">
            {filteredReservations.map((reservation) => (
              <ExchangeReservationListItem
                key={reservation.id}
                reservation={reservation}
                onClick={() =>
                  navigate(ROUTES.exchangeReservationDetail(reservation.id), {
                    state: { clubId },
                  })
                }
              />
            ))}
          </div>
        ) : (
          <Empty className="rounded-2xl border border-dashed border-border/80 bg-card py-12">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <FileClock className="size-5" />
              </EmptyMedia>
              <EmptyTitle className="text-base">예약 내역이 없어요</EmptyTitle>
              <EmptyDescription>
                ?좏깮???곹깭???섏쟾 ?덉빟 ?댁뿭???놁뒿?덈떎.
              </EmptyDescription>
            </EmptyHeader>
            <Button
              type="button"
              variant="gradient"
              className="h-10 rounded-xl px-4"
              onClick={() => navigate(ROUTES.exchangeReservationCreate)}
            >
              ?먰븯???섏쑉 ?덉빟?섍린
            </Button>
          </Empty>
        )}
      </main>
    </div>
  )
}


