export type ProductType = 'KRW_DEMAND_DEPOSIT' | 'KRW' | 'MULTI_CURRENCY_DEMAND_DEPOSIT'

export interface MyAccount {
    accountNo: string
    accountId: string
    productName: string
    productType: ProductType | string
}

export interface AccountProduct {
    id: string
    name: string
    type: ProductType | string
}

export interface CreateKrwAccountRequest {
    password: string
    productId: string
}

export interface CreateKrwAccountResponse {
    success: boolean
    message: string
    data: MyAccount
}

export interface AccountDetail {
    accountNo: string
    accountId: string
    productName: string
    productType: string
    userId: string
    balance: {
        currency: string
        amount: string
    }
}

export interface AccountDetailResponse {
    success: boolean
    message: string
    data: AccountDetail
}

export interface DepositRequest {
    transactionAmount: string
}

export interface DepositResponse {
    success: boolean
    message: string
    data: {
        historyId: string
        type: string
        transactionAmount: string
        createdAt: string
        balance: string
    }
}

export interface TransferRequest {
    accountNo: string
    transactionAmount: string
    password: string
}

export interface TransferResponse {
    success: boolean
    message: string
    data: {
        transactionDate: string
        transactionAmount: string
        transactionType: string
        content: string
        balance: string
    }
}

export interface MyAccountsResponse {
    success: boolean
    message: string
    data: MyAccount[]
}

export interface Account {
  accountId: string
  accountNumber: string
  accounAlias: string
  balance: number
  currency?: string
  createdAt: string
}

export type TransactionType = 'TRANSFER_IN' | 'TRANSFER_OUT' | 'WITHDRAWAL' | 'DEPOSIT'

export interface Transaction {
  amount: string
  currency?: string
  transactionType: TransactionType | string
  transactionDate: string
  content: string
}

export interface TransactionHistoryResponse {
  content: Transaction[]
  page: number
  size: number
  totalElements: number
  totalPages: number
  hasNext: boolean
}
