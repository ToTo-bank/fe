import { CalendarClock, Search, TrendingDown, TrendingUp } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { getExchangeReservations } from '@/features/exchange/api/exchangeApi'
import { ExchangeRateAreaChart } from '@/features/exchange/components/ExchangeRateAreaChart'
import {
  exchangeKeys,
  useExchangeRateHistoryMapQuery,
  useExchangeRatesQuery,
} from '@/features/exchange/hooks/useExchangeHooks'
import { formatScaledRateFromUnknown, scaleRateFromUnknown } from '@/features/exchange/utils/reservationFormat'
import { useCurrentClubId } from '@/features/groups/hooks/useGroupClubId'
import { ROUTES } from '@/utils/constants/routes'

const currencyAliases: Record<string, string[]> = {
  USD: ['달러', 'dollar', 'usd', '미국'],
  JPY: ['엔', 'yen', 'jpy', '일본'],
  EUR: ['유로', 'euro', 'eur'],
  CNY: ['위안', 'yuan', 'cny', '중국'],
}

export function ExchangeRatesPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const clubId = useCurrentClubId({ allowGroupIdAsClubId: true })
  const [searchQuery, setSearchQuery] = useState('')
  const {
    data: currencies = [],
    isLoading: isExchangeRatesLoading,
    isError: isExchangeRatesError,
  } = useExchangeRatesQuery()
  const { historyByCurrency } = useExchangeRateHistoryMapQuery(
    currencies.map((currency) => currency.code),
    24,
  )

  const currenciesWithHistoryChart = useMemo(
    () =>
      currencies.map((currency) => {
        const history = historyByCurrency[currency.code] ?? []
        const historyChart = history.map((point) => ({
          label: point.createdAt,
          rate: scaleRateFromUnknown(point.exchangeRate, currency.code),
        }))

        return {
          ...currency,
          historyChart: historyChart.length
            ? historyChart
            : currency.sparkline.map((rate, index) => ({
                label: `${index}`,
                rate: scaleRateFromUnknown(rate, currency.code),
              })),
        }
      }),
    [currencies, historyByCurrency],
  )

  const normalizedQuery = searchQuery.trim().toLowerCase()

  const filteredCurrencies = useMemo(() => {
    if (!normalizedQuery) return currenciesWithHistoryChart

    return currenciesWithHistoryChart.filter((currency) => {
      const alias = currencyAliases[currency.code] ?? []
      const haystack = [currency.name, currency.code, ...alias].join(' ').toLowerCase()
      return haystack.includes(normalizedQuery)
    })
  }, [currenciesWithHistoryChart, normalizedQuery])

  const handleReservationHistoryClick = async () => {
    if (clubId) {
      await queryClient.prefetchQuery({
        queryKey: exchangeKeys.reservations(clubId),
        queryFn: () => getExchangeReservations(clubId),
      })
    }

    navigate(ROUTES.exchangeReservations, {
      state: { clubId: clubId ?? null },
    })
  }

  return (
    <div className="scrollbar-hide min-h-screen overflow-y-auto pb-24">
      <div className="px-5 pb-2 pt-4">
        <h1 className="text-2xl font-bold text-foreground">환율</h1>
        <p className="mt-1 text-sm text-muted-foreground">실시간 통화 시장 환율</p>
      </div>

      <div className="px-5 pt-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="통화 검색"
            className="h-11 rounded-xl bg-card pl-9"
            aria-label="통화 검색"
          />
        </div>
      </div>

      <div className="px-5 pt-5">
        {isExchangeRatesLoading ? (
          <Card className="rounded-2xl py-8">
            <CardContent className="px-4 text-center">
              <div className="mx-auto h-7 w-7 animate-spin rounded-full border-4 border-primary border-t-transparent" />
              <p className="mt-3 text-sm text-muted-foreground">환율 정보를 불러오는 중이에요.</p>
            </CardContent>
          </Card>
        ) : isExchangeRatesError ? (
          <Card className="rounded-2xl py-8">
            <CardContent className="px-4 text-center">
              <p className="text-sm font-semibold text-foreground">환율 정보를 불러오지 못했어요</p>
              <p className="mt-1 text-xs text-muted-foreground">잠시 후 다시 시도해 주세요.</p>
            </CardContent>
          </Card>
        ) : filteredCurrencies.length ? (
          <div className="flex flex-col gap-3">
            {filteredCurrencies.map((currency) => (
              <button
                key={currency.code}
                onClick={() => navigate(ROUTES.currencyDetail(currency.code))}
                className="flex items-center justify-between rounded-2xl bg-card p-4 shadow-sm transition-all active:scale-[0.98]"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-secondary text-xs font-semibold">
                    {currency.flag}
                  </div>
                  <div className="text-left">
                    <p className="font-semibold text-card-foreground">{currency.name}</p>
                    <p className="text-xs text-muted-foreground">{currency.code}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="h-10 w-20 flex-shrink-0">
                    <ExchangeRateAreaChart
                      data={currency.historyChart}
                      height={40}
                      compact
                      strokeColor={currency.up ? '#60A5FA' : '#F87171'}
                    />
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-card-foreground">
                      {formatScaledRateFromUnknown(currency.rate, currency.code)}
                    </p>
                    <div className="flex items-center justify-end gap-0.5">
                      {currency.up ? (
                        <TrendingUp className="h-3 w-3 text-primary" />
                      ) : (
                        <TrendingDown className="h-3 w-3 text-destructive" />
                      )}
                      <span className={`text-xs font-medium ${currency.up ? 'text-primary' : 'text-destructive'}`}>
                        {currency.change}
                      </span>
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <Card className="rounded-2xl py-8">
            <CardContent className="px-4 text-center">
              <p className="text-sm font-semibold text-foreground">검색 결과가 없어요</p>
              <p className="mt-1 text-xs text-muted-foreground">통화명 또는 코드로 다시 검색해 주세요.</p>
            </CardContent>
          </Card>
        )}
      </div>

      <div className="px-5 pt-5">
        <div className="rounded-2xl border border-primary/15 bg-gradient-to-r from-primary/10 to-card p-4">
          <p className="text-sm font-semibold text-foreground">원하는 환율 예약</p>
          <p className="mt-1 text-xs text-muted-foreground">목표 환율 도달 시 자동으로 환전이 체결됩니다.</p>
          <Button
            type="button"
            variant="gradient"
            className="mt-3 h-10 w-full rounded-2xl text-sm font-semibold"
            onClick={() => navigate(ROUTES.exchangeReservationCreate)}
          >
            <CalendarClock className="h-4 w-4" />
            원하는 환율에 예약하기
          </Button>
          <Button
            type="button"
            variant="outline"
            className="mt-2 h-10 w-full rounded-2xl text-sm font-semibold"
            onClick={handleReservationHistoryClick}
          >
            내 환전 예약 내역
          </Button>
        </div>
      </div>
    </div>
  )
}
