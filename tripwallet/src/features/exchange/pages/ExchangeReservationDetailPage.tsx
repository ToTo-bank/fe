import { AlertCircle, CircleCheckBig, Clock3, FileWarning } from 'lucide-react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'

import { ScreenHeader } from '@/components/common/ScreenHeader'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { ExchangeInfoRow } from '@/features/exchange/components/reservation/ExchangeInfoRow'
import { ExchangeReservationTimeline } from '@/features/exchange/components/reservation/ExchangeReservationTimeline'
import { ReservationStatusBadge } from '@/features/exchange/components/reservation/ReservationStatusBadge'
import {
  formatDateTime,
  formatForeignAmount,
  formatKrw,
  formatRate,
  getRateDelta,
} from '@/features/exchange/utils/reservationFormat'
import { useExchangeReservationDetailQuery } from '@/features/exchange/hooks/useExchangeHooks'
import { useCurrentClubId } from '@/features/groups/hooks/useGroupClubId'
import type { ReservationStatus } from '@/features/exchange/types'
import { ROUTES } from '@/utils/constants/routes'

const statusSummaryMap: Record<ReservationStatus, string> = {
  active: '목표 환율 도달 시 자동으로 환전이 실행됩니다.',
  completed: '예약 환전이 정상적으로 완료되었습니다.',
  cancelled: '취소된 예약입니다.',
  expired: '유효기간이 만료된 예약입니다.',
  failed: '예약 실행 중 문제가 발생했습니다.',
}

export function ExchangeReservationDetailPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const { reservationId = '' } = useParams<{ reservationId: string }>()

  const clubIdFromState =
    (location.state as { clubId?: string | null } | null)?.clubId ?? null
  const currentClubId = useCurrentClubId({ allowGroupIdAsClubId: true })
  const clubId = clubIdFromState ?? currentClubId

  const {
    data: reservation,
    isLoading,
    isError,
    refetch,
  } = useExchangeReservationDetailQuery(clubId, reservationId)

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background pb-24">
        <ScreenHeader title="환전 예약 상세" onBack={() => navigate(-1)} />
        <main className="px-5 pt-5">
          <Card className="rounded-2xl py-8">
            <CardContent className="px-4 text-center">
              <div className="mx-auto h-7 w-7 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            </CardContent>
          </Card>
        </main>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="min-h-screen bg-background pb-24">
        <ScreenHeader title="환전 예약 상세" onBack={() => navigate(-1)} />
        <main className="px-5 pt-5">
          <Empty className="rounded-2xl border border-dashed border-border/80 bg-card py-12">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <FileWarning className="size-5" />
              </EmptyMedia>
              <EmptyTitle>예약 정보를 불러오지 못했어요</EmptyTitle>
              <EmptyDescription>잠시 후 다시 시도해 주세요.</EmptyDescription>
            </EmptyHeader>
            <Button onClick={() => refetch()}>다시 시도</Button>
          </Empty>
        </main>
      </div>
    )
  }

  if (!reservation) {
    return (
      <div className="min-h-screen bg-background pb-24">
        <ScreenHeader title="환전 예약 상세" onBack={() => navigate(-1)} />
        <main className="px-5 pt-5">
          <Empty className="rounded-2xl border border-dashed border-border/80 bg-card py-12">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <FileWarning className="size-5" />
              </EmptyMedia>
              <EmptyTitle>예약 정보를 찾을 수 없어요</EmptyTitle>
              <EmptyDescription>목록에서 다시 선택해 주세요.</EmptyDescription>
            </EmptyHeader>
            <Button onClick={() => navigate(ROUTES.exchangeReservations, { state: { clubId } })}>목록으로 이동</Button>
          </Empty>
        </main>
      </div>
    )
  }

  const status = reservation.status
  const summaryText = statusSummaryMap[status]
  const rateDelta = getRateDelta(reservation.currentRate, reservation.targetRate)

  return (
    <div className="min-h-screen bg-background pb-24">
      <ScreenHeader title="환전 예약 상세" onBack={() => navigate(-1)} />

      <main className="space-y-4 px-5 pb-28 pt-2">
        <Card className="gap-4 rounded-2xl py-4">
          <CardHeader className="px-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <CardTitle className="text-base font-semibold">{reservation.currencyName} 예약</CardTitle>
                <p className="mt-1 text-sm text-muted-foreground">{summaryText}</p>
              </div>
              <ReservationStatusBadge status={status} />
            </div>
          </CardHeader>
          <CardContent className="space-y-2 px-4">
            <div className="flex items-center gap-2 text-sm">
              <Clock3 className="h-4 w-4 text-primary" />
              <span className="text-muted-foreground">예약일 {formatDateTime(reservation.requestedAt)}</span>
            </div>
            <p className="text-sm font-medium text-foreground">
              목표 환율 {formatRate(reservation.targetRate, reservation.currencyCode)} KRW
            </p>
            <p className="text-xs text-muted-foreground">
              현재/목표 차이 {formatRate(Math.abs(rateDelta), reservation.currencyCode)}
            </p>
          </CardContent>
        </Card>

        <Card className="gap-4 rounded-2xl py-4">
          <CardHeader className="px-4">
            <CardTitle className="text-base font-semibold">예약 정보</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 px-4">
            <ExchangeInfoRow
              label="통화"
              value={`${reservation.currencyName} (${reservation.currencyCode})`}
            />
            <ExchangeInfoRow
              label="예약 시점 환율"
              value={`${formatRate(reservation.requestedRate, reservation.currencyCode)} KRW`}
            />
            <ExchangeInfoRow
              label="목표 환율"
              value={`${formatRate(reservation.targetRate, reservation.currencyCode)} KRW`}
              highlight
            />
            <ExchangeInfoRow label="원화 기준 금액" value={formatKrw(reservation.krwAmount)} />
            <ExchangeInfoRow
              label="외화 예상 금액"
              value={formatForeignAmount(reservation.expectedForeignAmount, reservation.currencyCode)}
            />
            <ExchangeInfoRow
              label="실행 시각"
              value={reservation.executedAt ? formatDateTime(reservation.executedAt) : '-'}
            />
            <ExchangeInfoRow label="예약 번호" value={reservation.transactionNumber} />
          </CardContent>
        </Card>

        <Card className="gap-4 rounded-2xl py-4">
          <CardHeader className="px-4">
            <CardTitle className="text-base font-semibold">진행 상태</CardTitle>
          </CardHeader>
          <CardContent className="px-4">
            <ExchangeReservationTimeline reservation={reservation} status={status} />
          </CardContent>
        </Card>

        <Alert className="rounded-2xl border border-primary/20 bg-primary/5">
          {status === 'failed' ? (
            <AlertCircle className="h-4 w-4 text-destructive" />
          ) : (
            <CircleCheckBig className="h-4 w-4 text-primary" />
          )}
          <AlertTitle className="text-sm font-semibold text-foreground">안내</AlertTitle>
          <AlertDescription>
            예약 진행 상태는 상세 화면에서 계속 확인할 수 있습니다.
          </AlertDescription>
        </Alert>
      </main>

      <div className="fixed bottom-16 left-0 right-0 z-30 mx-auto w-full max-w-md space-y-2 bg-background/92 px-5 pb-4 pt-3 backdrop-blur-sm">
        {status === 'completed' ? (
          <Button
            type="button"
            variant="gradient"
            size="lg"
            className="h-12 w-full rounded-2xl"
            onClick={() => navigate(ROUTES.exchangeReservationResult(reservation.id), { state: { clubId } })}
          >
            완료 결과 보기
          </Button>
        ) : (
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="h-12 w-full rounded-2xl"
            onClick={() => navigate(ROUTES.exchangeReservations, { state: { clubId } })}
          >
            목록으로 이동
          </Button>
        )}
      </div>
    </div>
  )
}

