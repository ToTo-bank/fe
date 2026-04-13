import { Globe } from 'lucide-react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { ROUTES } from '@/utils/constants/routes'
import { Button } from '@/components/ui/button'

export function TravelCreateSuccessPage() {
  const { groupId } = useParams<{ groupId: string }>()
  const navigate = useNavigate()

  return (
    <div className="flex flex-col h-full bg-background px-6 pb-10 pt-16 items-center animate-in fade-in duration-700 overflow-y-auto scrollbar-hide">
      <main className="flex-1 flex flex-col items-center justify-center text-center w-full py-8">
        <div className="relative mb-12 flex h-52 w-52 items-center justify-center rounded-full bg-primary/5 shadow-2xl shadow-primary/5 animate-in zoom-in duration-1000">
          {/* Placeholder for actual Earth WebM animation */}
          <div className="absolute inset-0 flex items-center justify-center flex-col gap-2">
            <Globe className="h-28 w-28 text-primary animate-[spin_15s_linear_infinite]" />
          </div>
          <div className="absolute top-8 left-8 h-2 w-2 rounded-full bg-primary/40 animate-pulse" />
          <div className="absolute bottom-12 right-6 h-3 w-3 rounded-full bg-primary/30 animate-pulse delay-700" />
          <div className="absolute top-1/3 right-4 h-1.5 w-1.5 rounded-full bg-primary/50 animate-pulse delay-1000" />
        </div>

        <h1 className="text-2xl font-bold text-foreground mb-4 animate-in slide-in-from-bottom-4 duration-500 delay-300 fill-mode-both">
          등록이 완료되었습니다!
        </h1>
        <p className="font-medium text-muted-foreground leading-relaxed whitespace-pre-line text-sm animate-in slide-in-from-bottom-4 duration-500 delay-500 fill-mode-both">
          {`모임원들과 함께 즐거운 여행을 위한\n돈을 모아보세요!`}
        </p>
      </main>

      <footer className="w-full mt-auto mb-10">
        <Button
          onClick={() => navigate(groupId ? ROUTES.groupDetail(groupId) : ROUTES.home)}
          className="w-full h-14 rounded-2xl bg-primary hover:bg-primary/90 text-lg font-bold shadow-lg shadow-primary/20 transition-all active:scale-[0.98]"
        >
          모임 홈페이지로.. <span className="ml-1">→</span>
        </Button>
      </footer>
    </div>
  )
}
