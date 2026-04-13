export type Group = {
  id: string
  name: string
  dates: string
  members: number
  balance: string
  dDay: string
  destination: string
  hasTravel?: boolean
}

export type MemberStatus = 'Paid' | 'Pending'

export type GroupMember = {
  id: string
  name: string
  role: string
  status: MemberStatus
  isMe: boolean
}

export type SettlementStatus = 'pending' | 'completed'

export type GroupSettlement = {
  from: string
  to: string
  amount: string
  status: SettlementStatus
}

export type AccountCurrency = {
  flag: string
  name: string
  code: string
  amount: string
}
