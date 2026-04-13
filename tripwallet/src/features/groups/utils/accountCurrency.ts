import type { AccountCurrency } from '@/features/groups/types'
import type { MultiCurrencyBalanceItem } from '@/features/groups/types/groupAccount'

const CURRENCY_META: Record<string, { flag: string; name: string }> = {
  KRW: { flag: 'KR', name: '대한민국 원화' },
  JPY: { flag: 'JP', name: '일본 엔화' },
  USD: { flag: 'US', name: '미국 달러' },
  EUR: { flag: 'EU', name: '유로' },
  CNY: { flag: 'CN', name: '중국 위안화' },
  GBP: { flag: 'GB', name: '영국 파운드' },
  TWD: { flag: 'TW', name: '대만 달러' },
  THB: { flag: 'TH', name: '태국 바트' },
  VND: { flag: 'VN', name: '베트남 동' },
}

export function toAccountCurrencies(balance: MultiCurrencyBalanceItem[] = []): AccountCurrency[] {
  return balance.map((item) => {
    const code = item.currency.toUpperCase()
    const meta = CURRENCY_META[code] ?? { flag: 'UN', name: code }

    return {
      flag: meta.flag,
      name: meta.name,
      code,
      amount: item.amount,
    }
  })
}
