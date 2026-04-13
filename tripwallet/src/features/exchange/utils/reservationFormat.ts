import type { ReservationCurrencyCode } from '@/features/exchange/types'

const numberFormatter = new Intl.NumberFormat('ko-KR')

const ratePrecisionMap: Record<ReservationCurrencyCode, number> = {
  USD: 2,
  JPY: 2,
  EUR: 2,
  CNY: 2,
}

const foreignPrecisionMap: Record<ReservationCurrencyCode, number> = {
  USD: 2,
  JPY: 0,
  EUR: 2,
  CNY: 2,
}

function getRateMultiplier(currencyCode: string) {
  const normalized = currencyCode.toUpperCase()
  if (normalized === 'CNY') return 1000
  if (normalized === 'USD' || normalized === 'EUR' || normalized === 'JPY') return 100
  return 1
}

function scaleRate(value: number, currencyCode: string) {
  return value * getRateMultiplier(currencyCode)
}

function parseNumericRate(value: string | number | undefined) {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : 0
  }
  if (!value) return 0

  const text = String(value)
  const matched = text.match(/[-+]?\d{1,3}(?:,\d{3})*(?:\.\d+)?|[-+]?\d+(?:\.\d+)?/)
  if (!matched) return 0

  const parsed = Number(matched[0].replace(/,/g, ''))
  return Number.isFinite(parsed) ? parsed : 0
}

export function scaleRateFromUnknown(value: string | number | undefined, currencyCode: string) {
  const parsed = parseNumericRate(value)
  return scaleRate(parsed, currencyCode)
}

export function formatNumber(value: number) {
  return numberFormatter.format(value)
}

export function formatKrw(value: number) {
  return `${formatNumber(Math.round(value))} KRW`
}

export function formatRate(value: number, currencyCode: ReservationCurrencyCode) {
  const precision = ratePrecisionMap[currencyCode]
  const scaled = scaleRate(value, currencyCode)
  return new Intl.NumberFormat('ko-KR', {
    minimumFractionDigits: precision,
    maximumFractionDigits: precision,
  }).format(scaled)
}

export function formatScaledRateFromUnknown(value: string | number | undefined, currencyCode: string) {
  const scaled = scaleRateFromUnknown(value, currencyCode)
  return new Intl.NumberFormat('ko-KR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(scaled)
}

export function formatForeignAmount(value: number, currencyCode: ReservationCurrencyCode) {
  const precision = foreignPrecisionMap[currencyCode]
  return `${new Intl.NumberFormat('ko-KR', {
    minimumFractionDigits: precision,
    maximumFractionDigits: precision,
  }).format(value)} ${currencyCode}`
}

export function formatDateTime(isoDateTime: string) {
  return new Intl.DateTimeFormat('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date(isoDateTime))
}

export function getRateDelta(currentRate: number, targetRate: number) {
  return Number((currentRate - targetRate).toFixed(2))
}

export function getRateChangeText(
  currentRate: number,
  previousDayRate: number,
  currencyCode: ReservationCurrencyCode,
) {
  const delta = Number((currentRate - previousDayRate).toFixed(2))

  if (delta === 0) {
    return `전일 대비 변동 없음 (${formatRate(currentRate, currencyCode)})`
  }

  const sign = delta > 0 ? '+' : '-'
  return `전일 대비 ${sign}${formatRate(Math.abs(delta), currencyCode)}`
}
