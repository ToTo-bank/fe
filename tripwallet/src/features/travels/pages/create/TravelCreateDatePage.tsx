import React, { useState, useEffect } from 'react'
import { ChevronLeft, Calendar as CalendarIcon } from 'lucide-react'
import { useNavigate, useParams } from 'react-router-dom'
import { format, differenceInDays } from 'date-fns'
import { ko } from 'date-fns/locale'

import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { ROUTES } from '@/utils/constants/routes'
import { useTravelCreateStore } from '../../stores/useTravelCreateStore'
import { TravelBottomButton } from '../../components/TravelBottomButton'
import { Calendar } from '@/components/ui/calendar'
import type { DateRange } from 'react-day-picker'

export function TravelCreateDatePage() {
  const navigate = useNavigate()
  const { groupId } = useParams<{ groupId: string }>()
  const { startDate, endDate, setDates } = useTravelCreateStore()

  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: startDate || undefined,
    to: endDate || undefined,
  })

  // Format helper
  const formatDateRangeText = () => {
    if (!dateRange?.from) return '일정을 선택해 주세요'
    const fromStr = format(dateRange.from, 'M월 d일')
    if (!dateRange.to) return `${fromStr} ~`
    const toStr = format(dateRange.to, 'M월 d일')
    return `${fromStr} ~ ${toStr}`
  }

  const getDaysCount = () => {
    if (!dateRange?.from || !dateRange?.to) return 0
    return differenceInDays(dateRange.to, dateRange.from) + 1
  }

  const handleNext = () => {
    if (groupId && dateRange?.from && dateRange?.to) {
      setDates(dateRange.from, dateRange.to)
      navigate(ROUTES.travelCreateSummary(groupId))
    }
  }

  useEffect(() => {
    document.getElementById('main-scroll-area')?.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  return (
    <>
      <div className="flex flex-col min-h-full bg-background px-6 pt-6 pb-44 animate-in fade-in slide-in-from-right-4 duration-500">
        <header className="flex items-center mb-6">
          <button
            onClick={() => navigate(-1)}
            className="mr-3 p-2 -ml-2 rounded-full hover:bg-muted transition-colors outline-none"
          >
            <ChevronLeft className="h-6 w-6 text-foreground" />
          </button>
          <h1 className="text-lg font-bold">여행 등록</h1>
        </header>

        <main className="flex-1 flex flex-col">
          <div className="mb-6">
            <h2 className="text-2xl font-bold leading-tight mb-2">여행 기간을 선택해 주세요</h2>
            <p className="text-muted-foreground">두 번 클릭하여 시작일을 변경할 수 있습니다</p>
          </div>

          <div className="rounded-[2.5rem] border border-border/50 bg-card p-6 shadow-xl shadow-black/5 mb-6 overflow-hidden">
            <Calendar
              mode="range"
              selected={dateRange}
              onSelect={setDateRange}
              locale={ko}
              disabled={{ before: new Date() }}
              initialFocus
              className="w-full flex justify-center"
              classNames={{
                root: "w-full flex flex-col items-center rounded-3xl",
                months: "w-full",
                month_caption: "flex justify-center relative items-center h-10 mb-4",
                caption_label: "text-lg font-bold text-foreground",
                nav: "flex items-center justify-between w-full inset-x-0 z-10",
                button_previous: cn(
                  "flex justify-center items-center h-10 w-10 bg-muted/30 hover:bg-muted text-foreground p-0 rounded-full transition-colors"
                ),
                button_next: cn(
                  "flex justify-center items-center h-10 w-10 bg-muted/30 hover:bg-muted text-foreground p-0 rounded-full transition-colors"
                ),
                month_grid: "w-full border-collapse",
                weekdays: "grid grid-cols-7 mb-4 px-2",
                weekday: "text-muted-foreground font-semibold text-xs flex-1 text-center",
                week: "grid grid-cols-7 w-full mt-2 px-1",
                day: "h-full w-full flex items-center justify-center text-sm font-medium transition-all relative hover:bg-muted",
                day_today: "font-bold text-primary ring-2 ring-primary/20 rounded-full",
                day_selected: "bg-primary text-primary-foreground rouded-full",
                day_range_start: "bg-primary text-primary-foreground rounded-full",
                day_range_end: "bg-primary text-primary-foreground rounded-full",
                day_range_middle: "bg-primary/15 text-primary rounded-full",
                day_outside: "text-muted-foreground/30 opacity-40",
                day_disabled: "text-muted-foreground/30",
              }}
            />
          </div>

          <div className="flex items-center justify-between p-5 rounded-2xl border bg-card">
            <div>
              <h3 className="font-bold text-lg mb-1">{formatDateRangeText()}</h3>
              <p className="text-xs text-muted-foreground text-left">
                {getDaysCount() > 0 ? `총 ${getDaysCount()}일간의 여정` : '여행 기간을 지정해주세요'}
              </p>
            </div>
            <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-primary">
              <CalendarIcon className="h-6 w-6" />
            </div>
          </div>
        </main>
      </div>

      <TravelBottomButton>
        <Button
          onClick={handleNext}
          disabled={!dateRange?.from || !dateRange?.to}
          className="w-full h-14 rounded-2xl bg-primary hover:bg-primary/90 text-lg font-bold shadow-lg shadow-primary/20 disabled:opacity-50"
        >
          다음
        </Button>
      </TravelBottomButton>
    </>
  )
}