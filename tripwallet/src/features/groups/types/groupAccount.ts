export interface CreateGroupAccountRequest {
  productId: string
  password: string
}

export interface CreateGroupAccountResponse {
  accountNo: string
  accountId: string
  productName: string
  productType: string
}

export interface GroupAccountReference {
  groupId: string
  accountId: string
  accountNo?: string
}

export type AccountHistoryTransactionType =
  | 'DEPOSIT'
  | 'WITHDRAWAL'
  | 'TRANSFER_IN'
  | 'TRANSFER_OUT'

export type AccountHistoryCurrency =
  | 'KRW'
  | 'USD'
  | 'JPY'
  | 'EUR'
  | 'CNY'
  | 'GBP'
  | 'TWD'
  | 'THB'
  | 'VND'

export interface AccountHistoryItem {
  amount: string
  currency: AccountHistoryCurrency
  transactionType: AccountHistoryTransactionType
  transactionDate: string
  content: string
}

export interface AccountHistoryResponseData {
  page: number
  size: number
  totalPages: number
  totalElements: number
  hasNext: boolean
  content: AccountHistoryItem[]
}

export interface AccountHistoryApiResponse {
  success: boolean
  message: string
  data: AccountHistoryResponseData
}

export interface AccountHistoryQueryParams {
  page: number
  size: number
  dateFrom?: string
  dateTo?: string
  year?: number
  month?: number
  currency?: AccountHistoryCurrency
}

export interface MultiCurrencyBalanceItem {
  currency: AccountHistoryCurrency | string
  amount: string
}

export interface MultiCurrencyAccountData {
  accountNo: string
  accountId: string
  productName: string
  productType: 'MULTI_CURRENCY_DEMAND_DEPOSIT' | string
  userId: string
  balance: MultiCurrencyBalanceItem[]
}

export interface MultiCurrencyAccountApiResponse {
  success: boolean
  message: string
  data: MultiCurrencyAccountData
}

export interface MultiCurrencyDepositRequest {
  currency: AccountHistoryCurrency | string
  transactionAmount: number
}

export interface MultiCurrencyDepositHistoryData {
  historyId: string
  currency: AccountHistoryCurrency | string
  type: 'DEPOSIT' | string
  transactionAmount: string
  createdAt: string
  balance: MultiCurrencyBalanceItem[]
}

export interface MultiCurrencyDepositApiResponse {
  success: boolean
  message: string
  data: MultiCurrencyDepositHistoryData
}

export interface MultiCurrencyTransferRequest {
  accountNo: string
  transactionAmount: number
  currency: AccountHistoryCurrency | string
  password: string
}

export interface MultiCurrencyTransferHistoryData {
  transactionDate: string
  transactionAmount: string
  currency: AccountHistoryCurrency | string
  transactionType: 'TRANSFER' | string
  content: string
  balance: MultiCurrencyBalanceItem[]
}

export interface MultiCurrencyTransferApiResponse {
  success: boolean
  message: string
  data: MultiCurrencyTransferHistoryData
}
