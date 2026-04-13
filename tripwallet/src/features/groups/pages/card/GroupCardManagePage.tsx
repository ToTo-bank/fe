import { useEffect, useMemo, useState } from "react";
import { Loader2 } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";

import { ScreenHeader } from "@/components/common/ScreenHeader";
import { ApiError } from "@/services/api/client";
import { CardDailyUsageSection } from "@/features/groups/components/card/management/CardDailyUsageSection";
import { CardSummarySection } from "@/features/groups/components/card/management/CardSummarySection";
import { CardUsageDetailView } from "@/features/groups/components/card/management/CardUsageDetailView";
import { CardUsageEmptyState } from "@/features/groups/components/card/management/CardUsageEmptyState";
import { useCardTransactionsQuery, useMyCardQuery } from "@/features/groups/hooks/useGroupCardHooks";
import type { GroupCardTransaction } from "@/features/groups/types/cardManagement";
import {
  buildGroupCardDailyUsageSections,
  buildGroupCardManagedCard,
  mapApiCardTransaction,
} from "@/features/groups/utils/cardTransactions";

function formatLocalDate(date: Date): string {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function resolveErrorMessage(error: unknown): string | null {
  if (!error) {
    return null;
  }

  if (error instanceof ApiError && error.status === 404) {
    return null;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "카드 이용내역 조회 중 오류가 발생했습니다.";
}

export function GroupCardManagePage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [isCardNumberVisible, setIsCardNumberVisible] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState<GroupCardTransaction | null>(null);
  const cardIdFromQuery = searchParams.get("cardId") ?? "";
  const appliedStartDate = searchParams.get("startDate") ?? "";
  const appliedEndDate = searchParams.get("endDate") ?? "";
  const [draftStartDate, setDraftStartDate] = useState(appliedStartDate);
  const [draftEndDate, setDraftEndDate] = useState(appliedEndDate);
  const today = useMemo(() => formatLocalDate(new Date()), []);

  const myCardQuery = useMyCardQuery(!cardIdFromQuery);
  const cardId = cardIdFromQuery || myCardQuery.data?.cardId || "";
  const managedCard = useMemo(() => {
    if (!myCardQuery.data) {
      return null;
    }

    return buildGroupCardManagedCard(myCardQuery.data);
  }, [myCardQuery.data]);

  const transactionsQuery = useCardTransactionsQuery(cardId || undefined, {
    startDate: appliedStartDate || undefined,
    endDate: appliedEndDate || undefined,
  });

  const mappedTransactions = useMemo(
    () => (transactionsQuery.data?.transactions ?? []).map(mapApiCardTransaction),
    [transactionsQuery.data?.transactions],
  );

  const dailyUsageSections = useMemo(
    () => buildGroupCardDailyUsageSections(mappedTransactions),
    [mappedTransactions],
  );

  useEffect(() => {
    setDraftStartDate(appliedStartDate);
    setDraftEndDate(appliedEndDate);
  }, [appliedEndDate, appliedStartDate]);

  const updateDateFilter = (nextStartDate: string, nextEndDate: string) => {
    const nextParams = new URLSearchParams(searchParams);

    if (nextStartDate) {
      nextParams.set("startDate", nextStartDate);
    } else {
      nextParams.delete("startDate");
    }

    if (nextEndDate) {
      nextParams.set("endDate", nextEndDate);
    } else {
      nextParams.delete("endDate");
    }

    setSearchParams(nextParams, { replace: true });
  };

  const handleStartDateChange = (value: string) => {
    let nextStartDate = value;
    let nextEndDate = draftEndDate;

    if (nextStartDate && nextStartDate > today) {
      nextStartDate = today;
    }

    if (nextStartDate && nextEndDate && nextStartDate > nextEndDate) {
      nextEndDate = nextStartDate;
    }

    setDraftStartDate(nextStartDate);
    setDraftEndDate(nextEndDate);
  };

  const handleEndDateChange = (value: string) => {
    let nextStartDate = draftStartDate;
    let nextEndDate = value;

    if (nextEndDate && nextEndDate > today) {
      nextEndDate = today;
    }

    if (nextStartDate && nextEndDate && nextStartDate > nextEndDate) {
      nextStartDate = nextEndDate;
    }

    setDraftStartDate(nextStartDate);
    setDraftEndDate(nextEndDate);
  };

  const applyDateFilter = () => {
    if (!draftStartDate || !draftEndDate) {
      return;
    }

    updateDateFilter(draftStartDate, draftEndDate);
  };

  const resetDateFilter = () => {
    setDraftStartDate("");
    setDraftEndDate("");
    updateDateFilter("", "");
  };

  const isNoCardFromMyCard = myCardQuery.error instanceof ApiError && myCardQuery.error.status === 404;
  const isNoCardFromTransactions = transactionsQuery.error instanceof ApiError && transactionsQuery.error.status === 404;
  const isCardMissing = !cardId && !myCardQuery.isLoading && !myCardQuery.error;
  const isLoading = (!cardIdFromQuery && myCardQuery.isLoading) || (Boolean(cardId) && transactionsQuery.isLoading);

  const errorMessage = resolveErrorMessage(myCardQuery.error) ?? resolveErrorMessage(transactionsQuery.error);

  if (isCardMissing || isNoCardFromMyCard || isNoCardFromTransactions) {
    return (
      <div className="min-h-dvh bg-background pb-24">
        <ScreenHeader title="카드 관리" onBack={() => navigate(-1)} />
        <main className="space-y-4 px-5 pt-2">
          <CardUsageEmptyState variant="NO_CARD" />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-background pb-24">
      <ScreenHeader title="카드 관리" onBack={() => navigate(-1)} />

      <main className="space-y-4 px-5 pt-2">
        {errorMessage ? <p className="text-sm text-destructive">{errorMessage}</p> : null}

        {isLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
          </div>
        ) : cardId ? (
          <>
            <CardSummarySection
              card={managedCard ?? buildGroupCardManagedCard({ cardId })}
              isCardNumberVisible={isCardNumberVisible}
              onToggleVisibility={() =>
                setIsCardNumberVisible((previous) => !previous)
              }
            />
            <CardDailyUsageSection
              sections={dailyUsageSections}
              startDate={draftStartDate}
              endDate={draftEndDate}
              today={today}
              onStartDateChange={handleStartDateChange}
              onEndDateChange={handleEndDateChange}
              onSearch={applyDateFilter}
              canSearch={Boolean(draftStartDate && draftEndDate)}
              onResetFilter={resetDateFilter}
              onTransactionClick={setSelectedTransaction}
            />
            <CardUsageDetailView
              transaction={selectedTransaction}
              open={Boolean(selectedTransaction)}
              onOpenChange={(open) => {
                if (!open) {
                  setSelectedTransaction(null);
                }
              }}
            />
          </>
        ) : (
          <CardUsageEmptyState variant="NO_CARD" />
        )}
      </main>
    </div>
  );
}
