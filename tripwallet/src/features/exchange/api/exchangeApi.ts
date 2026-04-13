import { apiGet, apiPost } from "@/services/api/client";
import type { Currency, ExchangeReservation, ReservationCurrencyCode } from "@/features/exchange/types";

type ExchangeRateResponseItem = {
  currency: string;
  currencyName: string;
  exchangeRate: string;
  priceChange: string;
  createdAt: string;
};

type ExchangeRateCurrentResponse = {
  currency: string;
  exchangeRate: number | string;
  currencyName?: string;
  createdAt?: string;
};

type ExchangeRateHistoryResponseItem = {
  currency: string;
  exchangeRate: number | string;
  createdAt: string;
};

export type ExchangeRateCurrent = {
  currency: string;
  exchangeRate: string;
  currencyName?: string;
  createdAt?: string;
};

export type ExchangeRateHistoryPoint = {
  currency: string;
  exchangeRate: number;
  createdAt: string;
};

export type ExchangeRequest = {
  fromCurrency: string;
  toCurrency: string;
  exchangeAmount: number;
  password: string;
};

export type ExchangeResult = {
  exchangeId: number;
  accountId: string;
  accountNo: string;
  fromCurrency: string;
  fromAmount: number;
  fromBalance: number;
  toCurrency: string;
  toAmount: number;
  toBalance: number;
  exchangeRate: number;
  exchangedAt: string;
};

export type ExchangeResponse = {
  status: string;
  data: ExchangeResult;
};

export type ExchangeReservationRequest = {
  toCurrency: string;
  exchangeAmount: number;
  targetRate: number;
  password: string;
};

export type ExchangeReservationResult = {
  reservationId: number;
  financeReservationId: number;
  clubId: string;
  accountId: string;
  accountNo: string;
  toCurrency: string;
  exchangeAmount: number;
  targetRate: number;
  status: string;
  reservedAt: string;
  expiresAt: string;
  completedAt: string | null;
  executedRate: number | null;
  executedKrwAmount: number | null;
  exchangeId: number | null;
};

export type ExchangeReservationResponse = {
  success: boolean;
  message: string;
  data: ExchangeReservationResult;
};

type ExchangeReservationListResponse = {
  success: boolean;
  message: string;
  data: ExchangeReservationResult[] | ExchangeReservationResult | null;
};

const currencyFlagMap: Record<string, string> = {
  USD: "US",
  JPY: "JP",
  EUR: "EU",
  CNY: "CN",
};

function parseNumericValue(value: string): number {
  const sanitized = value.replace(/[^0-9+-.]/g, "");
  const parsed = Number(sanitized);

  return Number.isFinite(parsed) ? parsed : 0;
}

function createSparkline(rate: string): number[] {
  const rateValue = parseNumericValue(rate);
  const volatility = 0.8;

  return Array.from({ length: 10 }, (_, index) => {
    const wave = Math.sin((index + 1) * 0.8) * volatility;
    const drift = (index - 4.5) * 0.05;
    const point = rateValue * (1 + (wave + drift) / 100);
    return Number(point.toFixed(2));
  });
}

function formatPriceChange(value: string): string {
  const numericValue = parseNumericValue(value);
  if (numericValue === 0) {
    return "0.00";
  }

  return `${numericValue > 0 ? "+" : ""}${numericValue.toFixed(2)}`;
}

function toCurrency(item: ExchangeRateResponseItem): Currency {
  const numericPriceChange = parseNumericValue(item.priceChange);
  return {
    code: item.currency,
    name: item.currencyName,
    flag: currencyFlagMap[item.currency] ?? item.currency.slice(0, 2).toUpperCase(),
    rate: item.exchangeRate,
    change: formatPriceChange(item.priceChange),
    up: numericPriceChange >= 0,
    sparkline: createSparkline(item.exchangeRate),
  };
}

export async function getExchangeRates(): Promise<Currency[]> {
  const response = await apiGet<ExchangeRateResponseItem[]>("/finance/rates");
  return response.data.map(toCurrency);
}

export async function getExchangeRateCurrent(currency: string): Promise<ExchangeRateCurrent> {
  const response = await apiGet<ExchangeRateCurrentResponse>(`/finance/rates/${encodeURIComponent(currency)}`);
  const rate = typeof response.data.exchangeRate === "number" ? response.data.exchangeRate.toFixed(2) : String(response.data.exchangeRate);
  return {
    currency: response.data.currency,
    exchangeRate: rate,
    currencyName: response.data.currencyName,
    createdAt: response.data.createdAt,
  };
}

export async function getExchangeRateHistory(currency: string, hours = 24): Promise<ExchangeRateHistoryPoint[]> {
  const searchParams = new URLSearchParams({
    currency,
    hours: String(hours),
  });
  const response = await apiGet<ExchangeRateHistoryResponseItem[]>(`/finance/rates/history?${searchParams.toString()}`);

  return (response.data ?? [])
    .map((point) => ({
      currency: point.currency,
      exchangeRate: typeof point.exchangeRate === "number" ? point.exchangeRate : parseNumericValue(String(point.exchangeRate)),
      createdAt: point.createdAt,
    }))
    .filter((point) => Number.isFinite(point.exchangeRate))
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
}

export async function exchangeCurrency(accountId: string, payload: ExchangeRequest): Promise<ExchangeResponse> {
  return apiPost<ExchangeResponse, ExchangeRequest>(`/finance/exchanges/${encodeURIComponent(accountId)}`, payload);
}

export async function createExchangeReservation(clubId: string, payload: ExchangeReservationRequest): Promise<ExchangeReservationResponse> {
  return apiPost<ExchangeReservationResponse, ExchangeReservationRequest>(`/business/clubs/${encodeURIComponent(clubId)}/exchange-reservations`, payload);
}

function mapReservationStatus(status: string): "active" | "completed" | "cancelled" | "expired" | "failed" {
  const normalized = status.trim().toUpperCase();

  if (normalized === "COMPLETED" || normalized === "EXECUTED" || normalized === "SUCCESS") {
    return "completed";
  }

  if (normalized === "CANCELLED") {
    return "cancelled";
  }

  if (normalized === "EXPIRED") {
    return "expired";
  }

  if (normalized === "FAILED" || normalized === "REJECTED") {
    return "failed";
  }

  return "active";
}

function mapCurrencyName(code: string): string {
  const upper = code.toUpperCase();

  if (upper === "USD") return "미국 달러";
  if (upper === "JPY") return "일본 엔";
  if (upper === "EUR") return "유로";
  if (upper === "CNY") return "중국 위안";

  return upper;
}

function normalizeReservationCurrencyCode(code: string): ReservationCurrencyCode {
  const upper = code.trim().toUpperCase();

  if (upper === "USD" || upper === "JPY" || upper === "EUR" || upper === "CNY") {
    return upper;
  }

  return "USD";
}

function toExchangeReservation(item: ExchangeReservationResult): ExchangeReservation {
  const currencyCode = normalizeReservationCurrencyCode(item.toCurrency);
  const exchangeAmount = Number(item.exchangeAmount ?? 0);
  const targetRate = Number(item.targetRate ?? 0);
  const expectedForeignAmount = Number.isFinite(exchangeAmount) ? exchangeAmount : 0;
  const safeTargetRate = Number.isFinite(targetRate) ? targetRate : 0;
  const executedRate = Number(item.executedRate ?? 0);
  const currentRate = Number.isFinite(executedRate) && executedRate > 0 ? executedRate : safeTargetRate;
  const executedKrwAmount = Number(item.executedKrwAmount ?? 0);
  const krwAmount = Number.isFinite(executedKrwAmount) && executedKrwAmount > 0 ? executedKrwAmount : Number((expectedForeignAmount * safeTargetRate).toFixed(2));

  return {
    id: String(item.reservationId),
    currencyCode,
    currencyName: mapCurrencyName(currencyCode),
    flag: currencyFlagMap[currencyCode] ?? currencyCode.slice(0, 2),
    status: mapReservationStatus(item.status),
    krwAmount,
    requestedRate: safeTargetRate,
    targetRate: safeTargetRate,
    currentRate,
    expectedForeignAmount,
    requestedAt: item.reservedAt,
    executedAt: item.completedAt ?? undefined,
    transactionNumber: String(item.financeReservationId ?? item.reservationId),
    note: item.accountNo ? `Account ${item.accountNo}` : undefined,
  };
}

export async function getExchangeReservations(clubId: string): Promise<ExchangeReservation[]> {
  const response = await apiGet<ExchangeReservationListResponse["data"]>(`/business/clubs/${encodeURIComponent(clubId)}/exchange-reservations`);

  const rawItems = response.data ? (Array.isArray(response.data) ? response.data : [response.data]) : [];

  return rawItems.map(toExchangeReservation);
}

type ExchangeReservationDetailResponse = {
  success: boolean;
  message: string;
  data: ExchangeReservationResult | null;
};

export async function getExchangeReservationDetail(clubId: string, reservationId: string): Promise<ExchangeReservation | null> {
  const response = await apiGet<ExchangeReservationDetailResponse["data"]>(`/business/clubs/${encodeURIComponent(clubId)}/exchange-reservations/${encodeURIComponent(reservationId)}`);

  if (!response.data) {
    return null;
  }

  return toExchangeReservation(response.data);
}
