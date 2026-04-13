import type { ReactNode } from 'react'
import { QueryClientProvider } from '@tanstack/react-query'
import { Analytics } from '@vercel/analytics/react'

import { queryClient } from '@/app/providers/queryClient'
import { Toaster } from '@/components/ui/sonner'

import { ReactQueryDevtools } from '@tanstack/react-query-devtools'

interface AppProvidersProps {
  children: ReactNode
}

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <Toaster />
      <Analytics />
      <ReactQueryDevtools />
    </QueryClientProvider>
  )
}
