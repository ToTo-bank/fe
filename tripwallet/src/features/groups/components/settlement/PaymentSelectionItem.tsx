import { ChevronRight } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Item, ItemContent, ItemHeader, ItemTitle } from "@/components/ui/item";
import type { SettlementPayment } from "@/features/groups/types/settlement";

interface PaymentSelectionItemProps {
  payment: SettlementPayment;
  isSelected: boolean;
  participantNames: string[];
  canEdit?: boolean
  onToggleSelect: (paymentId: string, checked: boolean) => void;
  onOpenDetail: (paymentId: string) => void;
}

function formatCurrency(amount: number, currency: string) {
  return `${new Intl.NumberFormat("ko-KR").format(amount)} ${currency}`;
}

export function PaymentSelectionItem({
  payment,
  isSelected,
  participantNames,
  canEdit = true,
  onToggleSelect,
  onOpenDetail,
}: PaymentSelectionItemProps) {
  return (
    <Item asChild variant="outline" className="rounded-2xl border-border/60 bg-card px-4 py-4 shadow-sm">
      <button type="button" onClick={() => onOpenDetail(payment.id)} className="w-full text-left">
        <ItemContent className="gap-0">
          <ItemHeader className="items-start">
            <div className="flex min-w-0 flex-1 items-start gap-3">
              <Checkbox
                checked={isSelected}
                disabled={!canEdit}
                aria-label={`${payment.merchantName} 선택`}
                className="mt-1 h-5 w-5 rounded-md"
                onCheckedChange={(checked) => onToggleSelect(payment.id, checked === true)}
                onClick={(event) => event.stopPropagation()}
              />
              <div className="min-w-0 flex-1">
                <ItemTitle className="text-sm">{payment.merchantName}</ItemTitle>
                <p className="mt-0.5 text-xs text-muted-foreground">{payment.address}</p>
                {participantNames.length > 0 ? (
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    {participantNames.map((name) => (
                      <Badge key={name} variant="outline" className="rounded-full px-2.5 py-1 text-[11px]">
                        #{name}
                      </Badge>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>
            <div className="flex items-start gap-2">
              <div className="flex flex-col items-end gap-0.5">
                <p className="text-sm font-semibold text-foreground">
                  - {formatCurrency(payment.foreignAmount, payment.currency || 'KRW')}
                </p>
                {payment.currency !== 'KRW' && payment.krwAmount && (
                  <p className="text-[10px] text-muted-foreground">
                    ({formatCurrency(payment.krwAmount, 'KRW')})
                  </p>
                )}
              </div>
              <ChevronRight className="mt-0.5 h-4 w-4 text-muted-foreground" />
            </div>
          </ItemHeader>
        </ItemContent>
      </button>
    </Item>
  );
}
