import React, { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { useIsScrollAtBottom } from '@/hooks/useIsScrollAtBottom'

interface TravelBottomButtonProps {
  children: ReactNode
}

export function TravelBottomButton({ children }: TravelBottomButtonProps) {
  // 60px threshold to trigger just before hitting the absolute bottom
  const isAtBottom = useIsScrollAtBottom(60)

  return (
    <div className={cn(
      "fixed bottom-[60px] left-0 right-0 p-6 z-10 transition-all duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] pointer-events-none",
      "animate-in fade-in slide-in-from-bottom-4 duration-500",
      isAtBottom ? "bg-linear-to-t from-background via-background/90 to-transparent" : "bg-transparent"
    )}>
      <div className={cn(
        "max-w-md mx-auto rounded-4xl pointer-events-auto transition-all duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)]",
        isAtBottom
          ? "translate-y-0 shadow-xl opacity-100 scale-100"
          : "translate-y-[-24px] shadow-[0_24px_50px_rgba(0,0,0,0.2)] opacity-[0.98] scale-[0.98]"
      )}>
        {children}
      </div>
    </div>
  )
}
