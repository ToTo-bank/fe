import { Banknote, CircleDollarSign, Languages, Landmark } from 'lucide-react'

import { Card, CardContent } from '@/components/ui/card'
import type { GroupCardBenefitItem as GroupCardBenefit } from '@/features/groups/types/card'

const benefitIcons = {
  autoTopup: CircleDollarSign,
  currency: Languages,
  fee: Banknote,
  atm: Landmark,
} as const

interface GroupCardBenefitItemProps {
  item: GroupCardBenefit
}

export function GroupCardBenefitItem({ item }: GroupCardBenefitItemProps) {
  const Icon = benefitIcons[item.icon]

  return (
    <Card className="h-32 rounded-3xl border-border/60 py-0 shadow-sm">
      <CardContent className="flex h-full flex-col gap-3 p-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Icon className="h-5 w-5" />
        </div>
        <p className="text-sm font-semibold leading-snug text-foreground">{item.title}</p>
      </CardContent>
    </Card>
  )
}
