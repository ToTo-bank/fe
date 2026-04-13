export interface GroupResponse {
  groupId?: string;
  clubId: string;
  name: string;
  accountId: string;
  accountNo: string;
  isLeader: boolean;
  createdAt: string;
  memberCount?: number;
}

export interface GroupMemberSummary {
  participantId?: string
  userId: string
  name: string
  isLeader: boolean
}

export interface GroupDueSummary {
  dueId?: string
  amount?: number
  date?: number
}

export interface GroupDetailResponse {
  name: string
  members: GroupMemberSummary[]
  created_at: string
  due: GroupDueSummary | null
  accountId: string | null
  accountNo: string | null
}

export interface GroupClubReference {
  groupId: string
  clubId: string
}
