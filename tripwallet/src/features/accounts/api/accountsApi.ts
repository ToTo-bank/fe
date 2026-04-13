import {
    MyAccount,
    MyAccountsResponse,
    Account,
    Transaction,
    TransactionHistoryResponse,
    AccountProduct,
    CreateKrwAccountRequest,
    CreateKrwAccountResponse,
    AccountDetail,
    AccountDetailResponse,
    DepositRequest,
    DepositResponse,
    TransferRequest,
    TransferResponse
} from '../types'
import { apiGet, apiPost } from '@/services/api/client'

export async function getMyAccounts() {
    return apiGet<MyAccount[]>('/finance/accounts/me')
}

export async function getAccountProducts() {
    return apiGet<AccountProduct[]>('/finance/accounts/products')
}

export async function createKrwAccount(data: CreateKrwAccountRequest): Promise<CreateKrwAccountResponse> {
    return apiPost<CreateKrwAccountResponse, CreateKrwAccountRequest>('/finance/accounts/krw', data)
}

export async function getKrwAccountDetail(accountId: string): Promise<AccountDetailResponse> {
    return apiGet<AccountDetail>(`/finance/accounts/krw/${accountId}`) as unknown as Promise<AccountDetailResponse>
}

// Helper to keep compatibility with existing code or use as a default fetcher
export async function getAccount(): Promise<Account> {
    // accountId is required to call the real API.
    // For now, let's keep it or update it to be more useful.
    // Given the new spec, we should probably use getKrwAccountDetail directly in hooks.
    return {
        accountId: 'acc_123',
        accountNumber: '1234-5678-90',
        accounAlias: '생활비 통장',
        balance: 1234567890,
        createdAt: new Date().toISOString(),
    }
}

export async function depositToKrwAccount(accountId: string, amount: string): Promise<DepositResponse> {
    return apiPost<DepositResponse, DepositRequest>(`/finance/accounts/krw/${accountId}/deposit`, {
        transactionAmount: amount
    })
}

export async function transferFromKrwAccount(accountId: string, data: TransferRequest): Promise<TransferResponse> {
    return apiPost<TransferResponse, TransferRequest>(`/finance/accounts/krw/${accountId}/transfer`, data)
}

export async function getTransactions(accountId: string): Promise<Transaction[]> {
    const history = await getTransactionHistory(accountId, { page: 0, size: 3 })
    return history.content
}

export async function getTransactionHistory(accountId: string, params: {
    page?: number
    size?: number
    startDate?: string
    endDate?: string
}): Promise<TransactionHistoryResponse> {
    const { page = 0, size = 10, startDate, endDate } = params

    const queryParams = new URLSearchParams()
    queryParams.append('page', page.toString())
    queryParams.append('size', size.toString())
    if (startDate) queryParams.append('startDate', startDate)
    if (endDate) queryParams.append('endDate', endDate)

    const res = await apiGet<TransactionHistoryResponse>(`/finance/accounts/krw/${accountId}/history?${queryParams.toString()}`)
    return res.data
}

export async function createAccount(pin: string): Promise<{ id: string }> {
    // TODO: 실제 API 호출로 변경 (POST)
    console.log('Creating account with pin:', pin)
    return { id: 'acc_123' }
}

export async function deposit(amount: number): Promise<{ success: boolean }> {
    // TODO: 실제 API 호출로 변경 (POST)
    console.log('Depositing amount:', amount)
    return { success: true }
}
