import { CheckCircle2 } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import type { SettlementSummary } from '@/features/groups/types/settlement'

interface SettlementCompleteCardProps {
  summary: SettlementSummary
  onConfirm: () => void
}

function formatKrw(amount: number) {
  return `${new Intl.NumberFormat('ko-KR').format(amount)} KRW`
}

export function SettlementCompleteCard({
  summary,
  onConfirm,
}: SettlementCompleteCardProps) {
  return (
    <Card className="rounded-3xl border-border/60 py-0 shadow-sm">
      <CardContent className="space-y-5 p-6">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <CheckCircle2 className="h-7 w-7" />
        </div>

        <div className="text-center">
          <p className="text-xl font-bold text-foreground">
            정산 인원 설정이 저장되었어요
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            저장된 내역은 결제건별 상세에서 언제든 수정할 수 있어요.
          </p>
        </div>

        <div className="space-y-2 rounded-2xl bg-muted/25 p-4 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">여행명</span>
            <span className="font-semibold text-foreground">{summary.tripTitle}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">선택 결제건</span>
            <span className="font-semibold text-foreground">{summary.selectedCount}건</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">정산 대상 총액</span>
            <span className="font-semibold text-foreground">{formatKrw(summary.totalAmount)}</span>
          </div>
        </div>

        <Button
          type="button"
          onClick={onConfirm}
          className="h-12 w-full rounded-2xl text-base font-bold"
        >
          정산 목록으로 돌아가기
        </Button>
      </CardContent>
    </Card>
  )
}
