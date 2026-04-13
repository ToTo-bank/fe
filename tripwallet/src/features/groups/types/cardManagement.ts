export type CardTransactionStatus = 'APPROVED' | 'CANCELED'

export interface GroupCardTransaction {
  transactionId: string
  merchantName: string
  category: string
  amount: number
  currency: string
  krwAmount?: number
  status: CardTransactionStatus
  approvedAt: string
  dateKey: string
  country?: string
  city?: string
  approvalCode?: string
}

export interface GroupManagedCard {
  cardId: string
  cardName: string
  groupName: string
  maskedCardNumber: string
  fullCardNumber: string
}

export interface GroupCardDailyUsageSection {
  dateKey: string
  dateLabel: string
  totalAmount: number
  currency: string
  transactions: GroupCardTransaction[]
}

export interface GroupCardUsageDateFilter {
  startDate?: string
  endDate?: string
}

export type GroupCardManagementState =
  | {
      status: 'NO_CARD'
    }
  | {
      status: 'HAS_CARD'
      card: GroupManagedCard
      dailyUsageSections: GroupCardDailyUsageSection[]
    }
