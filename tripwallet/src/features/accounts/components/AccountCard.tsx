import { type Account } from '../types'

interface AccountCardProps {
  account: Account
  label?: string
}

export function AccountCard({ account, label = '나의 기본 계좌' }: AccountCardProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('ko-KR').format(value)
  }

  return (
    <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-accent via-primary to-primary/80 p-8 text-primary-foreground shadow-xl shadow-primary/10">
      <div className="relative z-10">
        <p className="text-sm font-semibold opacity-90">{label}</p>
        <p className="mt-1 text-xs opacity-70">
          {account.accounAlias} {account.accountNumber}
        </p>

        <div className="mt-8 flex items-baseline gap-2">
          <h2 className="text-4xl font-bold tracking-tight">{formatCurrency(account.balance)}</h2>
          <span className="text-xl font-bold opacity-90">{account.currency || 'KRW'}</span>
        </div>
      </div>

      <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/20" />
      <div className="absolute -bottom-20 -left-10 h-40 w-40 rounded-full bg-black/5" />
      <div className="absolute right-1/4 top-1/4 h-20 w-20 rounded-full bg-white/10 blur-xl" />
    </div>
  )
}
