import { z } from 'zod'

export const ACCOUNT_CURRENCY_OPTIONS = [
  'KRW',
  'USD',
  'JPY',
  'EUR',
  'CNY',
  'GBP',
  'TWD',
  'THB',
  'VND',
] as const

export type AccountCurrencyOption = (typeof ACCOUNT_CURRENCY_OPTIONS)[number]

export const accountPinSchema = z.object({
  pin: z.string().length(4, '비밀번호는 4자리여야 합니다.'),
})

export type AccountPinValues = z.infer<typeof accountPinSchema>

export const accountPinDefaultValues: AccountPinValues = {
  pin: '',
}

export const depositSchema = z.object({
  currency: z.string().min(1, '통화를 선택해주세요.'),
  amount: z.coerce
    .number()
    .min(1, '1원 이상 입력해주세요.')
    .max(1000000000, '최대 10억 원까지 입금 가능합니다.'),
})

export type DepositValues = z.infer<typeof depositSchema>

export const depositDefaultValues: DepositValues = {
  currency: 'KRW',
  amount: 0,
}

export const transferSchema = z.object({
  accountNo: z.string().min(1, '이체 대상 계좌번호를 입력해주세요.'),
  currency: z.string().min(1, '통화를 선택해주세요.'),
  amount: z.coerce
    .number()
    .min(1, '1원 이상 입력해주세요.')
    .max(1000000000, '최대 10억 원까지 이체 가능합니다.'),
  password: z.string().min(1, '계좌 비밀번호를 입력해주세요.'),
})

export type TransferValues = z.infer<typeof transferSchema>

export const transferDefaultValues: TransferValues = {
  accountNo: '',
  currency: 'KRW',
  amount: 0,
  password: '',
}
