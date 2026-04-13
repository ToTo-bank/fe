import { ApiError, apiGet, apiPost } from '@/services/api/client'

import type {
  AccountHistoryQueryParams,
  AccountHistoryResponseData,
  CreateGroupAccountRequest,
  CreateGroupAccountResponse,
  MultiCurrencyAccountData,
  MultiCurrencyDepositApiResponse,
  MultiCurrencyDepositRequest,
  MultiCurrencyTransferApiResponse,
  MultiCurrencyTransferRequest,
} from '@/features/groups/types/groupAccount'

const GROUP_ACCOUNT_PRODUCT_ID = '1'

function normalizeCreatedGroupAccount(payload: unknown): CreateGroupAccountResponse {
  if (payload && typeof payload === 'object') {
    const value = payload as Record<string, unknown>

    if (value.data && typeof value.data === 'object') {
      return value.data as CreateGroupAccountResponse
    }

    return value as unknown as CreateGroupAccountResponse
  }

  throw new Error('모임 계좌 생성 응답 형식이 올바르지 않습니다.')
}

export async function createGroupAccount(clubId: string, password: string): Promise<CreateGroupAccountResponse> {
  const response = await apiPost<CreateGroupAccountResponse, CreateGroupAccountRequest>(
    `/business/clubs/${clubId}/accounts`,
    {
      productId: GROUP_ACCOUNT_PRODUCT_ID,
      password,
    },
  )

  return normalizeCreatedGroupAccount(response)
}

function getDefaultHistoryErrorMessage(status: number): string {
  if (status === 400) {
    return '잘못된 거래내역 조회 요청입니다.'
  }

  if (status === 401) {
    return '인증이 필요합니다.'
  }

  if (status === 500) {
    return '서버 내부 오류가 발생했습니다.'
  }

  return '거래내역 조회 중 오류가 발생했습니다.'
}

function getDefaultMultiCurrencyErrorMessage(status: number): string {
  if (status === 400) {
    return '잘못된 모임통장 조회 요청입니다.'
  }

  if (status === 401) {
    return '인증이 필요합니다.'
  }

  if (status === 500) {
    return '서버 내부 오류가 발생했습니다.'
  }

  return '모임통장 조회 중 오류가 발생했습니다.'
}

function getDefaultDepositErrorMessage(status: number): string {
  if (status === 400) {
    return '계좌를 조회할 수 없습니다. accountId를 다시 확인해주세요.'
  }

  if (status === 401) {
    return '로그인이 필요한 서비스입니다.'
  }

  if (status === 500) {
    return '서버 내부 오류가 발생하였습니다.'
  }

  return '입금 처리 중 오류가 발생했습니다.'
}

function getDefaultTransferErrorMessage(status: number): string {
  if (status === 400) {
    return '잘못된 요청입니다.'
  }

  if (status === 401) {
    return '인증이 필요합니다.'
  }

  if (status === 500) {
    return '서버 내부 오류가 발생했습니다.'
  }

  return '이체 처리 중 오류가 발생했습니다.'
}

function hasValue(value: unknown): boolean {
  if (value === null || value === undefined) {
    return false
  }

  if (typeof value === 'string') {
    return value.trim().length > 0
  }

  return true
}

function appendQueryParam(searchParams: URLSearchParams, key: string, value: unknown): void {
  if (!hasValue(value)) {
    return
  }

  searchParams.append(key, String(value))
}

export function validateClubAccountHistoryParams(params: AccountHistoryQueryParams): void {
  const { page, size, dateFrom, dateTo, year, month } = params

  if (page === null || page === undefined || size === null || size === undefined) {
    throw new Error('page와 size는 필수입니다.')
  }

  const hasDateFrom = hasValue(dateFrom)
  const hasDateTo = hasValue(dateTo)
  const hasDateRange = hasDateFrom && hasDateTo
  const hasYear = hasValue(year)
  const hasMonth = hasValue(month)
  const hasYearMonth = hasYear && hasMonth

  if (hasDateFrom !== hasDateTo) {
    throw new Error('dateFrom와 dateTo는 함께 전달되어야 합니다.')
  }

  if (hasYear !== hasMonth) {
    throw new Error('year와 month는 함께 전달되어야 합니다.')
  }

  if (hasDateRange && hasYearMonth) {
    throw new Error('dateFrom/dateTo와 year/month는 동시에 사용할 수 없습니다.')
  }
}

export function buildClubAccountHistoryQueryString(params: AccountHistoryQueryParams): string {
  validateClubAccountHistoryParams(params)

  const searchParams = new URLSearchParams()

  appendQueryParam(searchParams, 'page', params.page)
  appendQueryParam(searchParams, 'size', params.size)
  appendQueryParam(searchParams, 'dateFrom', params.dateFrom)
  appendQueryParam(searchParams, 'dateTo', params.dateTo)
  appendQueryParam(searchParams, 'year', params.year)
  appendQueryParam(searchParams, 'month', params.month)
  appendQueryParam(searchParams, 'currency', params.currency)

  return searchParams.toString()
}

export async function getClubAccountHistory(
  clubId: string,
  params: AccountHistoryQueryParams,
): Promise<AccountHistoryResponseData> {
  if (!clubId?.trim()) {
    throw new Error('clubId는 필수입니다.')
  }

  const queryString = buildClubAccountHistoryQueryString(params)

  try {
    const response = await apiGet<AccountHistoryResponseData>(
      `/business/clubs/${encodeURIComponent(clubId)}/accounts/history?${queryString}`,
    )
    return response.data
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.message && error.message !== 'API request failed') {
        throw error
      }

      throw new ApiError(error.status, getDefaultHistoryErrorMessage(error.status))
    }

    throw error
  }
}

export async function getClubAccount(clubId: string): Promise<MultiCurrencyAccountData | null> {
  if (!clubId?.trim()) {
    throw new Error('clubId???ê¾©ë‹”?ë‚…ë•²??')
  }

  try {
    const response = await apiGet<MultiCurrencyAccountData>(
      `/business/clubs/${encodeURIComponent(clubId)}/accounts`,
    )
    return response.data
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 404) {
        return null
      }

      if (error.message && error.message !== 'API request failed') {
        throw error
      }

      throw new ApiError(error.status, getDefaultMultiCurrencyErrorMessage(error.status))
    }

    throw error
  }
}

export async function getMultiCurrencyAccount(accountId: string): Promise<MultiCurrencyAccountData> {
  if (!accountId?.trim()) {
    throw new Error('accountId는 필수입니다.')
  }

  try {
    const response = await apiGet<MultiCurrencyAccountData>(
      `/finance/accounts/multicurrency/${encodeURIComponent(accountId)}`,
    )

    return response.data
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.message && error.message !== 'API request failed') {
        throw error
      }

      throw new ApiError(error.status, getDefaultMultiCurrencyErrorMessage(error.status))
    }

    throw error
  }
}

export async function depositToMultiCurrencyAccount(
  accountId: string,
  payload: MultiCurrencyDepositRequest,
): Promise<MultiCurrencyDepositApiResponse> {
  if (!accountId?.trim()) {
    throw new Error('accountId는 필수입니다.')
  }

  try {
    return await apiPost<MultiCurrencyDepositApiResponse, MultiCurrencyDepositRequest>(
      `/finance/accounts/multicurrency/${encodeURIComponent(accountId)}/deposit`,
      payload,
    )
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.message && error.message !== 'API request failed') {
        throw error
      }

      throw new ApiError(error.status, getDefaultDepositErrorMessage(error.status))
    }

    throw error
  }
}

export async function transferFromMultiCurrencyAccount(
  accountId: string,
  payload: MultiCurrencyTransferRequest,
): Promise<MultiCurrencyTransferApiResponse> {
  if (!accountId?.trim()) {
    throw new Error('accountId는 필수입니다.')
  }

  try {
    return await apiPost<MultiCurrencyTransferApiResponse, MultiCurrencyTransferRequest>(
      `/finance/accounts/multicurrency/${encodeURIComponent(accountId)}/transfer`,
      payload,
    )
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.message && error.message !== 'API request failed') {
        throw error
      }

      throw new ApiError(error.status, getDefaultTransferErrorMessage(error.status))
    }

    throw error
  }
}
