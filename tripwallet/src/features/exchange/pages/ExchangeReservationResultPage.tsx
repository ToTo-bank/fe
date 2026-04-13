import { BadgeCheck, CircleAlert } from 'lucide-react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'

import { ScreenHeader } from '@/components/common/ScreenHeader'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { ExchangeInfoRow } from '@/features/exchange/components/reservation/ExchangeInfoRow'
import { ReservationStatusBadge } from '@/features/exchange/components/reservation/ReservationStatusBadge'
import { useExchangeReservationDetailQuery } from '@/features/exchange/hooks/useExchangeHooks'
import { useCurrentClubId } from '@/features/groups/hooks/useGroupClubId'
import {
  formatDateTime,
  formatForeignAmount,
  formatKrw,
  formatRate,
} from '@/features/exchange/utils/reservationFormat'
import { ROUTES } from '@/utils/constants/routes'

export function ExchangeReservationResultPage() {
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
        <ScreenHeader title="환전 예약 체결 결과" onBack={() => navigate(-1)} />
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
        <ScreenHeader title="환전 예약 체결 결과" onBack={() => navigate(-1)} />
        <main className="px-5 pt-5">
          <Empty className="rounded-2xl border border-dashed border-border/80 bg-card py-12">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <CircleAlert className="size-5" />
              </EmptyMedia>
              <EmptyTitle>책짱?챗쨀흸챘?슿??챘쨘짙챘?슿ッ㎮샚?챦짠징챙?벬졗р쑣????챘?졖겷ヂ셋??</EmptyTitle>
              <EmptyDescription>?챙?왖뤓?맞??챘혥?걘ヂ뮴?챦짠혧창?샕맡?ㅲ?챘짢짱챗쩍흸 ?찾?┑셌モ볛??챙짖혧챗쨔짰??채쨘흸챙?≤궁ぢ승??</EmptyDescription>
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
        <ScreenHeader title="?섏쟾 泥닿껐 寃곌낵" onBack={() => navigate(-1)} />
        <main className="px-5 pt-5">
          <Empty className="rounded-2xl border border-dashed border-border/80 bg-card py-12">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <CircleAlert className="size-5" />
              </EmptyMedia>
              <EmptyTitle>寃곌낵 ?뺣낫瑜?李얠쓣 ???놁뼱??</EmptyTitle>
              <EmptyDescription>?섏쟾 ?덉빟 紐⑸줉?먯꽌 ?ㅼ떆 ?좏깮??二쇱꽭??</EmptyDescription>
            </EmptyHeader>
            <Button onClick={() => navigate(ROUTES.exchangeReservations, { state: { clubId } })}>紐⑸줉?쇰줈 ?대룞</Button>
          </Empty>
        </main>
      </div>
    )
  }

  if (reservation.status !== 'completed') {
    return (
      <div className="min-h-screen bg-background pb-24">
        <ScreenHeader title="?섏쟾 泥닿껐 寃곌낵" onBack={() => navigate(-1)} />
        <main className="px-5 pt-5">
          <Empty className="rounded-2xl border border-dashed border-border/80 bg-card py-12">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <CircleAlert className="size-5" />
              </EmptyMedia>
              <EmptyTitle>?꾩쭅 泥닿껐?섏? ?딆? ?덉빟?댁뿉??</EmptyTitle>
              <EmptyDescription>?꾩옱 ?곹깭瑜??뺤씤?섎젮硫??덉빟 ?곸꽭 ?붾㈃?쇰줈 ?대룞??二쇱꽭??</EmptyDescription>
            </EmptyHeader>
            <Button variant="gradient" onClick={() => navigate(ROUTES.exchangeReservationDetail(reservation.id), { state: { clubId } })}>
              ?곸꽭 ?붾㈃?쇰줈 ?대룞
            </Button>
          </Empty>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      <ScreenHeader title="?섏쟾 泥닿껐 寃곌낵" onBack={() => navigate(-1)} />

      <main className="space-y-4 px-5 pb-28 pt-4">
        <section className="rounded-2xl border border-primary/20 bg-gradient-to-b from-primary/10 to-card p-5 text-center">
          <div className="mx-auto flex h-[72px] w-[72px] items-center justify-center rounded-full bg-primary/15">
            <BadgeCheck className="h-10 w-10 text-primary" />
          </div>
          <h2 className="mt-3 text-xl font-bold text-foreground">?덉빟???섏쑉???꾨떖???섏쟾???꾨즺?섏뿀?댁슂</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            ?ㅼ젙??議곌굔??異⑹”?섏뼱 ?먮룞?쇰줈 ?섏쟾??吏꾪뻾?섏뿀?듬땲??
          </p>
          <div className="mt-3">
            <ReservationStatusBadge status={reservation.status} className="mx-auto" />
          </div>
        </section>

        <Card className="gap-4 rounded-2xl py-4">
          <CardHeader className="px-4">
            <CardTitle className="text-base font-semibold">泥닿껐 寃곌낵 ?붿빟</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 px-4">
            <ExchangeInfoRow
              label="?섏쟾 ?듯솕"
              value={`${reservation.currencyName} (${reservation.currencyCode})`}
            />
            <ExchangeInfoRow
              label="泥닿껐 ?섏쑉"
              value={`${formatRate(reservation.currentRate, reservation.currencyCode)} KRW`}
            />
            <ExchangeInfoRow
              label="紐⑺몴 ?섏쑉"
              value={`${formatRate(reservation.targetRate, reservation.currencyCode)} KRW`}
            />
            <ExchangeInfoRow label="蹂대궦 ?먰솕 湲덉븸" value={formatKrw(reservation.krwAmount)} />
            <ExchangeInfoRow
              label="諛쏆? ?명솕 湲덉븸"
              value={formatForeignAmount(reservation.expectedForeignAmount, reservation.currencyCode)}
              highlight
            />
            <ExchangeInfoRow
              label="嫄곕옒 ?꾨즺 ?쒓컖"
              value={reservation.executedAt ? formatDateTime(reservation.executedAt) : '-'}
            />
            <ExchangeInfoRow label="嫄곕옒 踰덊샇" value={reservation.transactionNumber} />
          </CardContent>
        </Card>
      </main>

      <div className="fixed bottom-16 left-0 right-0 z-30 mx-auto w-full max-w-md space-y-2 bg-background/92 px-5 pb-4 pt-3 backdrop-blur-sm">
        <Button
          type="button"
          variant="gradient"
          size="lg"
          className="h-12 w-full rounded-2xl"
          onClick={() => navigate(ROUTES.exchangeReservations, { state: { clubId } })}
        >
          ?뺤씤
        </Button>
        <Button
          type="button"
          variant="outline"
          size="lg"
          className="h-12 w-full rounded-2xl"
          onClick={() => navigate(ROUTES.exchangeReservationDetail(reservation.id), { state: { clubId } })}
        >
          ?곸꽭 蹂닿린
        </Button>
      </div>
    </div>
  )
}



