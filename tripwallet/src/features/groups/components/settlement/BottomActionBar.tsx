import type { ReactNode } from 'react'

import { cn } from '@/lib/utils'

interface BottomActionBarProps {
  children: ReactNode
  className?: string
}

export function BottomActionBar({ children, className }: BottomActionBarProps) {
  return (
    <div
      className={cn(
        'fixed bottom-16 left-0 right-0 z-30 mx-auto w-full max-w-md bg-background/92 px-5 pb-4 pt-3 backdrop-blur-sm',
        className,
      )}
    >
      {children}
    </div>
  )
}
