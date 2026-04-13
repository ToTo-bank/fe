import { useEffect } from 'react'

import { AppProviders } from '@/app/providers/AppProviders'
import { RouterProvider } from '@/app/router/RouterProvider'
import { useAuthStore } from '@/features/auth/stores/useAuthStore'
import { useFcmToken } from '@/features/notifications/hooks/useFcmToken'

export function AppShell() {
  const restoreAuth = useAuthStore((state) => state.restoreAuth)

  useEffect(() => {
    restoreAuth()
  }, [restoreAuth])

  useFcmToken()

  return (
    <AppProviders>
      <RouterProvider />
    </AppProviders>
  )
}
