import { ArrowRight, Plus, type LucideIcon } from 'lucide-react'

import { cn } from '@/lib/utils'

interface AccountActionButtonsProps {
  onDepositClick: () => void
  onTransferClick: () => void
  className?: string
}

interface ActionButtonProps {
  icon: LucideIcon
  label: string
  onClick: () => void
  iconContainerClassName: string
  iconClassName: string
}

function ActionButton({ icon: Icon, label, onClick, iconContainerClassName, iconClassName }: ActionButtonProps) {
  return (
    <button
      onClick={onClick}
      className="flex h-16 flex-1 items-center gap-3 rounded-2xl bg-card px-4 font-bold text-foreground shadow-sm transition-all hover:bg-muted/50 hover:shadow-md active:scale-95"
    >
      <div className={cn('flex h-8 w-8 items-center justify-center rounded-full', iconContainerClassName)}>
        <Icon className={iconClassName} />
      </div>
      <span>{label}</span>
    </button>
  )
}

export function AccountActionButtons({ onDepositClick, onTransferClick, className }: AccountActionButtonsProps) {
  return (
    <div className={cn('flex gap-4', className)}>
      <ActionButton
        icon={Plus}
        label="입금"
        onClick={onDepositClick}
        iconContainerClassName="bg-secondary/50"
        iconClassName="h-5 w-5 text-primary"
      />
      <ActionButton
        icon={ArrowRight}
        label="이체"
        onClick={onTransferClick}
        iconContainerClassName="bg-muted"
        iconClassName="h-5 w-5 text-muted-foreground"
      />
    </div>
  )
}
