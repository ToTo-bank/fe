import type { DuesCycle } from '@/features/groups/components/dues/DuesScheduleStep'
import { groupsApi } from '@/features/groups/api/groupsApi'
import { apiDelete, apiGet, apiPost } from '@/services/api/client'

export interface SubmitGroupDuesPayload {
  clubId: string
  amount: number
  cycle: DuesCycle
}

export interface GroupDuesSetup {
  amount: number
  cycle: DuesCycle
}

export type DuePaymentStatus = 'DRAFT' | 'COMPLETED'

export interface GroupDueStatus {
  userId: string
  name: string
  status: DuePaymentStatus
}

export type DueTransferAccountType = 'KRW' | 'MULTICURRENCY'

export interface SubmitGroupDuePaymentPayload {
  clubId: string
  accountId: string
  password: string
  accountType: DueTransferAccountType
  year: number
  month: number
}

interface CreateGroupDueResponse {
  success: boolean
  message: string
  data: null
}

interface DeleteGroupDueMember {
  userId: string
  name: string
  unpaidAmount: number
}

interface DeleteGroupDueResponse {
  success: boolean
  message: string
  data: DeleteGroupDueMember[]
}

function cycleToDueDate(cycle: DuesCycle): number {
  return Number(cycle.replace('day_', ''))
}

function dueDateToCycle(date: number): DuesCycle {
  const normalizedDate = Math.min(Math.max(date, 1), 30)
  return `day_${normalizedDate}` as DuesCycle
}

export async function getGroupDuesSetup(clubId: string): Promise<GroupDuesSetup | null> {
  const groupDetail = await groupsApi.getGroupDetail(clubId)
  const due = groupDetail.due

  if (due?.amount == null || due.date == null) {
    return null
  }

  return {
    amount: due.amount,
    cycle: dueDateToCycle(due.date),
  }
}

export async function submitGroupDuesSetup(payload: SubmitGroupDuesPayload) {
  await apiPost<CreateGroupDueResponse, { amount: number; date: number }>(
    `/business/clubs/${encodeURIComponent(payload.clubId)}/due`,
    {
      amount: payload.amount,
      date: cycleToDueDate(payload.cycle),
    },
  )
}

export async function deleteGroupDuesSetup(clubId: string) {
  await apiDelete<DeleteGroupDueResponse>(
    `/business/clubs/${encodeURIComponent(clubId)}/due`,
  )
}

export async function getGroupDueStatus(clubId: string, year: number, month: number): Promise<GroupDueStatus[]> {
  const response = await apiGet<GroupDueStatus[]>(
    `/business/clubs/${encodeURIComponent(clubId)}/due/status?year=${year}&month=${month}`,
  )

  return response.data
}

export async function submitGroupDuePayment(payload: SubmitGroupDuePaymentPayload) {
  await apiPost<CreateGroupDueResponse, Omit<SubmitGroupDuePaymentPayload, 'clubId'>>(
    `/business/clubs/${encodeURIComponent(payload.clubId)}/due/transfer`,
    {
      accountId: payload.accountId,
      password: payload.password,
      accountType: payload.accountType,
      year: payload.year,
      month: payload.month,
    },
  )
}

export async function sendGroupDueAlert(clubId: string, members: string[]) {
  await apiPost<CreateGroupDueResponse, { members: string[] }>(
    `/business/clubs/${encodeURIComponent(clubId)}/due/alert`,
    { members },
  )
}
