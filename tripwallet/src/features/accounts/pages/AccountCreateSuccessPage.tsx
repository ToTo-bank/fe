import { Link, useLocation } from 'react-router-dom'

import { Button } from '@/components/ui/button'
import { ROUTES } from '@/utils/constants/routes'

interface AccountCreateSuccessState {
  fromGroup?: boolean
  groupId?: string
  clubId?: string
  groupName?: string
  accountId?: string
  accountNo?: string
}

export function AccountCreateSuccessPage() {
  const location = useLocation()
  const state = location.state as AccountCreateSuccessState | null
  const nextLink = state?.fromGroup && state.groupId
    ? ROUTES.groupDetail(state.groupId)
    : ROUTES.accountMain

  const nextState = state?.fromGroup && state.groupId
    ? {
        hasGroupAccount: true,
        groupId: state.groupId,
        clubId: state.clubId,
        groupName: state.groupName,
        accountId: state.accountId,
        accountNo: state.accountNo,
      }
    : undefined

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-background px-6 py-8">
      <main className="flex flex-col items-center text-center">
        <div className="relative mb-10 flex h-48 w-48 items-center justify-center rounded-[2.5rem] bg-secondary shadow-xl shadow-primary/5">
          <span className="text-5xl font-black text-primary">OK</span>
        </div>

        <h1 className="text-3xl font-bold text-foreground">
          계좌가
          <br />
          만들어졌어요
        </h1>
        <p className="mt-4 font-medium text-muted-foreground">
          이제 TripWallet에서
          <br />
          모임 비용을 더 쉽게 관리해보세요
        </p>
      </main>

      <footer className="mt-20 w-full pt-10">
        <Button asChild className="h-14 w-full rounded-2xl bg-primary text-lg font-bold text-primary-foreground shadow-lg shadow-primary/20 transition-all hover:bg-primary/90 active:scale-[0.98]">
          <Link to={nextLink} state={nextState}>시작하기</Link>
        </Button>
      </footer>
    </div>
  )
}
