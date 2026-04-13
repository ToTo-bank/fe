import { ArrowLeftRight, Home, Users } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'

const tabs = [
  { id: 'exchange', to: '/exchange', label: '환율', icon: ArrowLeftRight },
  { id: 'home', to: '/home', label: '홈', icon: Home },
  { id: 'groups', to: '/groups', label: '모임', icon: Users },
] as const

export function BottomTabNav() {
  const navigate = useNavigate()
  const location = useLocation()

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-card"
      role="navigation"
      aria-label="하단 내비게이션"
    >
      <div className="mx-auto flex max-w-md items-center justify-around py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
        {tabs.map((tab) => {
          const isActive =
            location.pathname === tab.to || location.pathname.startsWith(`${tab.to}/`)

          return (
            <button
              key={tab.id}
              onClick={() => navigate(tab.to)}
              className={`flex flex-col items-center gap-0.5 px-6 py-1.5 transition-colors ${
                isActive ? 'text-primary' : 'text-muted-foreground'
              }`}
              aria-current={isActive ? 'page' : undefined}
            >
              <tab.icon className="h-5 w-5" strokeWidth={isActive ? 2.5 : 2} />
              <span className="text-xs font-medium">{tab.label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
