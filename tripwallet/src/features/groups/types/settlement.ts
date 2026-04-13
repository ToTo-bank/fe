export type TripStatus = 'upcoming' | 'ongoing' | 'ended' | 'settled'

export interface SettlementMember {
  id: string
  userId?: string
  name: string
}

export interface SettlementTrip {
  id: string
  title: string
  destination: string
  startDate: string
  endDate: string
  status: TripStatus
  members: SettlementMember[]
}

export interface SettlementPayment {
  id: string
  cardId?: string
  franchiseId?: string
  merchantName: string
  paidAt: string
  countryCode: string
  currency: string
  foreignAmount: number
  krwAmount: number
  address: string
  memo?: string
  participantIds?: string[]
  participantNames?: string[]
}

export interface SettlementSummary {
  tripId: string
  tripTitle: string
  selectedCount: number
  totalAmount: number
}

export interface SettlementTransactionResponse {
  travelId: string
  transactions: SettlementTransaction[]
}

export interface SettlementTransaction {
  transactionId: string
  cardId: string
  franchiseId: string
  franchiseName: string
  amount: number
  krwAmount?: number
  createdAt: string
  participantIds?: string[]
  participantNames?: string[]
  [key: string]: unknown
}

export interface AdjustmentResultParticipant {
  participantId: string
  userId?: string
  participantName?: string
  userName?: string
  name?: string
  amount?: number
  totalAmount?: number
  settleAmount?: number
  spentAmount?: number
  status?: string
  type?: string
  completed?: boolean
  isCompleted?: boolean
  [key: string]: unknown
}

export interface AdjustmentResultDetail {
  franchiseName?: string
  amount?: number
  krwAmount?: number
  currency?: string
  transactionAt?: string
  [key: string]: unknown
}

export interface AdjustmentResultResponse {
  travelId?: string
  leaderUserId?: string
  leaderFinanceId?: string
  totalTripExpense?: number
  participantId?: string
  userId?: string
  participantName?: string
  userName?: string
  name?: string
  amount?: number
  totalAmount?: number
  settleAmount?: number
  spentAmount?: number
  status?: string
  type?: string
  completed?: boolean
  isCompleted?: boolean
  participants?: AdjustmentResultParticipant[]
  details?: AdjustmentResultDetail[]
  [key: string]: unknown
}
