import { ArrowLeftRight, Users, Wallet } from 'lucide-react'
import { Link } from 'react-router-dom'

export function OfflinePage() {
  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col justify-center bg-background px-6 py-10">
      <div className="rounded-3xl bg-card p-6 text-center shadow-sm">
        <p className="text-sm font-medium text-primary">오프라인 모드</p>
        <h1 className="mt-2 text-2xl font-bold text-foreground">인터넷 연결이 없습니다</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          이전에 캐시된 페이지는 계속 사용할 수 있습니다. 실시간 환율과 최신 내용을 동기화하려면 다시 연결해 주세요.
        </p>

        <div className="mt-5 grid grid-cols-3 gap-2 text-xs text-muted-foreground">
          <div className="rounded-xl bg-secondary p-3">
            <Wallet className="mx-auto h-4 w-4 text-primary" />
            <p className="mt-2">홈</p>
          </div>
          <div className="rounded-xl bg-secondary p-3">
            <Users className="mx-auto h-4 w-4 text-primary" />
            <p className="mt-2">모임</p>
          </div>
          <div className="rounded-xl bg-secondary p-3">
            <ArrowLeftRight className="mx-auto h-4 w-4 text-primary" />
            <p className="mt-2">환율</p>
          </div>
        </div>

        <Link
          to="/home"
          className="mt-6 inline-flex w-full items-center justify-center rounded-2xl bg-gradient-to-r from-[#93C5FD] to-[#60A5FA] px-4 py-3 text-sm font-semibold text-white"
        >
          캐시된 홈으로 이동
        </Link>
      </div>
    </div>
  )
}
