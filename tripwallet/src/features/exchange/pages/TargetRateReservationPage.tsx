import { AlertCircle, Info, TrendingDown, TrendingUp } from "lucide-react";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import { ScreenHeader } from "@/components/common/ScreenHeader";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { ExchangeInfoRow } from "@/features/exchange/components/reservation/ExchangeInfoRow";
import {
  useExchangeRateCurrentQuery,
  useExchangeRatesQuery,
} from "@/features/exchange/hooks/useExchangeHooks";
import {
  formatForeignAmount,
  formatKrw,
  formatRate,
  getRateChangeText,
  getRateDelta,
} from "@/features/exchange/utils/reservationFormat";
import {
  getReservationCurrency,
  getReservationCurrencies,
  reservationNoticeItems,
} from "@/features/exchange/constants/reservationUi";
import type { ReservationCurrencyCode } from "@/features/exchange/types";
import { ROUTES } from "@/utils/constants/routes";

function formatKrwInput(rawInput: string) {
  if (!rawInput) return "";
  return new Intl.NumberFormat("ko-KR").format(Number(rawInput));
}

function getRatePrecision(step: number) {
  if (step >= 1) return 0;
  return step >= 0.1 ? 1 : 2;
}

function sanitizeRateInput(rawInput: string) {
  const cleaned = rawInput.replace(/[^\d.]/g, "");
  const [integerPart, decimalPart] = cleaned.split(".");
  if (!decimalPart) return integerPart;
  return `${integerPart}.${decimalPart.slice(0, 2)}`;
}

function parseRate(value: string | number | undefined) {
  if (typeof value === "number") return value;
  if (!value) return 0;
  const text = String(value);
  const matched = text.match(/[-+]?\d{1,3}(?:,\d{3})*(?:\.\d+)?|[-+]?\d+(?:\.\d+)?/);
  if (!matched) return 0;
  const parsed = Number(matched[0].replace(/,/g, ""));
  return Number.isFinite(parsed) ? parsed : 0;
}

export function TargetRateReservationPage() {
  const navigate = useNavigate();
  const [currencyCode, setCurrencyCode] = useState<ReservationCurrencyCode>("USD");
  const [krwRawInput, setKrwRawInput] = useState("1000000");
  const [isNavigating, setIsNavigating] = useState(false);
  const reservationCurrencies = getReservationCurrencies();

  const { data: currentRateRes } = useExchangeRateCurrentQuery(currencyCode, { enabled: true });
  const { data: ratesRes } = useExchangeRatesQuery();

  const currency = useMemo(() => getReservationCurrency(currencyCode), [currencyCode]);
  const listRate = ratesRes?.find((item) => item.code.toUpperCase() === currencyCode);
  const currentRateFromApi = parseRate(currentRateRes?.exchangeRate);
  const currentRateFromList = parseRate(listRate?.rate);
  const currentRate = currentRateFromApi > 0 ? currentRateFromApi : currentRateFromList;
  const hasCurrentRate = currentRate > 0;
  const currentRateDisplayValue = hasCurrentRate ? formatRate(currentRate, currency.code) : null;

  const rateChangeFromApi = parseRate(listRate?.change);
  const previousDayRate =
    hasCurrentRate && Number.isFinite(rateChangeFromApi)
      ? Number((currentRate - rateChangeFromApi).toFixed(2))
      : currency.previousDayRate;
  const rateAsOf = currentRateRes?.createdAt ?? currency.asOf;

  const precision = getRatePrecision(currency.step);
  const defaultTargetRate = Number((currentRate + currency.presets[1]).toFixed(precision));
  const [targetRateRawInput, setTargetRateRawInput] = useState(String(defaultTargetRate));
  const minTargetRate = hasCurrentRate
    ? Math.min(currency.minTargetRate, Number((currentRate * 0.9).toFixed(precision)))
    : currency.minTargetRate;
  const maxTargetRate = hasCurrentRate
    ? Math.max(currency.maxTargetRate, Number((currentRate * 1.1).toFixed(precision)))
    : currency.maxTargetRate;

  const krwAmount = Number(krwRawInput || 0);
  const parsedTargetRate = Number(targetRateRawInput || 0);
  const targetRate = Number((parsedTargetRate || defaultTargetRate).toFixed(precision));
  const expectedForeignAmount = targetRate ? krwAmount / targetRate : 0;
  const rateDelta = getRateDelta(currentRate, targetRate);

  const isTargetRateInRange = targetRate >= minTargetRate && targetRate <= maxTargetRate;
  const isAmountInRange = krwAmount >= 10000;
  const isTargetRateAggressive = targetRate < currentRate * 0.85;
  const ctaDisabled = !isAmountInRange || !isTargetRateInRange || isNavigating || !targetRate || !hasCurrentRate;

  const handleCurrencySelect = (nextCode: ReservationCurrencyCode) => {
    setCurrencyCode(nextCode);
    const nextCurrency = getReservationCurrency(nextCode);
    const nextPrecision = getRatePrecision(nextCurrency.step);
    const nextRateFromList = parseRate(
      ratesRes?.find((item) => item.code.toUpperCase() === nextCode)?.rate,
    );
    const nextCurrentRate = nextRateFromList > 0 ? nextRateFromList : nextCurrency.currentRate;
    const nextTarget = Number((nextCurrentRate + nextCurrency.presets[1]).toFixed(nextPrecision));
    setTargetRateRawInput(String(nextTarget));
  };

  const handleTargetRateFromSlider = (nextRate: number) => {
    setTargetRateRawInput(String(Number(nextRate.toFixed(precision))));
  };

  const handleMoveToPasswordPage = () => {
    if (ctaDisabled) return;
    setIsNavigating(true);
    navigate(ROUTES.exchangeReservationPassword, {
      state: {
        toCurrency: currency.code,
        exchangeAmount: Number(expectedForeignAmount.toFixed(2)),
        targetRate,
        krwAmount,
      },
    });
    setIsNavigating(false);
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      <ScreenHeader title="원하는 환율에 환전 예약" onBack={() => navigate(-1)} />

      <main className="space-y-4 px-5 pb-24 pt-2">
        <Card className="gap-4 rounded-2xl border-border/70 py-4">
          <CardHeader className="px-4">
            <CardTitle className="text-base font-semibold">현재 환율</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 px-4">
            <div className="flex items-center justify-between">
              <p className="text-2xl font-bold text-foreground">
                {hasCurrentRate
                  ? `1 ${currency.code} = ${currentRateDisplayValue} KRW`
                  : "실시간 환율 조회 중..."}
              </p>
              <Badge
                className={
                  currentRate >= previousDayRate
                    ? "border-transparent bg-primary/10 text-primary"
                    : "border-transparent bg-destructive/10 text-destructive"
                }
              >
                {currentRate >= previousDayRate ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                {getRateChangeText(currentRate, previousDayRate, currency.code)}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground">기준 시각 {new Date(rateAsOf).toLocaleString("ko-KR")}</p>
          </CardContent>
        </Card>

        <Card className="gap-4 rounded-2xl border-border/70 py-4">
          <CardHeader className="px-4">
            <CardTitle className="text-base font-semibold">환전 통화</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-4 gap-2 px-4">
            {reservationCurrencies.map((item) => (
              <Button
                key={item.code}
                type="button"
                variant={currencyCode === item.code ? "default" : "outline"}
                className="h-11 rounded-xl text-sm font-semibold"
                onClick={() => handleCurrencySelect(item.code)}
              >
                {item.code}
              </Button>
            ))}
          </CardContent>
        </Card>

        <Card className="gap-4 rounded-2xl border-border/70 py-4">
          <CardHeader className="px-4">
            <CardTitle className="text-base font-semibold">예약 금액 입력</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 px-4">
            <div>
              <label className="mb-2 block text-sm text-muted-foreground" htmlFor="krw-input">
                보낼 금액 (KRW)
              </label>
              <Input
                id="krw-input"
                inputMode="numeric"
                value={formatKrwInput(krwRawInput)}
                onChange={(event) => setKrwRawInput(event.target.value.replace(/[^\d]/g, ""))}
                placeholder="최소 10,000"
                className="h-12 rounded-xl text-base font-semibold"
                aria-describedby="krw-input-help"
              />
              <p id="krw-input-help" className="mt-1 text-xs text-muted-foreground">
                최소 예약 가능 금액은 10,000 KRW입니다.
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm text-muted-foreground" htmlFor="target-rate-input">
                목표 환율 (1 {currency.code} 당 KRW)
              </label>
              <Input
                id="target-rate-input"
                inputMode="decimal"
                value={targetRateRawInput}
                onChange={(event) => setTargetRateRawInput(sanitizeRateInput(event.target.value))}
                className="h-12 rounded-xl text-base font-semibold"
              />
              <div className="mt-3 space-y-3">
                <Slider
                  value={[targetRate]}
                  min={minTargetRate}
                  max={maxTargetRate}
                  step={currency.step}
                  onValueChange={([nextValue]) => handleTargetRateFromSlider(nextValue)}
                />
                <div className="grid grid-cols-3 gap-2">
                  {currency.presets.map((preset) => {
                    const presetRate = Number((currentRate + preset).toFixed(precision));
                    return (
                      <Button
                        key={preset}
                        type="button"
                        variant="secondary"
                        className="h-9 rounded-lg text-xs"
                        onClick={() => setTargetRateRawInput(String(presetRate))}
                      >
                        {preset > 0 ? "+" : ""}
                        {preset}
                      </Button>
                    );
                  })}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="gap-4 rounded-2xl border-border/70 py-4">
          <CardHeader className="px-4">
            <CardTitle className="text-base font-semibold">목표 환율 대비 예상 환전 금액</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 px-4">
            <div className="rounded-xl bg-secondary/40 p-3">
              <p className="text-sm font-medium text-foreground">
                {rateDelta > 0
                  ? `현재 환율보다 ${formatRate(rateDelta, currency.code)} 높게 예약`
                  : `현재 환율보다 ${formatRate(Math.abs(rateDelta), currency.code)} 낮게 예약`}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                설정 환율: 1 {currency.code} = {formatRate(targetRate, currency.code)} KRW
              </p>
            </div>

            <ExchangeInfoRow label="환전 예정 원화 금액" value={formatKrw(krwAmount)} />
            <ExchangeInfoRow label="예상 외화 수령" value={formatForeignAmount(expectedForeignAmount, currency.code)} highlight />
          </CardContent>
        </Card>

        <Alert className="rounded-2xl border border-primary/20 bg-primary/5">
          <Info className="h-4 w-4 text-primary" />
          <AlertTitle className="text-sm font-semibold text-foreground">자동 환전 예약 안내</AlertTitle>
          <AlertDescription>
            설정한 목표 환율에 도달하면 자동으로 환전이 실행됩니다. 예약 내역은 목록에서 언제든지 확인할 수 있습니다.
          </AlertDescription>
        </Alert>

        {isTargetRateAggressive ? (
          <Alert className="rounded-2xl border border-amber-200 bg-amber-50/80">
            <AlertCircle className="h-4 w-4 text-amber-700" />
            <AlertTitle className="text-sm font-semibold text-amber-800">목표 환율이 너무 낮아요</AlertTitle>
            <AlertDescription className="text-amber-800/90">
              현재 환율과 차이가 큰 목표 환율입니다. 예약 유효 기간과 시장 변동성을 함께 확인해 주세요.
            </AlertDescription>
          </Alert>
        ) : null}

        <Card className="gap-4 rounded-2xl border-border/70 py-4">
          <CardHeader className="px-4">
            <CardTitle className="text-base font-semibold">유의사항</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 px-4">
            {reservationNoticeItems.map((notice) => (
              <p key={notice} className="text-sm text-muted-foreground">
                · {notice}
              </p>
            ))}
          </CardContent>
        </Card>
      </main>

      <div className="fixed bottom-16 left-0 right-0 z-30 mx-auto w-full max-w-md bg-background/92 px-5 pb-4 pt-3 backdrop-blur-sm">
        <Button
          type="button"
          variant="gradient"
          size="lg"
          className="h-14 w-full rounded-2xl text-base font-semibold shadow-lg shadow-primary/20"
          disabled={ctaDisabled}
          onClick={handleMoveToPasswordPage}
        >
          {isNavigating ? "다음 단계로 이동 중..." : "자동환전 예약하기"}
        </Button>
      </div>
    </div>
  );
}
