export type AdjustmentStatus = 'DRAFT' | 'IN_PROGRESS' | 'COMPLETED'

export interface TravelHistory {
  travelId: string
  name: string
  startDate: string
  endDate: string
  country: string
  currency: string
  adjustmentStatus: AdjustmentStatus | string
  participantIds?: string[]
}

export interface TravelHistoryResponse {
  travelId: string
  name: string
  startDate: string
  endDate: string
  country: string
  currency: string
  adjustmentStatus: string
  participantIds?: string[]
}
