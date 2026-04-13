export type InviteCodePolicy = 'numeric' | 'alphanumeric'

export interface GroupJoinInfo {
  groupId: string
  inviteToken: string
  groupName: string
  ownerName: string
  codePolicy: InviteCodePolicy
  codeLength: number
}

export interface VerifyJoinCodeParams {
  groupId: string
  inviteToken: string
  inputCode: string
}

export interface JoinGroupParams {
  groupId: string
  inviteToken: string
  inputCode: string
}

export interface JoinGroupResult {
  success: boolean
  groupId: string
}
