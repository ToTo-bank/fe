import { WifiOff } from 'lucide-react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'

import { BottomTabNav } from '@/components/navigation/BottomTabNav'
import { useOnlineStatus } from '@/hooks/useOnlineStatus'

export function MobileLayout() {
  const isOnline = useOnlineStatus()
  const navigate = useNavigate()
  const location = useLocation()

  return (
    <div className="app-container">
      {!isOnline && location.pathname !== '/offline' ? (
        <button
          type="button"
          onClick={() => navigate('/offline')}
          className="sticky top-0 z-50 flex w-full items-center justify-center gap-2 bg-destructive px-4 py-2 text-sm font-medium text-white"
        >
          <WifiOff className="h-4 w-4" />
          You are offline
        </button>
      ) : null}

      <main id="main-scroll-area" className="flex-1 overflow-y-auto scrollbar-hide">
        <Outlet />
      </main>

      <BottomTabNav />
    </div>
  )
}
