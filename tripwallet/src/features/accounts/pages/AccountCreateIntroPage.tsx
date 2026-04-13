import { ChevronLeft, Coins, ShieldCheck, Sparkles } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'

import { Button } from '@/components/ui/button'
import { ROUTES } from '@/utils/constants/routes'

export function AccountCreateIntroPage() {
  const location = useLocation()
  const state = location.state as {
    fromGroup?: boolean
    groupId?: string
    clubId?: string
    groupName?: string
  } | null

  return (
    <div className="min-h-full flex flex-col bg-background px-6 pb-24 pt-6">
      <header className="flex justify-start">
        <Link
          to={ROUTES.home}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-card shadow-sm transition-all outline-none hover:bg-muted active:scale-95"
          aria-label="뒤로 가기"
        >
          <ChevronLeft className="h-5 w-5 text-foreground" />
        </Link>
      </header>

      <main className="mt-8 flex flex-col items-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold leading-snug text-foreground">
            여행의 시작,
            <br />
            <span className="text-primary">입출금 계좌</span> 만들기
          </h2>
        </div>

        <div className="relative mt-8 flex h-40 w-40 items-center justify-center rounded-[2.5rem] bg-secondary shadow-inner">
          <div className="flex h-16 w-16 items-center justify-center rounded-full border-4 border-card shadow-md">
            <span className="text-2xl font-bold text-card">$</span>
          </div>
          <div className="absolute bottom-2 right-2 h-8 w-8 rounded-full bg-primary/10" />
        </div>

        <div className="mt-10 w-full space-y-4">
          <div className="flex items-center gap-4 rounded-2xl bg-card p-5 shadow-sm">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-background text-primary">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-muted-foreground">매일 쌓이는 혜택</p>
              <p className="font-bold text-foreground">우대이자율 2.5% (연환산)</p>
            </div>
          </div>

          <div className="flex items-center gap-4 rounded-2xl bg-card p-5 shadow-sm">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-background text-primary">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-muted-foreground">제약 없는 금융</p>
              <p className="font-bold text-foreground">자유로운 입출금</p>
            </div>
          </div>

          <div className="flex items-center gap-4 rounded-2xl bg-card p-5 shadow-sm">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-background text-primary">
              <Coins className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-muted-foreground">부담 없는 이용</p>
              <p className="font-bold text-foreground">이체 수수료 면제</p>
            </div>
          </div>
        </div>
      </main>

      <footer className="mt-12">
        <Button
          asChild
          className="h-14 w-full rounded-2xl bg-accent text-lg font-bold text-white shadow-lg shadow-accent/20 transition-all hover:bg-primary active:scale-[0.98]"
        >
          <Link to={ROUTES.accountCreatePin} state={state}>
            30초만에 계좌 생성하기
          </Link>
        </Button>
      </footer>
    </div>
  )
}
