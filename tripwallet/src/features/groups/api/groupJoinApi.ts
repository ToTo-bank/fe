import { apiGet, apiPost } from '@/services/api/client'

import type {
  GroupJoinInfo,
  InviteCodePolicy,
  JoinGroupParams,
  JoinGroupResult,
} from '@/features/groups/types/inviteJoin'

type GroupJoinInfoResponseData = {
  groupId?: string
  clubId?: string
  inviteToken?: string
  token?: string
  groupName?: string
  clubName?: string
  name?: string
  ownerName?: string
  leaderName?: string
  hostName?: string
  codePolicy?: InviteCodePolicy
  codeLength?: number
  passwordLength?: number
} | null

type JoinGroupResponseData = {
  groupId?: string
  clubId?: string
} | null

interface JoinGroupResponse {
  success: boolean
  message: string
  data: JoinGroupResponseData
}

function normalizeCodePolicy(value: string | undefined): InviteCodePolicy {
  return value === 'alphanumeric' ? 'alphanumeric' : 'numeric'
}

function normalizeGroupJoinInfo(
  data: GroupJoinInfoResponseData,
  fallbackGroupId: string,
  inviteToken: string,
): GroupJoinInfo {
  return {
    groupId: data?.groupId?.trim() || data?.clubId?.trim() || fallbackGroupId,
    inviteToken: data?.inviteToken?.trim() || data?.token?.trim() || inviteToken,
    groupName: data?.groupName?.trim() || data?.clubName?.trim() || data?.name?.trim() || '모임',
    ownerName: data?.ownerName?.trim() || data?.leaderName?.trim() || data?.hostName?.trim() || '모임장',
    codePolicy: normalizeCodePolicy(data?.codePolicy),
    codeLength: data?.codeLength ?? data?.passwordLength ?? 4,
  }
}

export async function getGroupJoinInfo(params: {
  groupId: string
  inviteToken?: string
}): Promise<GroupJoinInfo> {
  const normalizedInviteToken = params.inviteToken?.trim()

  if (!normalizedInviteToken) {
    throw new Error('invite-token-required')
  }

  const response = await apiGet<GroupJoinInfoResponseData>(
    `/business/clubs/invitations/${encodeURIComponent(normalizedInviteToken)}`,
  )

  return normalizeGroupJoinInfo(response.data ?? null, params.groupId, normalizedInviteToken)
}

export async function joinGroupWithCode({
  groupId,
  inviteToken,
  inputCode,
}: JoinGroupParams): Promise<JoinGroupResult> {
  const normalizedInviteToken = inviteToken.trim()

  if (!normalizedInviteToken) {
    throw new Error('invite-token-required')
  }

  const response = await apiPost<JoinGroupResponse, { password: string }>(
    `/business/clubs/invitations/${encodeURIComponent(normalizedInviteToken)}`,
    { password: inputCode },
  )

  return {
    success: response.success,
    groupId: response.data?.groupId?.trim() || response.data?.clubId?.trim() || groupId,
  }
}
