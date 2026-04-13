import type {
  ReservationCurrency,
  ReservationCurrencyCode,
  ReservationFilterStatus,
  ReservationStatus,
} from '@/features/exchange/types'

export const reservationStatusLabelMap: Record<ReservationStatus, string> = {
  active: '예약 진행중',
  completed: '환전 완료',
  cancelled: '취소',
  expired: '만료',
  failed: '실패',
}

export const reservationFilterTabs: Array<{
  value: ReservationFilterStatus
  label: string
}> = [
  { value: 'all', label: '전체' },
  { value: 'active', label: '진행중' },
  { value: 'completed', label: '완료' },
  { value: 'expired', label: '만료' },
]

const reservationCurrencies: ReservationCurrency[] = [
  {
    code: 'USD',
    name: '미국 달러',
    flag: 'US',
    currentRate: 1380.2,
    previousDayRate: 1387.9,
    asOf: '2026-03-13T10:10:00+09:00',
    minTargetRate: 1320,
    maxTargetRate: 1420,
    step: 0.1,
    presets: [-5, -10, -15],
  },
  {
    code: 'JPY',
    name: '일본 엔',
    flag: 'JP',
    currentRate: 9.28,
    previousDayRate: 9.34,
    asOf: '2026-03-13T10:10:00+09:00',
    minTargetRate: 8.8,
    maxTargetRate: 9.8,
    step: 0.01,
    presets: [-0.03, -0.05, -0.1],
  },
  {
    code: 'EUR',
    name: '유로',
    flag: 'EU',
    currentRate: 1498.7,
    previousDayRate: 1492.6,
    asOf: '2026-03-13T10:10:00+09:00',
    minTargetRate: 1420,
    maxTargetRate: 1560,
    step: 0.1,
    presets: [-8, -15, -25],
  },
  {
    code: 'CNY',
    name: '중국 위안',
    flag: 'CN',
    currentRate: 190.6,
    previousDayRate: 191.4,
    asOf: '2026-03-13T10:10:00+09:00',
    minTargetRate: 182,
    maxTargetRate: 198,
    step: 0.1,
    presets: [-1, -2, -3],
  },
]

export const reservationNoticeItems = [
  '목표 환율에 도달하면 자동으로 환전이 실행됩니다.',
  '완료 시 계좌 잔액과 거래 내역이 반영됩니다.',
  '만료 또는 실패 상태는 예약 상세에서 확인할 수 있습니다.',
]

export function getReservationCurrency(code: ReservationCurrencyCode) {
  return reservationCurrencies.find((currency) => currency.code === code) ?? reservationCurrencies[0]
}

export function getReservationCurrencies() {
  return reservationCurrencies
}
