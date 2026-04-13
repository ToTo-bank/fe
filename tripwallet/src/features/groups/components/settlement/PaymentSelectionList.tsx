import { CheckSquare, Square } from "lucide-react";
import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { PaymentSelectionItem } from "@/features/groups/components/settlement/PaymentSelectionItem";
import type { SettlementMember, SettlementPayment } from "@/features/groups/types/settlement";

interface PaymentSelectionListProps {
  payments: SettlementPayment[];
  selectedPaymentIds: string[];
  paymentParticipantsMap: Record<string, string[]>;
  members: SettlementMember[];
  canEdit?: boolean
  onClearSelection?: () => void;
  onToggleSelect: (paymentId: string, checked: boolean) => void;
  onOpenDetail: (paymentId: string) => void;
}

function toDateKey(input: string | Date) {
  const date = input instanceof Date ? input : new Date(input);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function PaymentSelectionList({
  payments,
  selectedPaymentIds,
  paymentParticipantsMap,
  members,
  canEdit = true,
  onClearSelection,
  onToggleSelect,
  onOpenDetail,
}: PaymentSelectionListProps) {
  const [selectedDateKey, setSelectedDateKey] = useState<string | null>(null);
  const memberNameMap = useMemo(
    () =>
      Object.fromEntries(
        members.flatMap((member) =>
          member.userId
            ? [
              [member.id, member.name],
              [member.userId, member.name],
            ]
            : [[member.id, member.name]],
        ),
      ),
    [members],
  );

  const sortedPayments = useMemo(
    () => [...payments].sort((left, right) => new Date(right.paidAt).getTime() - new Date(left.paidAt).getTime()),
    [payments],
  );

  const groupedPayments = useMemo(() => {
    const grouped = new Map<string, SettlementPayment[]>();

    sortedPayments.forEach((payment) => {
      const key = toDateKey(payment.paidAt);
      const current = grouped.get(key) ?? [];
      current.push(payment);
      grouped.set(key, current);
    });

    return Array.from(grouped.entries()).map(([dateKey, items]) => ({
      dateKey,
      items,
    }));
  }, [sortedPayments]);

  const weekSummary = useMemo(() => {
    if (!sortedPayments.length) {
      return [];
    }

    const weekDayLabels = ["일", "월", "화", "수", "목", "금", "토"];
    const latestDate = new Date(sortedPayments[0].paidAt);
    const start = new Date(latestDate.getFullYear(), latestDate.getMonth(), latestDate.getDate());
    start.setDate(start.getDate() - start.getDay());

    return Array.from({ length: 7 }).map((_, index) => {
      const current = new Date(start);
      current.setDate(start.getDate() + index);
      const key = toDateKey(current);
      const total = sortedPayments
        .filter((payment) => toDateKey(payment.paidAt) === key)
        .reduce((sum, payment) => sum + payment.krwAmount, 0);

      return {
        key,
        weekLabel: weekDayLabels[index],
        day: current.getDate(),
        total,
      };
    });
  }, [sortedPayments]);

  const filteredSections = useMemo(() => {
    if (!selectedDateKey) {
      return groupedPayments;
    }

    return groupedPayments.filter((section) => section.dateKey === selectedDateKey);
  }, [groupedPayments, selectedDateKey]);

  const visiblePaymentIds = useMemo(
    () => filteredSections.flatMap((section) => section.items.map((payment) => payment.id)),
    [filteredSections],
  );

  const isAllSelected = useMemo(
    () => visiblePaymentIds.length > 0 && visiblePaymentIds.every((paymentId) => selectedPaymentIds.includes(paymentId)),
    [selectedPaymentIds, visiblePaymentIds],
  );

  const toggleAllSelect = () => {
    if (!canEdit) {
      return;
    }

    visiblePaymentIds.forEach((paymentId) => {
      onToggleSelect(paymentId, !isAllSelected);
    });
  };

  const toggleDateFilter = (dateKey: string) => {
    setSelectedDateKey((previous) => {
      const next = previous === dateKey ? null : dateKey;

      if (previous !== next) {
        onClearSelection?.();
      }

      return next;
    });
  };

  if (!payments.length) {
    return (
      <div className="rounded-2xl border border-dashed border-border/80 bg-card px-5 py-10 shadow-sm">
        <Empty className="border-none p-0">
          <EmptyHeader>
            <EmptyTitle>선택할 결제 내역이 아직 없어요</EmptyTitle>
            <EmptyDescription>다른 종료된 여행을 선택해서 정산을 진행해 보세요.</EmptyDescription>
          </EmptyHeader>
        </Empty>
      </div>
    );
  }

  return (
    <section className="space-y-3">
      <div>
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-foreground">이번 주 결제 내역</p>
          <Button type="button" variant="ghost" size="sm" onClick={toggleAllSelect} className="h-8 gap-1 rounded-lg px-2.5 text-xs">
            {isAllSelected ? (
              <>
                <Square className="h-3.5 w-3.5" />
                전체선택 해제
              </>
            ) : (
              <>
                <CheckSquare className="h-3.5 w-3.5" />
                전체선택
              </>
            )}
          </Button>
        </div>
        <div className="mt-3 grid grid-cols-7 gap-1.5">
          {weekSummary.map((day) => (
            <button
              key={day.key}
              type="button"
              onClick={() => toggleDateFilter(day.key)}
              className={`min-w-0 rounded-lg px-1.5 py-2 text-center transition-colors ${selectedDateKey === day.key ? "bg-primary/15 ring-1 ring-primary/30" : "bg-muted/35"}`}
              title={day.total > 0 ? `-${new Intl.NumberFormat("ko-KR").format(day.total)}` : ""}
            >
              <p className="text-[11px] font-medium text-muted-foreground">{day.weekLabel}</p>
              <p className="mt-0.5 text-base font-bold tabular-nums text-foreground">{day.day}</p>
              <p className="mt-0.5 h-4 overflow-hidden text-ellipsis whitespace-nowrap text-[10px] leading-4 tabular-nums text-muted-foreground">
                {day.total > 0 ? `-${new Intl.NumberFormat("ko-KR").format(day.total)}` : ""}
              </p>
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {!filteredSections.length ? (
          <div className="rounded-2xl border border-dashed border-border/80 bg-card px-4 py-10 text-center text-sm text-muted-foreground">
            선택한 날짜에 결제 내역이 없어요
          </div>
        ) : null}

        {filteredSections.map((section) => {
          const sectionDate = new Date(`${section.dateKey}T00:00:00`);
          const sectionLabel = new Intl.DateTimeFormat("ko-KR", {
            month: "long",
            day: "numeric",
            weekday: "long",
          }).format(sectionDate);

          return (
            <section key={section.dateKey} className="space-y-2">
              <div className="flex items-center justify-between rounded-xl bg-muted/30 pb-1">
                <p className="px-1 text-sm font-semibold text-foreground">{sectionLabel}</p>
              </div>
              <div className="space-y-2">
                {section.items.map((payment) => (
                  <PaymentSelectionItem
                    key={payment.id}
                    payment={payment}
                    isSelected={selectedPaymentIds.includes(payment.id)}
                    participantNames={(paymentParticipantsMap[payment.id] ?? [])
                      .map((memberId) => memberNameMap[memberId] ?? memberId)
                      .filter((name): name is string => Boolean(name))}
                    canEdit={canEdit}
                    onToggleSelect={onToggleSelect}
                    onOpenDetail={onOpenDetail}
                  />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </section>
  );
}
