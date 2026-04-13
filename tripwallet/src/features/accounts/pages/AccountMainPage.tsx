import { useState } from 'react'
import { Settings, Plus, ArrowRight, Sparkles, Wallet } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

import { Button } from '@/components/ui/button'
import { useAccountQuery, useTransactionsQuery, useMyAccountsQuery } from '../hooks/useAccountHooks'
import { AccountCard } from '@/features/accounts/components/AccountCard'
import { TransactionList } from '@/features/accounts/components/TransactionList'
import { DepositDrawer } from '@/features/accounts/components/DepositDrawer'
import { TransferDrawer } from '@/features/accounts/components/TransferDrawer'
import { AccountSettingsDrawer } from '@/features/accounts/components/AccountSettingsDrawer'
import { AccountActionButtons } from '@/features/accounts/components/AccountActionButtons'

export function AccountMainPage() {
    const navigate = useNavigate()
    const { data: accountsRes, isLoading: isAccountsLoading } = useMyAccountsQuery()
    
    const accounts = accountsRes?.data || []
    const krwAccount = accounts.find(
        (acc) => acc.productType === 'KRW_DEMAND_DEPOSIT' || acc.productType === 'KRW'
    )
    
    const { data: accountRes, isLoading: isAccountLoading } = useAccountQuery(krwAccount?.accountId)
    const accountDetail = accountRes?.data
    const { data: transactions, isLoading: isTransactionsLoading } = useTransactionsQuery(krwAccount?.accountId)
    const [isDepositOpen, setIsDepositOpen] = useState(false)
    const [isTransferOpen, setIsTransferOpen] = useState(false)
    const [isSettingsOpen, setIsSettingsOpen] = useState(false)

    const hasKrwAccount = !!krwAccount

    if (isAccountsLoading || (hasKrwAccount && (isAccountLoading || isTransactionsLoading))) {
        return (
            <div className="flex min-h-dvh items-center justify-center bg-background">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            </div>
        )
    }

    if (!hasKrwAccount) {
        return (
            <div className="min-h-dvh bg-background px-5 py-8 flex flex-col">
                <header className="flex items-center justify-between">
                    <h1 className="text-xl font-bold text-foreground">원화 계좌</h1>
                </header>

                <main className="flex-1 flex flex-col items-center justify-center -mt-20">
                    <div className="relative mb-8">
                        <div className="flex h-32 w-32 items-center justify-center rounded-[2.5rem] bg-secondary/50 shadow-inner">
                            <Wallet className="h-16 w-16 text-primary/40" />
                        </div>
                        <div className="absolute -right-2 -top-2 flex h-10 w-10 items-center justify-center rounded-full bg-card shadow-sm">
                            <Sparkles className="h-5 w-5 text-accent animate-pulse" />
                        </div>
                    </div>

                    <div className="text-center space-y-3">
                        <h2 className="text-2xl font-bold text-foreground">
                            원화 계좌가 아직 없어요
                        </h2>
                        <p className="text-muted-foreground leading-relaxed">
                            여행 준비의 첫 단계!<br />
                            입출금이 자유로운 원화 계좌를 만들어보세요.
                        </p>
                    </div>

                    <Button
                        onClick={() => navigate('/accounts/create/intro')}
                        className="mt-12 h-14 w-full rounded-2xl bg-accent text-lg font-bold text-white shadow-lg shadow-accent/20 transition-all hover:bg-primary active:scale-[0.98]"
                    >
                        30초만에 계좌 개설하기
                    </Button>
                </main>
            </div>
        )
    }

    return (
        <div className="min-h-dvh bg-background px-5 py-8">
            <header className="flex items-center justify-between">
                <h1 className="text-xl font-bold text-foreground">원화 계좌</h1>
                <button
                    onClick={() => setIsSettingsOpen(true)}
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-card shadow-sm active:scale-95 transition-transform"
                    aria-label="설정"
                >
                    <Settings className="h-5 w-5 text-muted-foreground" />
                </button>
            </header>

            <main className="mt-8">
                {accountDetail && <AccountCard account={{
                    accountId: accountDetail.accountId,
                    accountNumber: accountDetail.accountNo,
                    accounAlias: accountDetail.productName,
                    balance: parseInt(accountDetail.balance.amount),
                    currency: accountDetail.balance.currency,
                    createdAt: '' // Not provided in new detail API
                }} />}

                <AccountActionButtons
                    onDepositClick={() => setIsDepositOpen(true)}
                    onTransferClick={() => setIsTransferOpen(true)}
                    className="mt-6"
                />

                <section className="mt-10 rounded-3xl bg-card p-6 shadow-sm border border-border/50">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-lg font-bold text-foreground">거래내역</h2>
                    </div>

                    <TransactionList transactions={transactions || []} />

                    <Button
                        variant="ghost"
                        onClick={() => navigate('/accounts/history')}
                        className="mt-6 mb-6 w-full h-14 rounded-2xl bg-muted/30 font-bold text-muted-foreground hover:bg-muted/50"
                    >
                        거래내역 더보기
                    </Button>
                </section>
            </main>

            <DepositDrawer open={isDepositOpen} onOpenChange={setIsDepositOpen} accountId={krwAccount?.accountId || ''} />
            <TransferDrawer open={isTransferOpen} onOpenChange={setIsTransferOpen} accountId={krwAccount?.accountId || ''} />
            <AccountSettingsDrawer open={isSettingsOpen} onOpenChange={setIsSettingsOpen} />
        </div>
    )
}
