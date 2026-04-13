import { ChevronLeft } from 'lucide-react'

interface ScreenHeaderProps {
  title: string
  onBack?: () => void
  rightAction?: React.ReactNode
}

export function ScreenHeader({ title, onBack, rightAction }: ScreenHeaderProps) {
  return (
    <>
      <header className="fixed left-1/2 top-0 z-40 flex h-16 w-full max-w-md -translate-x-1/2 items-center justify-between bg-background/90 px-4 backdrop-blur-md">
        <div className="w-10">
          {onBack ? (
            <button
              onClick={onBack}
              className="flex h-10 w-10 items-center justify-center rounded-full text-foreground transition-colors active:bg-muted"
              aria-label="뒤로 가기"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
          ) : null}
        </div>
        <h1 className="text-lg font-bold text-foreground">{title}</h1>
        <div className="flex w-10 items-center justify-end">{rightAction}</div>
      </header>
      <div className="h-16" aria-hidden="true" />
    </>
  )
}
