import { X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'

import { ScreenHeader } from '@/components/common/ScreenHeader'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { InviteCodeInput } from '@/features/groups/components/invite/InviteCodeInput'
import { groupsApi } from '@/features/groups/api/groupsApi'
import { useGroupClubStore } from '@/features/groups/stores/useGroupClubStore'
import { ROUTES } from '@/utils/constants/routes'

interface InviteCodeLocationState {
  groupId?: string
  clubId?: string
  groupName?: string
  memberCount?: number
  fromCreate?: boolean
}

export function InviteCodePage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { groupId = '1' } = useParams<{ groupId: string }>()
  const setSelectedGroupId = useGroupClubStore((store) => store.setSelectedGroupId)
  const setGroupClubId = useGroupClubStore((store) => store.setGroupClubId)
  const [inviteCode, setInviteCode] = useState('')
  const [fetchedGroupName, setFetchedGroupName] = useState<string | null>(null)
  const state = location.state as InviteCodeLocationState | null

  const resolvedClubId = state?.clubId?.trim() || groupId

  const groupName = useMemo(() => {
    return state?.groupName?.trim() || fetchedGroupName || '모임'
  }, [fetchedGroupName, state?.groupName])

  const isCodeComplete = inviteCode.length === 4

  useEffect(() => {
    setSelectedGroupId(groupId)

    if (resolvedClubId) {
      setGroupClubId(groupId, resolvedClubId)
    }
  }, [groupId, resolvedClubId, setGroupClubId, setSelectedGroupId])

  useEffect(() => {
    if (state?.groupName?.trim() || !resolvedClubId) {
      return
    }

    const fetchGroupDetail = async () => {
      try {
        const groupDetail = await groupsApi.getGroupDetail(resolvedClubId)
        setFetchedGroupName(groupDetail.name?.trim() || null)
      } catch (error) {
        console.error('Failed to fetch group detail for invite code page:', error)
        setFetchedGroupName(null)
      }
    }

    void fetchGroupDetail()
  }, [resolvedClubId, state?.groupName])

  const handleConfirm = () => {
    if (!isCodeComplete) return

    navigate(
      {
        pathname: ROUTES.groupInviteLink(groupId),
        search: `?code=${inviteCode}`,
      },
      {
        state: {
          groupId,
          clubId: resolvedClubId,
          inviteCode,
          groupName,
          memberCount: state?.memberCount,
          fromCreate: state?.fromCreate,
        },
      },
    )
  }

  return (
    <div className="scrollbar-hide min-h-screen overflow-y-auto bg-background pb-24">
      <ScreenHeader
        title="모임원 초대"
        onBack={() => navigate(-1)}
        rightAction={
          <button
            type="button"
            onClick={() => (state?.fromCreate ? navigate(ROUTES.groups) : navigate(ROUTES.groupDetail(groupId)))}
            className="flex h-10 w-10 items-center justify-center rounded-full text-foreground transition-colors active:bg-muted"
            aria-label="닫기"
          >
            <X className="h-5 w-5" />
          </button>
        }
      />

      <main className="px-5 pt-3">
        <Card className="rounded-3xl border-border/60 py-0 shadow-sm">
          <CardContent className="space-y-5 p-5">
            <div className="rounded-2xl border-border/60 bg-background px-3 py-3 text-center">
              <p className="text-sm font-medium text-muted-foreground">모임 정보</p>
              <h2 className="mt-1 text-xl font-bold text-foreground">{groupName}</h2>
            </div>

            <div className="text-center">
              <h3 className="text-lg font-bold text-foreground">입장 코드를 설정해 주세요.</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                링크를 공유하면 모임원이 초대 화면으로 이동할 수 있어요.
                <br />
                안전한 참여를 위해 4자리 코드를 먼저 설정해 주세요.
              </p>
            </div>

            <InviteCodeInput value={inviteCode} onChange={setInviteCode} onSubmit={handleConfirm} />
          </CardContent>
        </Card>

        <Button
          type="button"
          onClick={handleConfirm}
          disabled={!isCodeComplete}
          className="mt-6 h-14 w-full rounded-2xl bg-primary text-lg font-bold text-primary-foreground shadow-lg shadow-primary/20 transition-all active:scale-[0.98] disabled:bg-primary/40"
        >
          확인
        </Button>
      </main>
    </div>
  )
}
