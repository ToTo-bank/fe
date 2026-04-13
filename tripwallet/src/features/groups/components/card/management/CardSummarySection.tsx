import { CreditCard, Eye, EyeOff } from 'lucide-react'

import { Button } from '@/components/ui/button'
import type { GroupManagedCard } from '@/features/groups/types/cardManagement'

interface CardSummarySectionProps {
  card: GroupManagedCard
  isCardNumberVisible: boolean
  onToggleVisibility: () => void
}

export function CardSummarySection({
  card,
  isCardNumberVisible,
  onToggleVisibility,
}: CardSummarySectionProps) {
  return (
    <section aria-label="카드 요약">
      <div className="rounded-3xl bg-gradient-to-br from-[#DBEAFE] to-[#BFDBFE] p-5 shadow-sm">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold text-[#2563EB]">GROUP CARD</p>
            <h2 className="mt-1 text-lg font-bold text-foreground">{card.cardName}</h2>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/80 text-[#2563EB]">
            <CreditCard className="h-5 w-5" />
          </div>
        </div>

        <div className="mt-5">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs font-medium text-[#2563EB]">카드 번호</p>
            <Button
              type="button"
              variant="outline"
              onClick={onToggleVisibility}
              className="h-8 rounded-lg border-white/80 bg-white/80 px-2.5 text-[11px] font-semibold text-[#1D4ED8] hover:bg-white"
              aria-label={isCardNumberVisible ? '카드 번호 숨기기' : '카드 번호 보기'}
            >
              {isCardNumberVisible ? (
                <EyeOff className="h-3.5 w-3.5" />
              ) : (
                <Eye className="h-3.5 w-3.5" />
              )}
              {isCardNumberVisible ? '숨기기' : '보기'}
            </Button>
          </div>
          <p className="mt-2 text-base font-semibold tracking-wide text-foreground">
            {isCardNumberVisible ? card.fullCardNumber : card.maskedCardNumber}
          </p>
        </div>
      </div>
    </section>
  )
}
