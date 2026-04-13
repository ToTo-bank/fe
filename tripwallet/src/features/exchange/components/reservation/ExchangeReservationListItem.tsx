import { ChevronRight } from 'lucide-react'

import { Card, CardContent } from '@/components/ui/card'
import {
  formatDateTime,
  formatForeignAmount,
  formatKrw,
  formatRate,
} from '@/features/exchange/utils/reservationFormat'
import { ExchangeInfoRow } from '@/features/exchange/components/reservation/ExchangeInfoRow'
import { ReservationStatusBadge } from '@/features/exchange/components/reservation/ReservationStatusBadge'
import type { ExchangeReservation } from '@/features/exchange/types'

interface ExchangeReservationListItemProps {
  reservation: ExchangeReservation
  onClick: () => void
}

export function ExchangeReservationListItem({
  reservation,
  onClick,
}: ExchangeReservationListItemProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full text-left transition-transform active:scale-[0.99]"
    >
      <Card className="gap-0 rounded-2xl border-border/80 py-4">
        <CardContent className="px-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-secondary text-xs font-semibold text-secondary-foreground">
                {reservation.flag}
              </div>
              <div>
                <p className="text-sm font-semibold text-card-foreground">
                  {reservation.currencyName}
                </p>
                <p className="text-xs text-muted-foreground">
                  {reservation.currencyCode} 목표 {formatRate(reservation.targetRate, reservation.currencyCode)} KRW
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <ReservationStatusBadge status={reservation.status} />
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </div>
          </div>

          <div className="mt-4 space-y-2 rounded-xl bg-muted/35 p-3">
            <ExchangeInfoRow
              label="예약 원화"
              value={formatKrw(reservation.krwAmount)}
            />
            <ExchangeInfoRow
              label="예상 외화"
              value={formatForeignAmount(
                reservation.expectedForeignAmount,
                reservation.currencyCode,
              )}
            />
            <ExchangeInfoRow
              label="예약 당시 환율"
              value={`${formatRate(reservation.requestedRate, reservation.currencyCode)} KRW`}
            />
          </div>

          <div className="mt-3 flex items-center justify-between">
            <span className="text-xs text-muted-foreground">
              예약 일시 {formatDateTime(reservation.requestedAt)}
            </span>
            <span className="text-xs font-medium text-primary">
              목표 환율 확인
            </span>
          </div>
        </CardContent>
      </Card>
    </button>
  )
}
