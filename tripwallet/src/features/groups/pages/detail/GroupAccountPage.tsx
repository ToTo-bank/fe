import { useMemo, useState } from "react";

import { Loader2 } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

import { ScreenHeader } from "@/components/common/ScreenHeader";
import { Button } from "@/components/ui/button";
import { AccountActionButtons } from "@/features/accounts/components/AccountActionButtons";
import { DepositDrawer } from "@/features/accounts/components/DepositDrawer";
import { TransactionList } from "@/features/accounts/components/TransactionList";
import { TransferDrawer } from "@/features/accounts/components/TransferDrawer";
import { getMyCard } from "@/features/groups/api/groupCardsApi";
import { GroupAccountOverviewCard } from "@/features/groups/components/detail/GroupAccountOverviewCard";
import { useClubAccountHistoryQuery, useMultiCurrencyAccountQuery } from "@/features/groups/hooks/useGroupAccountHooks";
import { useGroupAccountStore } from "@/features/groups/stores/useGroupAccountStore";
import { ApiError } from "@/services/api/client";
import { toAccountCurrencies } from "@/features/groups/utils/accountCurrency";
import { ROUTES } from "@/utils/constants/routes";

export function GroupAccountPage() {
  const navigate = useNavigate();
  const { groupId: clubId = "1" } = useParams<{ groupId: string }>();
  const groupAccountByGroupId = useGroupAccountStore((store) => store.groupAccountByGroupId);
  const accountId = groupAccountByGroupId[clubId]?.accountId;

  const [copied, setCopied] = useState(false);
  const [isDepositOpen, setIsDepositOpen] = useState(false);
  const [isTransferOpen, setIsTransferOpen] = useState(false);
  const [isCardLoading, setIsCardLoading] = useState(false);
  const [cardErrorMessage, setCardErrorMessage] = useState<string | null>(null);

  const {
    data: accountHistory,
    isLoading: isAccountHistoryLoading,
    error: accountHistoryError,
  } = useClubAccountHistoryQuery(clubId ?? undefined, {
    page: 0,
    size: 10,
  });

  const { data: multiCurrencyAccount, isLoading: isMultiCurrencyLoading } = useMultiCurrencyAccountQuery(accountId);

  const groupTransactions = accountHistory?.content ?? [];
  const accountNumber = multiCurrencyAccount?.accountNo ?? groupAccountByGroupId[clubId]?.accountNo ?? "-";
  const currencies = useMemo(() => toAccountCurrencies(multiCurrencyAccount?.balance ?? []), [multiCurrencyAccount?.balance]);
  const depositCurrencyOptions = useMemo(() => Array.from(new Set((multiCurrencyAccount?.balance ?? []).map((item) => item.currency.toUpperCase()))), [multiCurrencyAccount?.balance]);

  const handleCopy = async () => {
    if (!accountNumber || accountNumber === "-") {
      return;
    }

    try {
      await navigator.clipboard.writeText(accountNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    } catch {
      setCopied(false);
    }
  };

  const handleCardButtonClick = async () => {
    if (isCardLoading) return;

    setCardErrorMessage(null);
    setIsCardLoading(true);

    try {
      const card = await getMyCard();
      navigate(`${ROUTES.groupCardManage(clubId)}?cardId=${encodeURIComponent(card.cardId)}`);
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) {
        navigate(ROUTES.groupCardIssue(clubId));
        return;
      }

      if (error instanceof Error) {
        setCardErrorMessage(error.message);
      } else {
        setCardErrorMessage("카드 조회 중 오류가 발생했습니다.");
      }
    } finally {
      setIsCardLoading(false);
    }
  };

  return (
    <div className="min-h-dvh bg-background pb-24">
      <ScreenHeader title="모임 통장 관리" onBack={() => navigate(-1)} />

      <main className="px-5 pt-2 pb-4">
        <GroupAccountOverviewCard
          accountNumber={accountNumber}
          currencies={currencies}
          copied={copied}
          onCopy={handleCopy}
          onCardButtonClick={() => void handleCardButtonClick()}
          onExchangeButtonClick={() => navigate(ROUTES.exchange)}
        />
        {cardErrorMessage ? <p className="mt-2 text-sm text-destructive">{cardErrorMessage}</p> : null}

        {isMultiCurrencyLoading ? (
          <div className="mt-4 flex justify-center">
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
          </div>
        ) : null}

        <AccountActionButtons onDepositClick={() => setIsDepositOpen(true)} onTransferClick={() => setIsTransferOpen(true)} className="mt-4" />

        <section className="mt-4 rounded-3xl border border-border/50 bg-card p-6 shadow-sm">
          <h2 className="text-lg font-bold text-foreground">거래내역</h2>
          <div className="mt-6">
            {isAccountHistoryLoading ? (
              <div className="flex justify-center py-6">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : accountHistoryError instanceof Error ? (
              <p className="text-sm text-destructive">{accountHistoryError.message}</p>
            ) : groupTransactions.length > 0 ? (
              <TransactionList transactions={groupTransactions} />
            ) : (
              <p className="text-sm text-muted-foreground">조회된 거래내역이 없습니다.</p>
            )}
          </div>
          <Button variant="ghost" onClick={() => navigate(ROUTES.groupAccountHistory(clubId))} className="mt-6 h-14 w-full rounded-2xl bg-muted/30 font-bold text-muted-foreground hover:bg-muted/50">
            거래내역 전체보기
          </Button>
        </section>
      </main>

      <DepositDrawer open={isDepositOpen} onOpenChange={setIsDepositOpen} accountId={accountId} currencyOptions={depositCurrencyOptions} defaultCurrency={depositCurrencyOptions[0] ?? "KRW"} />
      <TransferDrawer open={isTransferOpen} onOpenChange={setIsTransferOpen} accountId={accountId} currencyOptions={depositCurrencyOptions} defaultCurrency={depositCurrencyOptions[0] ?? "KRW"} />
    </div>
  );
}

