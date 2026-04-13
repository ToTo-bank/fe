import { cn } from '@/lib/utils'

interface ExchangeInfoRowProps {
  label: string
  value: string
  className?: string
  highlight?: boolean
}

export function ExchangeInfoRow({
  label,
  value,
  className,
  highlight = false,
}: ExchangeInfoRowProps) {
  return (
    <div className={cn('flex items-center justify-between gap-3', className)}>
      <span className="text-sm text-muted-foreground">{label}</span>
      <span
        className={cn(
          'text-sm font-medium text-foreground',
          highlight && 'text-base font-semibold',
        )}
      >
        {value}
      </span>
    </div>
  )
}
