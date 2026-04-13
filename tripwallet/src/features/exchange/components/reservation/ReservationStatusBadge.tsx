import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { reservationStatusLabelMap } from '@/features/exchange/constants/reservationUi'
import type { ReservationStatus } from '@/features/exchange/types'

const statusClassMap: Record<ReservationStatus, string> = {
  active: 'bg-primary/15 text-primary border-transparent',
  completed: 'bg-emerald-100 text-emerald-700 border-transparent',
  cancelled: 'bg-muted text-muted-foreground border-transparent',
  expired: 'bg-amber-100 text-amber-700 border-transparent',
  failed: 'bg-destructive/10 text-destructive border-transparent',
}

interface ReservationStatusBadgeProps {
  status: ReservationStatus
  className?: string
}

export function ReservationStatusBadge({
  status,
  className,
}: ReservationStatusBadgeProps) {
  return (
    <Badge className={cn(statusClassMap[status], className)}>
      {reservationStatusLabelMap[status]}
    </Badge>
  )
}

