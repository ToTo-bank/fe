import { X } from "lucide-react";

import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerOverlay,
  DrawerTitle,
} from "@/components/ui/drawer";
import type { GroupCardTransaction } from "@/features/groups/types/cardManagement";

interface CardUsageDetailViewProps {
  transaction: GroupCardTransaction | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function formatAmount(amount: number, currency: string): string {
  return `${new Intl.NumberFormat("ko-KR").format(amount)} ${currency}`;
}

function formatDateTime(dateTime: string): string {
  return new Intl.DateTimeFormat("ko-KR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(dateTime));
}

function getStatusLabel(status: GroupCardTransaction["status"]): string {
  return status === "CANCELED" ? "취소" : "승인";
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="text-right text-sm font-semibold text-foreground">{value}</dd>
    </div>
  );
}

export function CardUsageDetailView({
  transaction,
  open,
  onOpenChange,
}: CardUsageDetailViewProps) {
  if (!transaction) {
    return null;
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerOverlay />
      <DrawerContent className="mx-auto max-w-md rounded-t-[2.5rem] bg-card px-5 pb-10 pt-4">
        <DrawerHeader className="relative mb-6 flex items-center justify-center p-0">
          <DrawerTitle className="text-lg font-bold text-foreground">결제 내역 상세</DrawerTitle>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="absolute right-0 top-0 flex h-10 w-10 items-center justify-center rounded-full bg-muted/80 transition-transform active:scale-95"
            aria-label="결제 내역 닫기"
          >
            <X className="h-5 w-5 text-muted-foreground" />
          </button>
        </DrawerHeader>

        <section className="rounded-2xl bg-muted/20 p-5 text-center">
          <p className="text-sm font-medium text-muted-foreground">{transaction.merchantName}</p>
          <p className="mt-2 text-2xl font-bold text-foreground">
            {formatAmount(transaction.amount, transaction.currency)}
          </p>
          <p className="mt-1 text-sm font-semibold text-primary">
            상태: {getStatusLabel(transaction.status)}
          </p>
        </section>

        <section className="mt-4 rounded-2xl border border-border/60 px-4">
          <dl>
            <DetailRow label="거래 일시" value={formatDateTime(transaction.approvedAt)} />
            <DetailRow label="카테고리" value={transaction.category} />
            <DetailRow label="거래 ID" value={transaction.transactionId} />
          </dl>
        </section>
      </DrawerContent>
    </Drawer>
  );
}
