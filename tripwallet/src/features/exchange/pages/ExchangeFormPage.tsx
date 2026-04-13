import { ArrowDown, CheckCircle2, Delete, Info } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'

import { ScreenHeader } from '@/components/common/ScreenHeader'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useMyAccountsQuery } from '@/features/accounts/hooks/useAccountHooks'
import type { ExchangeResult } from '@/features/exchange/api/exchangeApi'
import {
  useExchangeMutation,
  useExchangeRateCurrentQuery,
  useExchangeRatesQuery,
} from '@/features/exchange/hooks/useExchangeHooks'
import { formatScaledRateFromUnknown } from '@/features/exchange/utils/reservationFormat'
import { GroupCardPinIndicator } from '@/features/groups/components/card/GroupCardPinIndicator'
import { useGroupAccountStore } from '@/features/groups/stores/useGroupAccountStore'
import { ApiError } from '@/services/api/client'
import { ROUTES } from '@/utils/constants/routes'

const PIN_KEYS: Array<number | 'del'> = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0, 'del']
type ExchangeStep = 'form' | 'password' | 'complete'

function parseRate(value: string | number | undefined): number {
  if (typeof value === 'number') return value
  if (!value) return 0
  const parsed = Number(String(value).replace(/[^0-9+-.]/g, ''))
  return Number.isFinite(parsed) ? parsed : 0
}

export function ExchangeFormPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { currencyCode = 'USD' } = useParams<{ currencyCode: string }>()
  const normalizedCurrencyCode = currencyCode.toUpperCase()
  const prefetchedRate = parseRate(
    (location.state as { prefetchedRate?: string | number } | null)?.prefetchedRate,
  )

  const [step, setStep] = useState<ExchangeStep>('form')
  const [amount, setAmount] = useState('')
  const [password, setPassword] = useState('')
  const [selectedAccountId, setSelectedAccountId] = useState<string>('')
  const [exchangeResult, setExchangeResult] = useState<ExchangeResult | null>(null)
  const [liveRate, setLiveRate] = useState<number>(0)

  const { data: accountsRes, isLoading: isAccountsLoading } = useMyAccountsQuery()
  const groupAccountByGroupId = useGroupAccountStore((state) => state.groupAccountByGroupId)
  const {
    data: currentRateRes,
    refetch: refetchCurrentRate,
    isLoading: isCurrentRateLoading,
    isFetching: isCurrentRateFetching,
  } = useExchangeRateCurrentQuery(normalizedCurrencyCode, { enabled: prefetchedRate <= 0 })
  const { data: ratesRes } = useExchangeRatesQuery()
  const { mutate: requestExchange, isPending: isExchangePending } = useExchangeMutation()

  const accounts = accountsRes?.data ?? []
  const multiCurrencyAccounts = useMemo(
    () => accounts.filter((account) => account.productType?.toUpperCase().includes('MULTI_CURRENCY')),
    [accounts],
  )
  const selectableAccounts = multiCurrencyAccounts.length > 0 ? multiCurrencyAccounts : accounts

  useEffect(() => {
    if (selectableAccounts.length === 0) {
      setSelectedAccountId('')
      return
    }

    const hasSelected = selectableAccounts.some((account) => account.accountId === selectedAccountId)
    if (!hasSelected) {
      setSelectedAccountId(selectableAccounts[0].accountId)
    }
  }, [selectableAccounts, selectedAccountId])

  const selectedAccount = selectableAccounts.find((account) => account.accountId === selectedAccountId)
  const fallbackRate = parseRate(
    ratesRes?.find((item) => item.code.toUpperCase() === normalizedCurrencyCode)?.rate,
  )
  const fetchedRate = parseRate(currentRateRes?.exchangeRate)
  const rate = liveRate || prefetchedRate || fetchedRate || fallbackRate || 0
  const rawCurrentRate = currentRateRes?.exchangeRate
  const rateDisplayText =
    rate > 0
      ? `${formatScaledRateFromUnknown(rate, normalizedCurrencyCode)} KRW`
      : typeof rawCurrentRate === 'string' && rawCurrentRate.trim().length > 0
        ? `${formatScaledRateFromUnknown(rawCurrentRate, normalizedCurrencyCode)} KRW`
        : isCurrentRateLoading || isCurrentRateFetching
          ? '환율 조회 중...'
          : '환율 정보 없음'

  useEffect(() => {
    if (prefetchedRate > 0) {
      setLiveRate(prefetchedRate)
    } else if (fetchedRate > 0) {
      setLiveRate(fetchedRate)
    } else if (fallbackRate > 0) {
      setLiveRate(fallbackRate)
    } else {
      setLiveRate(0)
    }
  }, [prefetchedRate, fetchedRate, fallbackRate])

  const converted = rate > 0 && amount ? (Number(amount.replace(/,/g, '')) / rate).toFixed(2) : '0.00'

  const formatNumber = (value: string) => {
    const numeric = value.replace(/[^\d]/g, '')
    if (!numeric) return ''
    return parseInt(numeric, 10).toLocaleString()
  }

  const formatMoney = (value: number, currency: string) => {
    return `${new Intl.NumberFormat('ko-KR').format(value)} ${currency}`
  }

  const formatDateTime = (isoDateTime: string) => {
    return new Intl.DateTimeFormat('ko-KR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date(isoDateTime))
  }

  const getKrwAmount = () => Number(amount.replace(/,/g, ''))

  const validateExchangeInput = () => {
    if (!selectedAccount) {
      toast.error('환전할 계좌를 먼저 선택해 주세요.')
      return false
    }

    const krwAmount = getKrwAmount()
    if (!Number.isFinite(krwAmount) || krwAmount <= 0) {
      toast.error('환전 금액을 입력해 주세요.')
      return false
    }

    return true
  }

  const handleMoveToPasswordStep = () => {
    if (!validateExchangeInput()) return
    setPassword('')
    setStep('password')
  }

  const handlePasswordInput = (value: number) => {
    if (password.length >= 4) return
    setPassword((prev) => `${prev}${value}`)
  }

  const handlePasswordDelete = () => {
    setPassword((prev) => prev.slice(0, -1))
  }

  const handleSubmitExchange = async () => {
    if (!validateExchangeInput()) return

    if (!/^\d{4}$/.test(password)) {
      toast.error('계좌 비밀번호 4자리를 입력해 주세요.')
      return
    }

    const { data: latestRate } = await refetchCurrentRate()
    const parsedLatestRate = parseRate(latestRate?.exchangeRate)
    if (parsedLatestRate > 0) {
      setLiveRate(parsedLatestRate)
    }

    requestExchange(
      {
        accountId: selectedAccountId,
        payload: {
          fromCurrency: 'KRW',
          toCurrency: normalizedCurrencyCode,
          exchangeAmount: getKrwAmount(),
          password,
        },
      },
      {
        onSuccess: (response) => {
          setExchangeResult(response.data)
          setStep('complete')
          setPassword('')
          toast.success('환전이 완료되었습니다.')
        },
        onError: (error) => {
          if (error instanceof ApiError) {
            const normalized = error.message.toLowerCase()
            const hasPasswordKeyword =
              normalized.includes('password') ||
              normalized.includes('비밀번호') ||
              normalized.includes('pin')
            const isAuthLikeStatus = error.status === 400 || error.status === 401 || error.status === 403

            if (hasPasswordKeyword || isAuthLikeStatus) {
              toast.error('계좌 비밀번호가 올바르지 않습니다.')
              return
            }
          }

          toast.error('환전에 실패했습니다. 잠시 후 다시 시도해 주세요.')
        },
      },
    )
  }

  const targetGroupId = useMemo(() => {
    const accountId = exchangeResult?.accountId ?? selectedAccountId
    if (!accountId) return null

    return (
      Object.entries(groupAccountByGroupId).find(([, reference]) => reference.accountId === accountId)?.[0] ??
      null
    )
  }, [exchangeResult?.accountId, groupAccountByGroupId, selectedAccountId])

  const navigateToGroupHome = () => {
    if (targetGroupId) {
      navigate(ROUTES.groupDetail(targetGroupId))
      return
    }
    navigate(ROUTES.groups)
  }

  const handleBack = () => {
    if (step === 'password') {
      setStep('form')
      return
    }
    if (step === 'complete') {
      navigateToGroupHome()
      return
    }
    navigate(-1)
  }

  const isFormStep = step === 'form'
  const isPasswordStep = step === 'password'
  const isCompleteStep = step === 'complete'

  return (
    <div className="flex min-h-screen flex-col bg-background pb-24">
      <ScreenHeader title="환전" onBack={handleBack} />

      <div className="flex-1 px-5 pt-4">
        {isFormStep ? (
          <>
            <div className="mb-4 rounded-2xl bg-card p-4 shadow-sm">
              <p className="mb-2 text-sm font-semibold text-foreground">출금 계좌 선택</p>
              <Select
                value={selectedAccountId}
                onValueChange={setSelectedAccountId}
                disabled={isAccountsLoading || selectableAccounts.length === 0}
              >
                <SelectTrigger className="h-12 w-full rounded-xl border-border/70 bg-background text-sm font-medium">
                  <SelectValue
                    placeholder={isAccountsLoading ? '계좌 조회 중...' : '환전 계좌를 선택해 주세요'}
                  />
                </SelectTrigger>
                <SelectContent>
                  {selectableAccounts.map((account) => (
                    <SelectItem key={account.accountId} value={account.accountId}>
                      {account.accountNo} ({account.productName})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="rounded-2xl bg-card p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-card-foreground">KRW</span>
                <span className="text-xs text-muted-foreground">계좌: {selectedAccount?.accountNo ?? '-'}</span>
              </div>
              <input
                type="text"
                inputMode="numeric"
                value={amount}
                onChange={(event) => setAmount(formatNumber(event.target.value))}
                placeholder="0"
                className="mt-3 w-full border-none bg-transparent text-3xl font-bold text-foreground placeholder:text-muted-foreground/40 focus:outline-none"
                aria-label="환전 금액"
              />
              <p className="text-sm text-muted-foreground">KRW</p>
            </div>

            <div className="flex items-center justify-center py-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#93C5FD] to-[#60A5FA] shadow-md shadow-[#93C5FD]/20">
                <ArrowDown className="h-5 w-5 text-white" />
              </div>
            </div>

            <div className="rounded-2xl bg-card p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-card-foreground">{normalizedCurrencyCode}</span>
                <span className="text-xs text-muted-foreground">
                  1 {normalizedCurrencyCode} = {rateDisplayText}
                </span>
              </div>
              <p className="mt-3 text-3xl font-bold text-foreground">{converted}</p>
              <p className="text-sm text-muted-foreground">{normalizedCurrencyCode}</p>
            </div>

            <div className="mt-4 rounded-2xl bg-secondary/50 p-4">
              <div className="flex items-center gap-2">
                <Info className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium text-foreground">환전 금액 안내</span>
              </div>
              <div className="mt-3 flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">적용 환율</span>
                  <span className="text-sm font-medium text-foreground">{rateDisplayText}</span>
                </div>
                <div className="border-t border-border pt-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-foreground">환전 신청 원화</span>
                    <span className="text-sm font-bold text-foreground">
                      {amount ? parseInt(amount.replace(/,/g, '') || '0', 10).toLocaleString() : '0'} KRW
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </>
        ) : null}

        {isPasswordStep ? (
          <>
            <div className="rounded-2xl bg-card p-4 shadow-sm">
              <p className="text-sm font-semibold text-foreground">환전 정보 확인</p>
              <div className="mt-3 space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">출금 계좌</span>
                  <span className="font-medium text-foreground">{selectedAccount?.accountNo ?? '-'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">환전 통화</span>
                  <span className="font-medium text-foreground">{normalizedCurrencyCode}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">환전 금액</span>
                  <span className="font-bold text-foreground">
                    {amount ? parseInt(amount.replace(/,/g, '') || '0', 10).toLocaleString() : '0'} KRW
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-4 rounded-2xl bg-card p-4 shadow-sm">
              <p className="text-sm font-semibold text-foreground">계좌 비밀번호 입력</p>
              <p className="mt-1 text-xs text-muted-foreground">숫자 4자리를 눌러 주세요.</p>
              <div className="mt-4">
                <GroupCardPinIndicator length={password.length} />
              </div>

              <div className="mt-4 grid grid-cols-3 gap-3">
                {PIN_KEYS.map((keyValue) =>
                  keyValue === 'del' ? (
                    <button
                      key={keyValue}
                      type="button"
                      onClick={handlePasswordDelete}
                      disabled={password.length === 0 || isExchangePending}
                      className="flex h-12 items-center justify-center rounded-xl bg-secondary text-foreground transition-transform active:scale-[0.98] disabled:opacity-50"
                      aria-label="비밀번호 한 글자 삭제"
                    >
                      <Delete className="h-4 w-4" />
                    </button>
                  ) : (
                    <button
                      key={keyValue}
                      type="button"
                      onClick={() => handlePasswordInput(keyValue)}
                      disabled={password.length >= 4 || isExchangePending}
                      className="h-12 rounded-xl bg-secondary text-base font-bold text-foreground transition-transform active:scale-[0.98] disabled:opacity-50"
                      aria-label={`${keyValue} 입력`}
                    >
                      {keyValue}
                    </button>
                  ),
                )}
              </div>
            </div>
          </>
        ) : null}

        {isCompleteStep ? (
          <div className="flex flex-col items-center rounded-2xl bg-card px-5 py-10 text-center shadow-sm">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
              <CheckCircle2 className="h-9 w-9 text-primary" />
            </div>
            <h2 className="mt-4 text-2xl font-bold text-foreground">환전이 완료되었어요</h2>
            <p className="mt-2 text-sm text-muted-foreground">요청하신 환전이 정상적으로 처리되었습니다.</p>

            <div className="mt-6 w-full rounded-xl bg-secondary/50 p-4 text-left">
              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">적용 환율</span>
                  <span className="font-medium text-foreground">
                    {exchangeResult ? `${formatScaledRateFromUnknown(exchangeResult.exchangeRate, exchangeResult.toCurrency)} KRW` : '-'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">출금 금액</span>
                  <span className="font-medium text-foreground">
                    {exchangeResult
                      ? formatMoney(exchangeResult.fromAmount, exchangeResult.fromCurrency)
                      : '-'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">환전 금액</span>
                  <span className="font-medium text-foreground">
                    {exchangeResult ? formatMoney(exchangeResult.toAmount, exchangeResult.toCurrency) : '-'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">거래 계좌</span>
                  <span className="font-medium text-foreground">{exchangeResult?.accountNo ?? '-'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">원화 잔액</span>
                  <span className="font-medium text-foreground">
                    {exchangeResult
                      ? formatMoney(exchangeResult.fromBalance, exchangeResult.fromCurrency)
                      : '-'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">외화 잔액</span>
                  <span className="font-bold text-foreground">
                    {exchangeResult ? formatMoney(exchangeResult.toBalance, exchangeResult.toCurrency) : '-'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">환전 시각</span>
                  <span className="font-medium text-foreground">
                    {exchangeResult ? formatDateTime(exchangeResult.exchangedAt) : '-'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">거래 번호</span>
                  <span className="font-medium text-foreground">{exchangeResult?.exchangeId ?? '-'}</span>
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </div>

      {!isCompleteStep ? (
        <div className="sticky bottom-20 px-5 py-4">
          <button
            className={`w-full rounded-2xl py-4 text-center text-lg font-bold transition-all ${
              isFormStep
                ? amount && selectedAccount
                  ? 'bg-gradient-to-r from-[#93C5FD] to-[#60A5FA] text-white shadow-lg shadow-[#93C5FD]/30 active:scale-[0.98]'
                  : 'bg-muted text-muted-foreground'
                : password.length === 4
                  ? 'bg-gradient-to-r from-[#93C5FD] to-[#60A5FA] text-white shadow-lg shadow-[#93C5FD]/30 active:scale-[0.98]'
                  : 'bg-muted text-muted-foreground'
            }`}
            disabled={
              isFormStep
                ? !amount || !selectedAccount || isExchangePending
                : password.length !== 4 || isExchangePending
            }
            onClick={isFormStep ? handleMoveToPasswordStep : handleSubmitExchange}
          >
            {isFormStep
              ? '환전 확인'
              : isExchangePending
                ? '환전 진행 중...'
                : '비밀번호 확인 후 환전 신청'}
          </button>
        </div>
      ) : (
        <div className="sticky bottom-20 px-5 py-4">
          <button
            className="w-full rounded-2xl bg-gradient-to-r from-[#93C5FD] to-[#60A5FA] py-4 text-center text-lg font-bold text-white shadow-lg shadow-[#93C5FD]/30 active:scale-[0.98]"
            onClick={navigateToGroupHome}
          >
            모임 홈으로 이동
          </button>
        </div>
      )}
    </div>
  )
}
