import { CheckCircle2 } from 'lucide-react'

import {
  formatDateTime,
} from '@/features/exchange/utils/reservationFormat'
import { reservationStatusLabelMap } from '@/features/exchange/constants/reservationUi'
import { cn } from '@/lib/utils'
import type { ExchangeReservation, ReservationStatus } from '@/features/exchange/types'

type TimelineState = 'done' | 'current' | 'upcoming'

function getCurrentStep(status: ReservationStatus) {
  if (status === 'completed') return 3
  if (status === 'failed') return 2
  return 1
}

function getTimelineDescription(
  reservation: ExchangeReservation,
  index: number,
  status: ReservationStatus,
) {
  if (index === 0) return formatDateTime(reservation.requestedAt)
  if (index === 1) return '목표 환율 도달 대기 중'
  if (index === 2) {
    if (status === 'failed') return '조건 충족 후 체결 시도'
    if (status === 'completed') return '목표 환율 조건 충족'
    return '조건 충족 시 자동 진행'
  }
  if (reservation.executedAt) return formatDateTime(reservation.executedAt)
  return `${reservationStatusLabelMap[status]} 상태`
}

const timelineStepLabels = ['예약 신청', '대기', '조건 충족', '체결 완료']

interface ExchangeReservationTimelineProps {
  reservation: ExchangeReservation
  status: ReservationStatus
}

export function ExchangeReservationTimeline({
  reservation,
  status,
}: ExchangeReservationTimelineProps) {
  const currentStep = getCurrentStep(status)

  return (
    <div className="space-y-4">
      {timelineStepLabels.map((label, index) => {
        const state: TimelineState =
          status === 'completed'
            ? 'done'
            : index < currentStep
              ? 'done'
              : index === currentStep
                ? 'current'
                : 'upcoming'

        const isLast = index === timelineStepLabels.length - 1

        return (
          <div key={label} className="relative flex gap-3">
            <div className="flex w-5 flex-col items-center">
              <div
                className={cn(
                  'z-10 mt-0.5 flex h-5 w-5 items-center justify-center rounded-full border',
                  state === 'done' && 'border-primary bg-primary text-white',
                  state === 'current' && 'border-primary bg-card text-primary',
                  state === 'upcoming' &&
                    'border-border bg-muted text-muted-foreground',
                )}
              >
                {state === 'done' ? (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                ) : (
                  <span className="text-[10px] font-semibold">{index + 1}</span>
                )}
              </div>
              {!isLast ? (
                <div
                  className={cn(
                    'mt-1 h-8 w-px',
                    state === 'done' ? 'bg-primary/40' : 'bg-border',
                  )}
                />
              ) : null}
            </div>

            <div className="pb-3">
              <p
                className={cn(
                  'text-sm font-semibold',
                  state === 'upcoming'
                    ? 'text-muted-foreground'
                    : 'text-foreground',
                )}
              >
                {label}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {getTimelineDescription(reservation, index, status)}
              </p>
            </div>
          </div>
        )
      })}
    </div>
  )
}
