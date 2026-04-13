import { useEffect } from "react";

import { Loader2 } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { useInView } from "react-intersection-observer";

import { ScreenHeader } from "@/components/common/ScreenHeader";
import { Button } from "@/components/ui/button";
import { TransactionList } from "@/features/accounts/components/TransactionList";
import { useClubAccountHistoryInfiniteQuery } from "@/features/groups/hooks/useGroupAccountHooks";

export function GroupAccountHistoryPage() {
  const navigate = useNavigate();
  const { groupId: clubId = "1" } = useParams<{ groupId: string }>();
  const { ref, inView } = useInView();

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading, error } = useClubAccountHistoryInfiniteQuery(clubId, 10);

  useEffect(() => {
    if (inView && hasNextPage && !isFetchingNextPage) {
      void fetchNextPage();
    }
  }, [inView, hasNextPage, isFetchingNextPage, fetchNextPage]);

  if (isLoading) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error instanceof Error) {
    return (
      <div className="min-h-dvh bg-background">
        <ScreenHeader title="거래내역" onBack={() => navigate(-1)} />
        <main className="px-5 py-8">
          <p className="text-sm text-destructive">{error.message}</p>
        </main>
      </div>
    );
  }

  const allTransactions = data?.pages.flatMap((page) => page.content) ?? [];

  return (
    <div className="min-h-dvh bg-background pb-8">
      <ScreenHeader title="거래내역" onBack={() => navigate(-1)} />

      <main className="px-5 pt-2 pb-20">
        <section className="rounded-3xl bg-card p-6 shadow-sm border border-border/50">
          {allTransactions.length > 0 ? <TransactionList transactions={allTransactions} /> : <p className="text-sm text-muted-foreground">조회된 거래내역이 없습니다.</p>}

          {hasNextPage ? (
            <div ref={ref} className="mt-8 flex justify-center">
              {isFetchingNextPage ? (
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              ) : (
                <Button variant="ghost" onClick={() => void fetchNextPage()} className="h-14 w-full rounded-2xl bg-muted/30 font-bold text-muted-foreground hover:bg-muted/50">
                  더보기
                </Button>
              )}
            </div>
          ) : null}

          {!hasNextPage && allTransactions.length > 0 ? <p className="mt-8 text-center text-sm text-muted-foreground">마지막 거래내역입니다.</p> : null}
        </section>
      </main>
    </div>
  );
}
