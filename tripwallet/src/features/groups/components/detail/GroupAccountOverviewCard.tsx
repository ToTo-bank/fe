import { ArrowLeftRight, Copy, CreditCard } from "lucide-react";

import "flag-icons/css/flag-icons.min.css";

import type { AccountCurrency } from "@/features/groups/types";

interface GroupAccountOverviewCardProps {
  accountNumber: string;
  currencies: AccountCurrency[];
  copied: boolean;
  onCopy: () => void;
  onCardClick?: () => void;
  onCardButtonClick?: () => void;
  onExchangeButtonClick: () => void;
}

export function GroupAccountOverviewCard({ accountNumber, currencies, copied, onCopy, onCardClick, onCardButtonClick, onExchangeButtonClick }: GroupAccountOverviewCardProps) {
  return (
    <section onClick={onCardClick} className="overflow-hidden rounded-3xl border border-border/50 bg-card p-5 shadow-xl shadow-black/5 transition-transform active:scale-[0.99]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-muted-foreground">모임 통장</p>
          <div className="mt-1 flex items-center gap-2">
            <p className="text-xl font-bold text-foreground">{accountNumber}</p>
            <button
              onClick={(event) => {
                event.stopPropagation();
                onCopy();
              }}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-muted/50 text-muted-foreground transition-transform active:scale-95"
              aria-label="계좌번호 복사"
            >
              <Copy className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-2 text-xs font-medium text-primary">{copied ? "복사됨" : "모임원에게 바로 공유할 수 있어요"}</p>
        </div>

        <div className="flex flex-col gap-2">
          <button
            onClick={(event) => {
              event.stopPropagation();
              onCardButtonClick?.();
            }}
            className="flex min-w-23 items-center gap-2 rounded-2xl border border-[#D7E7FF] bg-[#F3F8FF] px-2.5 py-2 text-left text-[#245FD6] shadow-sm transition-all hover:bg-[#EAF3FF] active:scale-[0.98]"
            aria-label="모임 카드 화면으로 이동"
          >
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white shadow-[inset_0_0_0_1px_rgba(191,219,254,0.8)]">
              <CreditCard className="h-3.5 w-3.5" />
            </span>
            <span className="text-xs font-semibold leading-none">카드</span>
          </button>
          <button
            onClick={(event) => {
              event.stopPropagation();
              onExchangeButtonClick();
            }}
            className="flex min-w-23 items-center gap-2 rounded-2xl border border-[#D7E7FF] bg-white px-2.5 py-2 text-left text-[#245FD6] shadow-sm transition-all hover:bg-[#F8FBFF] active:scale-[0.98]"
          >
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#EEF5FF]">
              <ArrowLeftRight className="h-3.5 w-3.5" />
            </span>
            <span className="text-xs font-semibold leading-none">환전</span>
          </button>
        </div>
      </div>

      <div className="mt-5 space-y-3">
        {currencies.map((currency) => (
          <button key={currency.code} className="flex w-full items-center justify-between rounded-2xl bg-muted/30 px-4 py-4 text-left transition-all hover:bg-muted/50 active:scale-[0.99]">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-card ring-1 ring-border/60">
                <span className={`fi fis fi-${currency.flag.toLowerCase()} block h-full w-full`} aria-label={`${currency.code} flag`} />
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-foreground">
                  {currency.name} <span className="text-muted-foreground">{currency.code}</span>
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-3">
              <div className="text-right">
                <p className="text-lg font-bold text-foreground">{currency.amount} {currency.code}</p>
              </div>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
