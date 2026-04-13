import { Users, X } from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerOverlay,
  DrawerTitle,
} from '@/components/ui/drawer'
import type { SettlementMember } from '@/features/groups/types/settlement'
import { cn } from '@/lib/utils'

interface ParticipantSelectSheetProps {
  open: boolean
  travelTitle: string
  selectedPaymentCount: number
  totalAmount: number
  members: SettlementMember[]
  selectedMemberIds: string[]
  canEdit?: boolean
  onToggleMember: (memberId: string) => void
  onOpenChange: (open: boolean) => void
  onSave: () => void
}

function formatKrw(amount: number) {
  return `${new Intl.NumberFormat('ko-KR').format(amount)} KRW`
}

export function ParticipantSelectSheet({
  open,
  travelTitle,
  selectedPaymentCount,
  totalAmount,
  members,
  selectedMemberIds,
  canEdit = true,
  onToggleMember,
  onOpenChange,
  onSave,
}: ParticipantSelectSheetProps) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerOverlay />
      <DrawerContent className="mx-auto max-w-md rounded-t-[2.5rem] bg-card px-5 pb-7 pt-4">
        <DrawerHeader className="relative mb-4 p-0 text-left">
          <DrawerTitle className="text-lg font-semibold text-foreground">
            인원을 설정해 주세요
          </DrawerTitle>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="absolute right-0 top-0 flex h-10 w-10 items-center justify-center rounded-full bg-muted/80 transition-transform active:scale-95"
            aria-label="닫기"
          >
            <X className="h-5 w-5 text-muted-foreground" />
          </button>
          <p className="mt-1 text-sm text-muted-foreground">
            선택한 결제내역에 함께한 인원을 지정하세요
          </p>
        </DrawerHeader>

        <section className="space-y-2 rounded-2xl bg-muted/25 p-4">
          <p className="text-sm font-semibold text-foreground">{travelTitle}</p>
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>선택 결제 {selectedPaymentCount}건</span>
            <span>{formatKrw(totalAmount)}</span>
          </div>
        </section>

        <section className="mt-4">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-sm font-semibold text-foreground">참여 인원</p>
            <p className="flex items-center gap-1 text-xs text-muted-foreground">
              <Users className="h-3.5 w-3.5" />
              {selectedMemberIds.length}명 선택됨
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {members.map((member) => {
              const isActive = selectedMemberIds.includes(member.id)

              return (
                <Button
                  key={member.id}
                  type="button"
                  variant={isActive ? 'default' : 'outline'}
                  disabled={!canEdit}
                  onClick={() => onToggleMember(member.id)}
                  className={cn(
                    'h-10 rounded-full px-4 text-sm',
                    !isActive && 'text-muted-foreground',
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

        <div className="mt-6 space-y-2">
          {canEdit ? (
            <Button
              type="button"
              onClick={onSave}
              disabled={selectedMemberIds.length === 0}
              className="h-12 w-full rounded-2xl text-base font-semibold"
            >
              저장
            </Button>
          ) : null}
          <Button
            type="button"
            variant="ghost"
            onClick={() => onOpenChange(false)}
            className="h-10 w-full rounded-xl"
          >
            취소
          </Button>
        </div>
      </DrawerContent>
    </Drawer>
  )
}
