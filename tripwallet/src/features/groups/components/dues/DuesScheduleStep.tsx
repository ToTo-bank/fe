import { Card, CardContent } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

export type DuesCycle = `day_${number}`

export function getDuesCycleLabel(cycle: DuesCycle) {
  const day = Number(cycle.replace('day_', ''))
  return `${day}일`
}

export const DUES_CYCLE_OPTIONS: Array<{ value: DuesCycle; label: string }> = [
  ...Array.from({ length: 30 }, (_, index) => {
    const day = index + 1
    return {
      value: `day_${day}` as DuesCycle,
      label: `${day}일`,
    }
  }),
]

interface DuesScheduleStepProps {
  cycle: DuesCycle
  onCycleChange: (value: DuesCycle) => void
  startMessage: string
  amountDisplay: string
}

export function DuesScheduleStep({
  cycle,
  onCycleChange,
  startMessage,
  amountDisplay,
}: DuesScheduleStepProps) {
  return (
    <section aria-labelledby="dues-schedule-title" className="space-y-6">
      <div className="space-y-2">
        <h2 id="dues-schedule-title" className="text-2xl font-bold text-foreground">
          회비를 어떻게 모을까요?
        </h2>
      </div>

      <Card className="rounded-3xl border-border/60 py-0 shadow-sm">
        <CardContent className="space-y-5 p-5">
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">주기</p>
            <Select value={cycle} onValueChange={(value) => onCycleChange(value as DuesCycle)}>
              <SelectTrigger className="h-12 w-full rounded-2xl border-border/70 bg-background text-sm font-semibold">
                <SelectValue aria-label="회비 주기 선택" />
              </SelectTrigger>
              <SelectContent>
                {DUES_CYCLE_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <p className="rounded-2xl bg-muted/35 px-4 py-3 text-sm text-muted-foreground">
            {startMessage}
          </p>

          <div className="h-px bg-border/60" aria-hidden="true" />

          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-muted-foreground">금액</span>
            <strong className="text-lg font-bold text-foreground">{amountDisplay} 원</strong>
          </div>
        </CardContent>
      </Card>
    </section>
  )
}
