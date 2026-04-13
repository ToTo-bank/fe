import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center bg-background px-6 text-center">
      <p className="text-sm font-medium text-primary">404</p>
      <h1 className="mt-2 text-2xl font-bold text-foreground">페이지를 찾을 수 없습니다</h1>
      <p className="mt-2 text-sm text-muted-foreground">요청하신 페이지는 이 앱 경로에 존재하지 않습니다.</p>
      <Link
        to="/home"
        className="mt-6 inline-flex rounded-xl bg-foreground px-4 py-2 text-sm font-semibold text-background"
      >
        홈으로 돌아가기
      </Link>
    </div>
  )
}
