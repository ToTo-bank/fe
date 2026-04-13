import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty'
import { Input } from '@/components/ui/input'
import { ItemGroup, ItemSeparator } from '@/components/ui/item'
import type {
  GroupCardDailyUsageSection,
  GroupCardTransaction,
} from '@/features/groups/types/cardManagement'
import { ReceiptText } from 'lucide-react'
import { CardUsageHistoryItem } from './CardUsageHistoryItem'

interface CardDailyUsageSectionProps {
  sections: GroupCardDailyUsageSection[]
  startDate: string
  endDate: string
  today: string
  onStartDateChange: (value: string) => void
  onEndDateChange: (value: string) => void
  onSearch: () => void
  canSearch: boolean
  onResetFilter: () => void
  onTransactionClick: (transaction: GroupCardTransaction) => void
}

function formatCurrency(amount: number, currency: string): string {
  return `${new Intl.NumberFormat('ko-KR').format(amount)} ${currency}`
}

export function CardDailyUsageSection({
  sections,
  startDate,
  endDate,
  today,
  onStartDateChange,
  onEndDateChange,
  onSearch,
  canSearch,
  onResetFilter,
  onTransactionClick,
}: CardDailyUsageSectionProps) {
  return (
    <section aria-label="카드 일별 이용내역">
      <Card className="rounded-3xl border-border/60 py-0 shadow-sm">
        <CardContent className="p-5">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-base font-bold text-foreground">일별 이용내역</h3>
            <Button
              type="button"
              variant="ghost"
              onClick={onResetFilter}
              className="h-8 rounded-lg px-2 text-xs font-semibold text-muted-foreground"
            >
              초기화
            </Button>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label
                htmlFor="card-usage-start-date"
                className="text-xs font-medium text-muted-foreground"
              >
                시작일
              </label>
              <Input
                id="card-usage-start-date"
                type="date"
                value={startDate}
                max={endDate || today}
                onChange={(event) => onStartDateChange(event.target.value)}
                className="h-9 rounded-lg bg-muted/20 px-2 text-xs"
                aria-label="이용내역 시작일"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="card-usage-end-date"
                className="text-xs font-medium text-muted-foreground"
              >
                종료일
              </label>
              <Input
                id="card-usage-end-date"
                type="date"
                value={endDate}
                min={startDate || undefined}
                max={today}
                onChange={(event) => onEndDateChange(event.target.value)}
                className="h-9 rounded-lg bg-muted/20 px-2 text-xs"
                aria-label="이용내역 종료일"
              />
            </div>
          </div>

          <Button
            type="button"
            onClick={onSearch}
            disabled={!canSearch}
            className="mt-3 h-9 w-full rounded-lg text-sm font-semibold"
          >
            조회
          </Button>

          {sections.length === 0 ? (
            <Empty className="mt-4 rounded-2xl border border-dashed border-border/70 bg-muted/20 py-8">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <ReceiptText className="size-5" />
                </EmptyMedia>
                <EmptyTitle className="text-base">해당 기간 이용내역이 없어요</EmptyTitle>
                <EmptyDescription className="text-xs">
                  기간을 조정하거나 초기화하면 다른 내역을 볼 수 있어요
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <div className="mt-4 space-y-5">
              {sections.map((section) => (
                <article key={section.dateKey} className="rounded-2xl bg-muted/20 p-4">
                  <header className="flex items-center justify-between gap-2 border-b border-border/60 pb-3">
                    <p className="text-sm font-semibold text-foreground">{section.dateLabel}</p>
                    <p className="text-sm font-bold text-foreground">
                      {formatCurrency(section.totalAmount, section.currency)}
                    </p>
                  </header>

                  <ItemGroup className="mt-1">
                    {section.transactions.map((transaction, index) => (
                      <div key={transaction.transactionId}>
                        <CardUsageHistoryItem
                          transaction={transaction}
                          onClick={onTransactionClick}
                        />
                        {index < section.transactions.length - 1 ? (
                          <ItemSeparator className="bg-border/70" />
                        ) : null}
                      </div>
                    ))}
                  </ItemGroup>
                </article>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </section>
  )
}
