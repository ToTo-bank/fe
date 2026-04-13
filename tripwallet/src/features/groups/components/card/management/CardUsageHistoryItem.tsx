import { ChevronRight } from 'lucide-react'

import {
  Item,
  ItemContent,
  ItemDescription,
  ItemHeader,
  ItemTitle,
} from '@/components/ui/item'
import { cn } from '@/lib/utils'
import type { GroupCardTransaction } from '@/features/groups/types/cardManagement'

interface CardUsageHistoryItemProps {
  transaction: GroupCardTransaction
  onClick: (transaction: GroupCardTransaction) => void
}

function formatCurrency(amount: number, currency: string): string {
  return `${new Intl.NumberFormat('ko-KR').format(amount)} ${currency}`
}

function formatTime(dateTime: string): string {
  return new Intl.DateTimeFormat('ko-KR', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date(dateTime))
}

export function CardUsageHistoryItem({
  transaction,
  onClick,
}: CardUsageHistoryItemProps) {
  const isCanceled = transaction.status === 'CANCELED'
  const statusLabel = isCanceled ? '취소' : '승인'

  return (
    <Item asChild variant="default" size="sm" className="rounded-none px-0 py-3">
      <button
        type="button"
        onClick={() => onClick(transaction)}
        className="w-full text-left"
        aria-label={`${transaction.merchantName} 이용내역 상세 보기`}
      >
        <ItemContent>
          <ItemHeader className="items-start">
            <div>
              <ItemTitle className="text-sm">{transaction.merchantName}</ItemTitle>
              <ItemDescription className="mt-0.5 line-clamp-1 text-xs">
                {transaction.category} · {formatTime(transaction.approvedAt)}
              </ItemDescription>
            </div>

            <div className="flex items-center gap-2">
              <div className="text-right">
                <p
                  className={cn(
                    'text-sm font-semibold',
                    isCanceled ? 'text-muted-foreground line-through' : 'text-foreground',
                  )}
                >
                  {formatCurrency(transaction.amount, transaction.currency)}
                </p>
                <p
                  className={cn(
                    'text-[11px] font-medium',
                    isCanceled ? 'text-destructive' : 'text-primary',
                  )}
                >
                  {statusLabel}
                </p>
              </div>
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </div>
          </ItemHeader>
        </ItemContent>
      </button>
    </Item>
  )
}
