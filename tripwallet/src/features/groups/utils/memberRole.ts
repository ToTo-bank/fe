import type { GroupMemberSummary } from '@/features/groups/types/group'

export function isGroupLeader(member: Pick<GroupMemberSummary, 'isLeader'>): boolean {
  return !!member.isLeader
}
