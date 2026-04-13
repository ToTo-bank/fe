import { ApiError, apiGet, apiPost } from "@/services/api/client";

export const GROUP_CARD_PRODUCT_ID = "1";

export interface IssueGroupCardRequest {
  accountId: string;
  productId: string;
  cardPassword: string;
}

export interface IssueGroupCardResponse {
  cardId: string;
  accountId: string;
  productId: string;
  userId: string;
}

export interface GetMyCardResponse {
  cardId: string;
  cardNumber?: string;
  fullCardNumber?: string;
  maskedCardNumber?: string;
}

export interface CardTransactionsQueryParams {
  startDate?: string;
  endDate?: string;
}

export interface CardTransactionResponse {
  transactionId: string;
  franchiseId: string;
  franchiseName: string;
  amount: number;
  currency: string;
  createdAt: string;
}

export interface GetCardTransactionsResponse {
  cardId: string;
  transactions: CardTransactionResponse[];
}

interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function unwrapApiData<T>(payload: unknown): T {
  if (payload && typeof payload === "object") {
    const value = payload as Record<string, unknown>;
    const nestedData = value.data;

    if (nestedData && typeof nestedData === "object") {
      return nestedData as T;
    }

    return value as T;
  }

  throw new Error("API response is invalid.");
}

function isValidDateString(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) {
    return false;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  const parsed = new Date(Date.UTC(year, month - 1, day));
  if (Number.isNaN(parsed.getTime())) {
    return false;
  }

  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() + 1 === month &&
    parsed.getUTCDate() === day
  );
}

function buildCardTransactionsQueryString(params?: CardTransactionsQueryParams): string {
  if (!params) {
    return "";
  }

  const { startDate, endDate } = params;
  const hasStartDate = isNonEmptyString(startDate);
  const hasEndDate = isNonEmptyString(endDate);

  if (!hasStartDate && !hasEndDate) {
    return "";
  }

  if (hasStartDate !== hasEndDate) {
    throw new Error("startDate and endDate must be provided together.");
  }

  const normalizedStartDate = startDate!.trim();
  const normalizedEndDate = endDate!.trim();

  if (!isValidDateString(normalizedStartDate) || !isValidDateString(normalizedEndDate)) {
    throw new Error("startDate and endDate must follow YYYY-MM-DD format.");
  }

  if (normalizedStartDate > normalizedEndDate) {
    throw new Error("startDate cannot be later than endDate.");
  }

  const searchParams = new URLSearchParams({
    startDate: normalizedStartDate,
    endDate: normalizedEndDate,
  });

  return searchParams.toString();
}

export function getDefaultIssueCardErrorMessage(status: number): string {
  if (status === 400) return "요청 데이터가 올바르지 않습니다.";
  if (status === 401) return "인증 토큰이 유효하지 않습니다.";
  if (status === 404) return "계좌 또는 카드 상품을 조회할 수 없습니다.";
  if (status === 409) return "이미 생성된 카드입니다.";
  if (status >= 500 || status === 0) return "카드 생성 처리 중 서버 오류가 발생했습니다.";
  return "카드 발급에 실패했습니다.";
}

export function getDefaultGetCardErrorMessage(status: number): string {
  if (status === 400) return "요청 데이터가 올바르지 않습니다.";
  if (status === 401) return "인증 토큰이 유효하지 않습니다.";
  if (status === 404) return "카드를 조회할 수 없습니다.";
  if (status >= 500 || status === 0) return "카드 조회 처리 중 서버 오류가 발생했습니다.";
  return "카드 조회에 실패했습니다.";
}

export function getDefaultCardTransactionsErrorMessage(status: number): string {
  if (status === 400) return "요청 데이터가 올바르지 않습니다.";
  if (status === 401) return "인증 토큰이 유효하지 않습니다.";
  if (status === 404) return "카드를 조회할 수 없습니다.";
  if (status >= 500 || status === 0) return "카드 거래 내역 조회 처리 중 서버 오류가 발생했습니다.";
  return "카드 거래 내역 조회에 실패했습니다.";
}

export async function issueGroupCard(payload: IssueGroupCardRequest): Promise<IssueGroupCardResponse> {
  if (!isNonEmptyString(payload.accountId)) {
    throw new Error("accountId는 필수입니다.");
  }

  if (!isNonEmptyString(payload.productId)) {
    throw new Error("productId는 필수입니다.");
  }

  if (!isNonEmptyString(payload.cardPassword) || !/^\d{4}$/.test(payload.cardPassword)) {
    throw new Error("카드 비밀번호는 4자리 숫자여야 합니다.");
  }

  try {
    const response = await apiPost<ApiEnvelope<IssueGroupCardResponse>, IssueGroupCardRequest>(
      "/finance/cards",
      payload,
    );

    return unwrapApiData<IssueGroupCardResponse>(response);
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.message && error.message !== "API request failed") {
        throw error;
      }

      throw new ApiError(error.status, getDefaultIssueCardErrorMessage(error.status));
    }

    throw error;
  }
}

export async function getMyCard(): Promise<GetMyCardResponse> {
  try {
    const response = await apiGet<GetMyCardResponse>("/finance/cards");
    return unwrapApiData<GetMyCardResponse>(response);
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.message && error.message !== "API request failed") {
        throw error;
      }

      throw new ApiError(error.status, getDefaultGetCardErrorMessage(error.status));
    }

    throw error;
  }
}

export async function getCardTransactions(
  cardId: string,
  params?: CardTransactionsQueryParams,
): Promise<GetCardTransactionsResponse> {
  if (!isNonEmptyString(cardId)) {
    throw new Error("cardId is required.");
  }

  const queryString = buildCardTransactionsQueryString(params);
  const path = `/finance/cards/${encodeURIComponent(cardId)}/transactions${queryString ? `?${queryString}` : ""}`;

  try {
    const response = await apiGet<GetCardTransactionsResponse>(path);
    return unwrapApiData<GetCardTransactionsResponse>(response);
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.message && error.message !== "API request failed") {
        throw error;
      }

      throw new ApiError(error.status, getDefaultCardTransactionsErrorMessage(error.status));
    }

    throw error;
  }
}
