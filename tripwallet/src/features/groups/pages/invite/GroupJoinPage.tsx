import { Loader2, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'

import { ScreenHeader } from '@/components/common/ScreenHeader'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { InviteCodeInput } from '@/features/groups/components/invite/InviteCodeInput'
import { GroupJoinInfoCard } from '@/features/groups/components/invite/GroupJoinInfoCard'
import { getGroupJoinInfo, joinGroupWithCode } from '@/features/groups/api/groupJoinApi'
import { useGroupClubStore } from '@/features/groups/stores/useGroupClubStore'
import type { GroupJoinInfo } from '@/features/groups/types/inviteJoin'
import { ApiError } from '@/services/api/client'
import { ROUTES } from '@/utils/constants/routes'

export function GroupJoinPage() {
  const navigate = useNavigate()
  const { groupId = '1' } = useParams<{ groupId: string }>()
  const [searchParams] = useSearchParams()
  const inviteTokenFromQuery = searchParams.get('inviteToken') ?? undefined
  const groupNameFromQuery = searchParams.get('groupName')?.trim() ?? ''
  const setSelectedGroupId = useGroupClubStore((store) => store.setSelectedGroupId)
  const setGroupClubId = useGroupClubStore((store) => store.setGroupClubId)

  const [groupInfo, setGroupInfo] = useState<GroupJoinInfo | null>(null)
  const [entryCode, setEntryCode] = useState('')
  const [isLoadingInfo, setIsLoadingInfo] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [loadErrorMessage, setLoadErrorMessage] = useState<string | null>(null)

  useEffect(() => {
    const fetchGroupInfo = async () => {
      setIsLoadingInfo(true)
      setLoadErrorMessage(null)

      try {
        const result = await getGroupJoinInfo({
          groupId,
          inviteToken: inviteTokenFromQuery,
        })
        setGroupInfo({
          ...result,
          groupName: result.groupName === '모임' && groupNameFromQuery ? groupNameFromQuery : result.groupName,
        })
      } catch (error) {
        setGroupInfo(null)

        if (error instanceof ApiError) {
          setLoadErrorMessage(error.message)
        } else {
          setLoadErrorMessage('유효하지 않거나 만료된 초대 링크입니다.')
        }
      } finally {
        setIsLoadingInfo(false)
      }
    }

    void fetchGroupInfo()
  }, [groupId, groupNameFromQuery, inviteTokenFromQuery])

  const canSubmit = useMemo(() => {
    if (!groupInfo) {
      return false
    }

    return entryCode.length === groupInfo.codeLength
  }, [entryCode.length, groupInfo])

  const handleCodeChange = (value: string) => {
    setEntryCode(value)

    if (errorMessage) {
      setErrorMessage(null)
    }
  }

  const handleSubmit = async () => {
    if (!groupInfo || !canSubmit || isSubmitting) {
      return
    }

    setIsSubmitting(true)
    setErrorMessage(null)

    try {
      const result = await joinGroupWithCode({
        groupId: groupInfo.groupId,
        inviteToken: groupInfo.inviteToken,
        inputCode: entryCode,
      })

      setSelectedGroupId(result.groupId)
      setGroupClubId(result.groupId, result.groupId)

      toast.success('모임 참여가 완료되었습니다.')
      navigate(ROUTES.groupDetail(result.groupId), { replace: true })
    } catch (error) {
      if (error instanceof ApiError) {
        setErrorMessage(error.message)
      } else {
        setErrorMessage('모임 참여 중 문제가 발생했습니다. 잠시 후 다시 시도해 주세요.')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="scrollbar-hide min-h-screen overflow-y-auto bg-background pb-24">
      <ScreenHeader
        title="모임 참여"
        onBack={() => navigate(-1)}
        rightAction={
          <button
            type="button"
            onClick={() => navigate(ROUTES.groups)}
            className="flex h-10 w-10 items-center justify-center rounded-full text-foreground transition-colors active:bg-muted"
            aria-label="닫기"
          >
            <X className="h-5 w-5" />
          </button>
        }
      />

      <main className="space-y-4 px-5 pt-3">
        {isLoadingInfo ? (
          <Card className="rounded-3xl border-border/60 py-0 shadow-sm">
            <CardContent className="flex min-h-[220px] items-center justify-center p-5">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                모임 정보를 불러오는 중입니다.
              </div>
            </CardContent>
          </Card>
        ) : loadErrorMessage || !groupInfo ? (
          <Card className="rounded-3xl border-border/60 py-0 shadow-sm">
            <CardContent className="space-y-4 p-5 text-center">
              <div>
                <h2 className="text-lg font-bold text-foreground">초대 정보를 확인하지 못했어요</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  {loadErrorMessage ?? '유효하지 않거나 만료된 초대 링크입니다.'}
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate(ROUTES.groups)}
                className="h-11 w-full rounded-2xl"
              >
                모임 목록으로 이동
              </Button>
            </CardContent>
          </Card>
        ) : (
          <>
            <GroupJoinInfoCard groupName={groupInfo.groupName} ownerName={groupInfo.ownerName} />

            <Card className="rounded-3xl border-border/60 py-0 shadow-sm">
              <CardContent className="space-y-3 p-5">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">입장코드</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {groupInfo.codePolicy === 'numeric'
                      ? `${groupInfo.codeLength}자리 숫자 코드를 입력해 주세요.`
                      : `${groupInfo.codeLength}자리 영문/숫자 코드를 입력해 주세요.`}
                  </p>
                </div>

                <InviteCodeInput
                  value={entryCode}
                  onChange={handleCodeChange}
                  onSubmit={() => {
                    void handleSubmit()
                  }}
                  maxLength={groupInfo.codeLength}
                  policy={groupInfo.codePolicy}
                  placeholder="입장코드를 입력해 주세요"
                  errorMessage={errorMessage ?? undefined}
                  autoFocus={false}
                />
              </CardContent>
            </Card>

            <div className="sticky bottom-0 -mx-5 border-t border-border/50 bg-background/95 px-5 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-4 backdrop-blur-sm">
              <Button
                type="button"
                onClick={() => {
                  void handleSubmit()
                }}
                disabled={!canSubmit || isSubmitting}
                className="h-14 w-full rounded-2xl bg-primary text-lg font-bold text-primary-foreground shadow-lg shadow-primary/20 transition-all active:scale-[0.98] disabled:bg-primary/40"
              >
                {isSubmitting ? '확인 중..' : '모임 참여하기'}
              </Button>
            </div>
          </>
        )}
      </main>
    </div>
  )
}
