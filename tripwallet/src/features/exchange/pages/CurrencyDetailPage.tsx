import { useMemo } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'

import { ScreenHeader } from '@/components/common/ScreenHeader'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { ExchangeRateAreaChart } from '@/features/exchange/components/ExchangeRateAreaChart'
import {
  useExchangeRateCurrentQuery,
  useExchangeRateHistoryQuery,
} from '@/features/exchange/hooks/useExchangeHooks'
import { formatScaledRateFromUnknown, scaleRateFromUnknown } from '@/features/exchange/utils/reservationFormat'
import { ROUTES } from '@/utils/constants/routes'

const currencyNameMap: Record<string, string> = {
  USD: '미국 달러',
  JPY: '일본 엔',
  EUR: '유로',
  CNY: '중국 위안',
}

const currencyFlagMap: Record<string, string> = {
  USD: 'US',
  JPY: 'JP',
  EUR: 'EU',
  CNY: 'CN',
}

function buildFallbackChartData(baseRate: number) {
  return Array.from({ length: 5 }, (_, index) => ({
    label: `${index + 1}`,
    rate: Number((baseRate + Math.sin(index * 0.9) * 0.8).toFixed(2)),
  }))
}

function formatChartRate(value: number) {
  return new Intl.NumberFormat('ko-KR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)
}

function toTimeLabel(createdAt: string, index: number): string {
  const date = new Date(createdAt)
  if (Number.isNaN(date.getTime())) {
    return `${index + 1}`
  }

  const hour = String(date.getHours()).padStart(2, '0')
  const minute = String(date.getMinutes()).padStart(2, '0')
  return `${hour}:${minute}`
}

export function CurrencyDetailPage() {
  const navigate = useNavigate()
  const { currencyCode = 'USD' } = useParams<{ currencyCode: string }>()
  const normalizedCurrencyCode = currencyCode.toUpperCase()
  const historyRangeHours = 24
  const {
    data: current,
    isLoading: isExchangeRateCurrentLoading,
    isError: isExchangeRateCurrentError,
    refetch: refetchExchangeRateCurrent,
  } = useExchangeRateCurrentQuery(normalizedCurrencyCode)
  const { data: history = [] } = useExchangeRateHistoryQuery(normalizedCurrencyCode, historyRangeHours)

  const chartData = useMemo(() => {
    if (!current) return []
    if (history.length > 0) {
      return history.map((point, index) => ({
        label: toTimeLabel(point.createdAt, index),
        rate: scaleRateFromUnknown(point.exchangeRate, normalizedCurrencyCode),
      }))
    }
    return buildFallbackChartData(scaleRateFromUnknown(current.exchangeRate, normalizedCurrencyCode))
  }, [current, history, normalizedCurrencyCode])

  const currentRate = current?.exchangeRate ?? '0'
  const currentRateNumber = scaleRateFromUnknown(currentRate, normalizedCurrencyCode)
  const maxRate = chartData.length ? Math.max(...chartData.map((point) => point.rate)) : currentRateNumber
  const minRate = chartData.length ? Math.min(...chartData.map((point) => point.rate)) : currentRateNumber
  const currencyName = currencyNameMap[normalizedCurrencyCode] ?? normalizedCurrencyCode
  const currencyFlag = currencyFlagMap[normalizedCurrencyCode] ?? normalizedCurrencyCode.slice(0, 2)

  const handleNavigateToExchangeForm = async () => {
    const { data: latestRate, error } = await refetchExchangeRateCurrent()

    if (error || !latestRate) {
      toast.error('최신 환율 조회에 실패했습니다. 잠시 후 다시 시도해 주세요.')
      return
    }

    navigate(ROUTES.exchangeForm(normalizedCurrencyCode), {
      state: {
        prefetchedRate: latestRate.exchangeRate,
      },
    })
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      <ScreenHeader title={`${currencyName} (${normalizedCurrencyCode})`} onBack={() => navigate(-1)} />

      {isExchangeRateCurrentLoading ? (
        <div className="px-5 pt-6">
          <Card className="rounded-2xl py-8">
            <CardContent className="px-4 text-center">
              <div className="mx-auto h-7 w-7 animate-spin rounded-full border-4 border-primary border-t-transparent" />
              <p className="mt-3 text-sm text-muted-foreground">환율 상세 정보를 불러오는 중이에요.</p>
            </CardContent>
          </Card>
        </div>
      ) : isExchangeRateCurrentError || !current ? (
        <div className="px-5 pt-6">
          <Card className="rounded-2xl py-8">
            <CardContent className="px-4 text-center">
              <p className="text-sm font-semibold text-foreground">환율 상세 정보를 불러오지 못했어요</p>
              <p className="mt-1 text-xs text-muted-foreground">잠시 후 다시 시도해 주세요.</p>
            </CardContent>
          </Card>
        </div>
      ) : (
        <>
          <div className="px-5 pt-2">
            <div className="flex items-center gap-3">
              <span className="text-3xl font-semibold">{currencyFlag}</span>
              <div>
                <p className="text-3xl font-bold text-foreground">
                  {formatScaledRateFromUnknown(current.exchangeRate, normalizedCurrencyCode)}
                  <span className="ml-1 text-lg font-normal text-muted-foreground">KRW</span>
                </p>
              </div>
            </div>
          </div>

          <div className="px-5 pt-4">
            <div className="rounded-2xl bg-card p-4 shadow-sm">
              <ExchangeRateAreaChart data={chartData} height={200} />
              <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                <span>최저 {formatChartRate(minRate)}</span>
                <span>최고 {formatChartRate(maxRate)}</span>
              </div>
              <p className="mt-1 text-right text-[11px] text-muted-foreground">
                최근 {historyRangeHours}시간 (10분 단위)
              </p>
            </div>
          </div>
        </>
      )}

      <div className="space-y-2 px-5 pb-4 pt-5">
        <Button
          type="button"
          variant="gradient"
          size="lg"
          className="h-12 w-full rounded-2xl text-base font-semibold"
          onClick={handleNavigateToExchangeForm}
        >
          지금 환전하기
        </Button>
        <Button
          type="button"
          variant="outline"
          size="lg"
          className="h-12 w-full rounded-2xl text-base font-semibold"
          onClick={() => navigate(ROUTES.exchangeReservationCreate)}
        >
          원하는 환율 예약하기
        </Button>
      </div>
    </div>
  )
}
