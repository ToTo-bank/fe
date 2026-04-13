import { Input } from '@/components/ui/input'

interface DuesAmountStepProps {
  amountDisplay: string
  onAmountChange: (value: string) => void
}

export function DuesAmountStep({ amountDisplay, onAmountChange }: DuesAmountStepProps) {
  return (
    <section aria-labelledby="dues-amount-title" className="space-y-6">
      <div className="space-y-2">
        <h2 id="dues-amount-title" className="text-2xl font-bold text-foreground">
          한 사람 당 얼마를 모을까요?
        </h2>
      </div>

      <div className="flex items-center gap-2 rounded-2xl border border-border/70 bg-card px-4 py-3 shadow-sm">
        <span className="text-base font-semibold text-muted-foreground">금액</span>
        <Input
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          autoComplete="off"
          autoFocus
          placeholder="0"
          value={amountDisplay}
          onChange={(event) => onAmountChange(event.target.value)}
          className="h-11 flex-1 border-none bg-transparent px-0 text-right text-xl font-bold shadow-none focus-visible:ring-0"
          aria-label="회비 금액"
        />
        <span className="text-base font-semibold text-foreground">원</span>
      </div>
    </section>
  )
}
