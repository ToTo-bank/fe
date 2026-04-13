import { apiGet, apiPost } from '@/services/api/client'

import type { GroupDetailResponse, GroupResponse } from '../types/group'

export interface CreateGroupRequest {
  name: string
}

export interface CreateGroupResponse {
  success: boolean
  message: string
  data: GroupResponse
}

export interface GetMyGroupsResponse {
  success: boolean
  message: string
  data: GroupResponse[]
}

export interface GetGroupDetailResponse {
  success: boolean
  message: string
  data: GroupDetailResponse
}

type GroupInvitationResponseData =
  | string
  | {
      inviteLink?: string
      invitationLink?: string
      link?: string
      url?: string
      inviteUrl?: string
      password?: string
      inviteToken?: string
      invitationToken?: string
      token?: string
    }

interface CreateGroupInvitationResponse {
  success: boolean
  message: string
  data: GroupInvitationResponseData
}

export interface GroupInvitationResult {
  inviteLink?: string
  password?: string
  inviteToken?: string
}

function normalizeGroupInvitation(data: GroupInvitationResponseData): GroupInvitationResult {
  if (typeof data === 'string') {
    const trimmed = data.trim()

    if (!trimmed) {
      return {}
    }

    if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('/')) {
      return { inviteLink: trimmed }
    }

    return { inviteToken: trimmed }
  }

  return {
    inviteLink:
      data.inviteLink ??
      data.invitationLink ??
      data.link ??
      data.url ??
      data.inviteUrl,
    password: data.password,
    inviteToken:
      data.inviteToken ??
      data.invitationToken ??
      data.token,
  }
}

const groupDetailInFlight = new Map<string, Promise<GroupDetailResponse>>()

function sortGroupsByNewest(groups: GroupResponse[]): GroupResponse[] {
  return [...groups].sort((left, right) => {
    const leftTime = left.createdAt ? new Date(left.createdAt).getTime() : 0
    const rightTime = right.createdAt ? new Date(right.createdAt).getTime() : 0

    return rightTime - leftTime
  })
}

export async function getGroups(): Promise<GroupResponse[]> {
  const response = await apiGet<GroupResponse[]>('/business/clubs/me')
  return sortGroupsByNewest(response.data)
}

export async function getGroupDetail(clubId: string): Promise<GroupDetailResponse> {
  const normalizedClubId = clubId.trim()
  const existingRequest = groupDetailInFlight.get(normalizedClubId)
  if (existingRequest) {
    return existingRequest
  }

  const requestPromise = (async () => {
    const response = await apiGet<GroupDetailResponse>(`/business/clubs/${encodeURIComponent(normalizedClubId)}`)
    return response.data
  })()

  groupDetailInFlight.set(normalizedClubId, requestPromise)

  try {
    return await requestPromise
  } finally {
    groupDetailInFlight.delete(normalizedClubId)
  }
}

export async function createGroup(name: string): Promise<GroupResponse> {
  const response = await apiPost<CreateGroupResponse, CreateGroupRequest>('/business/clubs', { name })
  return response.data
}

export async function createGroupInvitation(clubId: string, password: string): Promise<GroupInvitationResult> {
  const response = await apiPost<CreateGroupInvitationResponse, { password: string }>(
    `/business/clubs/${encodeURIComponent(clubId)}/invitations`,
    { password },
  )
  return normalizeGroupInvitation(response.data)
}

export const groupsApi = {
  getGroups,
  getGroupDetail,
  createGroup,
  createGroupInvitation,
}
