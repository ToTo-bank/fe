export type Currency = {
  flag: string
  name: string
  code: string
  rate: string
  change: string
  up: boolean
  sparkline: number[]
}

export type CurrencyInfo = {
  flag: string
  name: string
  rate: string
  change: string
  up: boolean
  buyRate: string
  sellRate: string
}

export type ChartPeriod = '1D' | '1W' | '1M'

export type ChartDataPoint = {
  label: string
  rate: number
}

export type ReservationStatus =
  | 'active'
  | 'completed'
  | 'cancelled'
  | 'expired'
  | 'failed'

export type ReservationFilterStatus =
  | 'all'
  | 'active'
  | 'completed'
  | 'expired'

export type ReservationCurrencyCode = 'USD' | 'JPY' | 'EUR' | 'CNY'

export type ReservationCurrency = {
  code: ReservationCurrencyCode
  name: string
  flag: string
  currentRate: number
  previousDayRate: number
  asOf: string
  minTargetRate: number
  maxTargetRate: number
  step: number
  presets: number[]
}

export type ExchangeReservation = {
  id: string
  currencyCode: ReservationCurrencyCode
  currencyName: string
  flag: string
  status: ReservationStatus
  krwAmount: number
  requestedRate: number
  targetRate: number
  currentRate: number
  expectedForeignAmount: number
  requestedAt: string
  executedAt?: string
  transactionNumber: string
  note?: string
}
