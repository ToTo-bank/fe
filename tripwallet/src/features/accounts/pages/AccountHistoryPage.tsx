import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Loader2 } from 'lucide-react'
import { useAccountQuery, useMyAccountsQuery, useTransactionHistoryInfiniteQuery } from '../hooks/useAccountHooks'
import { TransactionList } from '../components/TransactionList'
import { Button } from '@/components/ui/button'
import { useEffect } from 'react'
import { useInView } from 'react-intersection-observer'

export function AccountHistoryPage() {
    const navigate = useNavigate()
    const { ref, inView } = useInView()
    const { data: accountsRes } = useMyAccountsQuery()

    const accounts = accountsRes?.data || []
    const krwAccount = accounts.find(
        (acc) => acc.productType === 'KRW_DEMAND_DEPOSIT' || acc.productType === 'KRW'
    )

    const { data: accountRes } = useAccountQuery(krwAccount?.accountId)
    const accountDetail = accountRes?.data

    const {
        data,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
        isLoading,
    } = useTransactionHistoryInfiniteQuery(krwAccount?.accountId, 10)

    useEffect(() => {
        if (inView && hasNextPage && !isFetchingNextPage) {
            fetchNextPage()
        }
    }, [inView, hasNextPage, isFetchingNextPage, fetchNextPage])

    if (isLoading) {
        return (
            <div className="flex min-h-dvh items-center justify-center bg-background">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        )
    }

    const allTransactions = data?.pages.flatMap((page) => page.content) || []

    return (
        <div className="min-h-dvh bg-background px-5 py-8">
            <header className="flex items-center gap-4 mb-8">
                <button
                    onClick={() => navigate(-1)}
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-card shadow-sm active:scale-95 transition-transform"
                    aria-label="뒤로 가기"
                >
                    <ArrowLeft className="h-5 w-5 text-foreground" />
                </button>
                <h1 className="text-xl font-bold text-foreground">거래내역</h1>
            </header>

            <main>
                <section className="rounded-3xl bg-card p-6 shadow-sm border border-border/50">
                    <TransactionList transactions={allTransactions} />

                    {hasNextPage && (
                        <div ref={ref} className="mt-8 flex justify-center">
                            {isFetchingNextPage ? (
                                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                            ) : (
                                <Button
                                    variant="ghost"
                                    onClick={() => fetchNextPage()}
                                    className="w-full h-14 rounded-2xl bg-muted/30 font-bold text-muted-foreground hover:bg-muted/50"
                                >
                                    더보기
                                </Button>
                            )}
                        </div>
                    )}

                    {!hasNextPage && allTransactions.length > 0 && (
                        <p className="mt-8 text-center text-sm text-muted-foreground">
                            마지막 거래내역입니다.
                        </p>
                    )}
                </section>
            </main>
        </div>
    )
}
