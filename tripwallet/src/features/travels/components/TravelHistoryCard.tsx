import { Calendar, MapPin } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'

import { COUNTRY_CONFIG } from '../constants/countries'
import { TravelHistory } from '../types'
import {
  isCompletedAdjustmentStatus,
  isInProgressAdjustmentStatus,
} from '../utils/adjustmentStatus'

interface TravelHistoryCardProps {
  travel: TravelHistory
  onClick?: () => void
}

export function TravelHistoryCard({ travel, onClick }: TravelHistoryCardProps) {
  const isCompleted = isCompletedAdjustmentStatus(travel.adjustmentStatus)
  const isInProgress = isInProgressAdjustmentStatus(travel.adjustmentStatus)
  const config = COUNTRY_CONFIG[travel.country]

  const backgroundImage =
    config?.photo ??
    'https://images.unsplash.com/photo-1488646953014-85cb44e25828?q=80&w=600&auto=format&fit=crop'
  const currencySymbol = config?.currencySymbol || '?'
  const badgeClassName = isCompleted
    ? 'bg-primary/90 hover:bg-primary border-none text-[10px] font-black uppercase tracking-widest px-2.5 py-1'
    : isInProgress
      ? 'bg-sky-100/90 text-sky-700 hover:bg-sky-200 border-none text-[10px] font-black uppercase tracking-widest px-2.5 py-1'
      : 'bg-white/90 text-black hover:bg-white border-none text-[10px] font-black uppercase tracking-widest px-2.5 py-1'
  const badgeLabel = isCompleted ? '정산 완료' : isInProgress ? '정산 중' : '정산 전'

  const formatTravelPeriod = (startDate: string, endDate: string) => {
    const [sYear, sMonth, sDay] = startDate.split('-')
    const [eYear, eMonth, eDay] = endDate.split('-')

    if (sYear === eYear) {
      if (sMonth === eMonth) {
        return `${sYear}.${sMonth}.${sDay} - ${eDay}`
      }

      return `${sYear}.${sMonth}.${sDay} - ${eMonth}.${eDay}`
    }

    return `${sYear}.${sMonth}.${sDay} - ${eYear}.${eMonth}.${eDay}`
  }

  return (
    <Card
      onClick={onClick}
      className="group relative h-52 cursor-pointer overflow-hidden border-none p-0 shadow-xl shadow-black/5 transition-all duration-300 hover:shadow-primary/10 active:scale-[0.98]"
    >
      <div
        className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
        style={{ backgroundImage: `url(${backgroundImage})` }}
      />
      <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/40 to-black/20" />

      <div className="relative flex h-full flex-col justify-between p-6 text-white">
        <div className="flex items-start justify-between">
          <Badge className={badgeClassName}>{badgeLabel}</Badge>

          <div className="flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 backdrop-blur-md">
            <MapPin className="h-3 w-3 text-white/70" />
            <span className="text-[10px] font-black uppercase tracking-tight">{travel.country}</span>
          </div>
        </div>

        <div className="animate-in fade-in slide-in-from-bottom-2 flex items-end justify-between duration-500">
          <div>
            <h3 className="mb-1.5 text-2xl font-black tracking-tight transition-transform duration-300 group-hover:translate-x-1">
              {travel.name}
            </h3>

            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2 text-[11px] font-bold text-white/80">
                <Calendar className="h-3.5 w-3.5 opacity-70" />
                <span>{formatTravelPeriod(travel.startDate, travel.endDate)}</span>
              </div>
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-white/60">
                <span className="rounded bg-white/20 px-1.5 py-0.5 uppercase">{travel.currency}</span>
                <span>{travel.country} 여행</span>
              </div>
            </div>
          </div>

          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/30 bg-white/10 text-xl font-black shadow-2xl backdrop-blur-xl transition-all duration-500 group-hover:scale-110 group-hover:border-primary group-hover:bg-primary">
            {currencySymbol}
          </div>
        </div>
      </div>
    </Card>
  )
}
