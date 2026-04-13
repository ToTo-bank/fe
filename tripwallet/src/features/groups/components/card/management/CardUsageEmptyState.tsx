import { CreditCard, ReceiptText } from "lucide-react";

import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Card, CardContent } from "@/components/ui/card";

interface CardUsageEmptyStateProps {
  variant: "NO_CARD" | "NO_USAGE";
}

export function CardUsageEmptyState({ variant }: CardUsageEmptyStateProps) {
  const isNoCard = variant === "NO_CARD";

  return (
    <Card className="rounded-3xl border-border/60 py-0 shadow-sm">
      <CardContent className="p-5">
        <Empty className="rounded-2xl py-8">
          <EmptyHeader>
            <EmptyMedia variant="icon">{isNoCard ? <CreditCard className="size-5" /> : <ReceiptText className="size-5" />}</EmptyMedia>
            <EmptyTitle className="text-base">{isNoCard ? "아직 발급된 카드가 없어요" : "아직 카드 이용내역이 없어요"}</EmptyTitle>
            <EmptyDescription className="text-xs">{isNoCard ? "카드가 발급되면 카드 번호와 이용내역을 이 화면에서 확인할 수 있어요" : "카드를 사용하면 내역이 여기에 표시돼요"}</EmptyDescription>
          </EmptyHeader>
        </Empty>
      </CardContent>
    </Card>
  );
}
