import { MapPin, Users, X } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerOverlay,
  DrawerTitle,
} from '@/components/ui/drawer'
import type {
  SettlementMember,
  SettlementPayment,
} from '@/features/groups/types/settlement'
import { cn } from '@/lib/utils'

interface PaymentDetailSheetProps {
  open: boolean
  payment: SettlementPayment | null
  members: SettlementMember[]
  selectedMemberIds: string[]
  canEdit?: boolean
  onToggleMember: (memberId: string) => void
  onOpenChange: (open: boolean) => void
  onSave: () => void
}

function formatDateTime(dateText: string) {
  return new Intl.DateTimeFormat('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date(dateText))
}

function formatCurrency(amount: number, currency: string) {
  return `${new Intl.NumberFormat('ko-KR').format(amount)} ${currency}`
}

function formatKrw(amount: number) {
  return `${new Intl.NumberFormat('ko-KR').format(amount)} KRW`
}

export function PaymentDetailSheet({
  open,
  payment,
  members,
  selectedMemberIds,
  canEdit = true,
  onToggleMember,
  onOpenChange,
  onSave,
}: PaymentDetailSheetProps) {
  if (!payment) {
    return null
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerOverlay />
      <DrawerContent className="mx-auto max-w-md rounded-t-[2.5rem] border-t border-border/50 bg-gradient-to-b from-white via-white to-background px-5 pb-7 pt-4">
        <DrawerHeader className="relative mb-4 p-0 text-left">
          <DrawerTitle className="text-lg font-semibold text-foreground">결제 상세</DrawerTitle>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="absolute right-0 top-0 flex h-10 w-10 items-center justify-center rounded-full border border-border/60 bg-white/90 shadow-sm backdrop-blur transition-transform active:scale-95"
            aria-label="닫기"
          >
            <X className="h-5 w-5 text-muted-foreground" />
          </button>
        </DrawerHeader>

        <section className="space-y-2 rounded-2xl border border-primary/10 bg-gradient-to-br from-secondary/70 via-white to-background p-4 shadow-sm">
          <p className="text-base font-semibold text-foreground">{payment.merchantName}</p>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="rounded-full border border-primary/10 bg-white/85 px-2.5 py-1 text-foreground">
              {payment.countryCode} · {payment.currency}
            </Badge>
            <p className="text-xs text-muted-foreground">{formatDateTime(payment.paidAt)}</p>
          </div>
          <div className="pt-1">
              {formatCurrency(payment.foreignAmount, payment.currency)}
            <p className="text-sm text-muted-foreground">
              원화 환산 {formatKrw(payment.krwAmount)}
            </p>
          </div>
        </section>

        <section className="mt-4 rounded-2xl border border-border/60 bg-white/75 px-4 py-3 shadow-sm backdrop-blur-sm">
          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <MapPin className="h-4 w-4" />
            <span>{payment.address}</span>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            메모: {payment.memo ?? '없음'}
          </p>
        </section>

        <section className="mt-4 rounded-2xl border border-border/50 bg-white/70 px-4 py-4 shadow-sm backdrop-blur-sm">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-sm font-semibold text-foreground">정산 인원</p>
            <p className="flex items-center gap-1 text-xs text-muted-foreground">
              <Users className="h-3.5 w-3.5" />
              {selectedMemberIds.length}명 선택됨
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {members.map((member) => {
              const isSelected = selectedMemberIds.includes(member.id)

              return (
                <Button
                  key={member.id}
                  type="button"
                  variant={isSelected ? 'default' : 'outline'}
                  disabled={!canEdit}
                  onClick={() => onToggleMember(member.id)}
                  className={cn(
                    'h-10 rounded-full px-4 text-sm shadow-sm',
                    isSelected
                      ? 'border-primary/20 bg-primary text-primary-foreground'
                      : 'border-border/70 bg-white/80 text-muted-foreground hover:bg-secondary/70',
                  )}
                >
                  {member.name}
                </Button>
              )
            })}
          </div>

          {!canEdit ? (
            <p className="mt-3 text-sm text-muted-foreground">
              모임장이 아닌 사람은 정산자를 조정할 수 없습니다.
            </p>
          ) : null}
        </section>

        {canEdit ? (
          <Button
            type="button"
            onClick={onSave}
            disabled={selectedMemberIds.length === 0}
            className="mt-6 h-12 w-full rounded-2xl text-base font-semibold"
          >
            정산자 저장
          </Button>
        ) : null}
      </DrawerContent>
    </Drawer>
  )
}
