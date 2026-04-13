export interface AdjustmentTransaction {
  cardId: string;
  transactionId: string;
  franchiseId: string;
  franchiseName: string;
  amount: number;
  currency: string;
  createdAt: string;
  participantIds: string[];
  participantNames: string[];
}

export interface AdjustmentTransactionsResponse {
  userId: string;
  transactions: AdjustmentTransaction[];
}

export interface Settlement {
  userId: string;
  userName: string;
  spentAmount: number;
  amount: number;
  status: 'PENDING' | 'COMPLETED';
  type: 'SEND' | 'RECEIVE' | 'NONE';
}

export interface AdjustmentResultsResponse {
  travelId: string;
  leaderUserId: string;
  leaderFinanceId: string;
  totalTripExpense: number;
  settlements: Settlement[];
}
