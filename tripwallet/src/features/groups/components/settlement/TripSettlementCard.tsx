import { CalendarDays, MapPin } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import type { TripStatus } from '@/features/groups/types/settlement'
import { cn } from '@/lib/utils'

interface TripSettlementCardProps {
  title: string
  destination: string
  startDate: string
  endDate: string
  status: TripStatus
  isActionEnabled: boolean
  onSelect: () => void
}

const statusMeta: Record<
  TripStatus,
  { label: string; variant: 'default' | 'secondary' | 'outline' }
> = {
  upcoming: { label: '예정', variant: 'outline' },
  ongoing: { label: '진행중', variant: 'secondary' },
  ended: { label: '종료됨', variant: 'default' },
  settled: { label: '정산완료', variant: 'outline' },
}

function formatDateRange(startDate: string, endDate: string) {
  const start = new Date(startDate)
  const end = new Date(endDate)

  return `${start.getFullYear()}.${String(start.getMonth() + 1).padStart(2, '0')}.${String(start.getDate()).padStart(2, '0')} ~ ${String(end.getMonth() + 1).padStart(2, '0')}.${String(end.getDate()).padStart(2, '0')}`
}

export function TripSettlementCard({
  title,
  destination,
  startDate,
  endDate,
  status,
  isActionEnabled,
  onSelect,
}: TripSettlementCardProps) {
  const statusInfo = statusMeta[status]

  return (
    <Card
      className={cn(
        'rounded-2xl border-border/60 py-0 shadow-sm',
        !isActionEnabled && 'opacity-75',
      )}
    >
      <CardContent className="space-y-4 p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-lg font-bold text-foreground">{title}</p>
            <div className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
              <MapPin className="h-3.5 w-3.5" />
              <span>{destination}</span>
            </div>
          </div>
          <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>
        </div>

        <div className="rounded-xl bg-muted/30 px-3 py-2">
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <CalendarDays className="h-3.5 w-3.5" />
            <span>{formatDateRange(startDate, endDate)}</span>
          </p>
        </div>

        <div className="space-y-2">
          {!isActionEnabled ? (
            <p className="text-xs font-medium text-muted-foreground">
              여행 종료 후 정산할 수 있어요
            </p>
          ) : null}
          <Button
            type="button"
            onClick={onSelect}
            disabled={!isActionEnabled}
            className="h-11 w-full rounded-xl font-semibold"
          >
            {status === 'settled' ? '정산 다시 확인' : '이 여행으로 정산 시작'}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
