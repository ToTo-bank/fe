import { Check, Loader2, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'

import { ScreenHeader } from '@/components/common/ScreenHeader'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { groupsApi } from '@/features/groups/api/groupsApi'
import { InviteLinkCard } from '@/features/groups/components/invite/InviteLinkCard'
import { useClubIdByGroupId } from '@/features/groups/hooks/useGroupClubId'
import { useGroupClubStore } from '@/features/groups/stores/useGroupClubStore'
import { ROUTES } from '@/utils/constants/routes'

interface InviteLinkLocationState {
  groupId?: string
  clubId?: string
  inviteCode?: string
  groupName?: string
  memberCount?: number
  fromCreate?: boolean
}

export function InviteLinkPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { groupId = '1' } = useParams<{ groupId: string }>()
  const setSelectedGroupId = useGroupClubStore((store) => store.setSelectedGroupId)
  const setGroupClubId = useGroupClubStore((store) => store.setGroupClubId)
  const storedClubId = useClubIdByGroupId(groupId, { allowGroupIdAsClubId: true })
  const [inviteLink, setInviteLink] = useState('')
  const [isGenerating, setIsGenerating] = useState(true)
  const [hasGenerateError, setHasGenerateError] = useState(false)
  const [retryCount, setRetryCount] = useState(0)
  const [fetchedGroupName, setFetchedGroupName] = useState<string | null>(null)

  const state = location.state as InviteLinkLocationState | null
  const resolvedClubId = state?.clubId?.trim() || storedClubId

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
        console.error('Failed to fetch group detail for invite link page:', error)
        setFetchedGroupName(null)
      }
    }

    void fetchGroupDetail()
  }, [resolvedClubId, state?.groupName])

  const groupName = useMemo(() => {
    return state?.groupName?.trim() || fetchedGroupName || '모임'
  }, [fetchedGroupName, state?.groupName])

  const inviteCode = useMemo(() => {
    const codeFromSearch = new URLSearchParams(location.search).get('code')
    const code = codeFromSearch ?? state?.inviteCode ?? ''
    return /^\d{4}$/.test(code) ? code : '0000'
  }, [location.search, state?.inviteCode])

  const buildInviteLink = (rawInviteLink?: string, inviteToken?: string) => {
    const origin = typeof window !== 'undefined' ? window.location.origin : ''
    const toAppInviteLink = (token: string) => {
      const params = new URLSearchParams({
        inviteToken: token,
        groupName,
      })

      return `${origin}${ROUTES.groupJoin(groupId)}?${params.toString()}`
    }

    if (inviteToken?.trim()) {
      return toAppInviteLink(inviteToken.trim())
    }

    if (rawInviteLink?.trim()) {
      const trimmedLink = rawInviteLink.trim()

      try {
        const parsedUrl = new URL(trimmedLink, origin)
        const tokenFromQuery = parsedUrl.searchParams.get('inviteToken')?.trim()

        if (tokenFromQuery) {
          return toAppInviteLink(tokenFromQuery)
        }

        const tokenFromPath = parsedUrl.pathname.split('/').filter(Boolean).pop()

        if (tokenFromPath) {
          return toAppInviteLink(tokenFromPath)
        }
      } catch {
        // Fall through to inviteToken handling.
      }
    }

    return ''
  }

  useEffect(() => {
    const generateInviteLink = async () => {
      if (!resolvedClubId || !inviteCode) {
        setInviteLink('')
        setHasGenerateError(true)
        setIsGenerating(false)
        return
      }

      setIsGenerating(true)
      setHasGenerateError(false)

      try {
        const result = await groupsApi.createGroupInvitation(resolvedClubId, inviteCode)
        const nextInviteLink = buildInviteLink(result.inviteLink, result.inviteToken)

        if (!nextInviteLink) {
          throw new Error('invalid-invitation-response')
        }

        setInviteLink(nextInviteLink)
      } catch (error) {
        console.error('Failed to create group invitation:', error)
        setInviteLink('')
        setHasGenerateError(true)
      } finally {
        setIsGenerating(false)
      }
    }

    void generateInviteLink()
  }, [groupId, inviteCode, resolvedClubId, retryCount])

  const handleCopy = async () => {
    if (!inviteLink) {
      toast.error('초대 링크를 아직 생성하지 못했습니다.')
      return false
    }

    try {
      await navigator.clipboard.writeText(inviteLink)
      toast.success('초대 링크가 복사되었습니다.')
      return true
    } catch {
      toast.error('링크 복사에 실패했습니다.')
      return false
    }
  }

  const handleShare = async () => {
    if (!inviteLink) {
      toast.error('초대 링크를 아직 생성하지 못했습니다.')
      return
    }

    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: `${groupName} 초대`,
          text: `${groupName}에 참여해 주세요. 입장 코드: ${inviteCode}`,
          url: inviteLink,
        })
        navigate(ROUTES.groupMembers(groupId), { replace: true })
        return
      } catch (error) {
        if ((error as DOMException).name !== 'AbortError') {
          toast.error('공유에 실패했습니다.')
        }
        return
      }
    }

    const copied = await handleCopy()
    if (copied) {
      toast.message('공유 기능을 지원하지 않아 링크를 복사했어요.')
    }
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

      <main className="space-y-4 px-5 pt-3">
        {isGenerating ? (
          <Card className="rounded-3xl border-border/60 py-0 shadow-sm">
            <CardContent className="flex min-h-[220px] items-center justify-center p-5">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                초대 링크를 생성하고 있습니다.
              </div>
            </CardContent>
          </Card>
        ) : hasGenerateError ? (
          <Card className="rounded-3xl border-border/60 py-0 shadow-sm">
            <CardContent className="space-y-4 p-5 text-center">
              <div>
                <h2 className="text-lg font-bold text-foreground">초대 링크를 만들지 못했어요</h2>
                <p className="mt-2 text-sm text-muted-foreground">잠시 후 다시 시도해 주세요.</p>
              </div>
              <Button
                type="button"
                onClick={() => {
                  setIsGenerating(true)
                  setHasGenerateError(false)
                  setInviteLink('')
                  setRetryCount((prev) => prev + 1)
                }}
                className="h-11 w-full rounded-2xl"
              >
                다시 시도
              </Button>
            </CardContent>
          </Card>
        ) : (
          <InviteLinkCard
            groupName={groupName}
            inviteLink={inviteLink}
            onCopy={() => {
              void handleCopy()
            }}
            onShare={() => {
              void handleShare()
            }}
          />
        )}

        <Button
          type="button"
          onClick={() =>
            navigate(ROUTES.groupDetail(groupId), {
              state: {
                groupId,
                clubId: resolvedClubId,
                groupName,
                memberCount: state?.memberCount,
                fromCreate: state?.fromCreate,
                hasGroupAccount: !state?.fromCreate,
              },
            })
          }
          className="h-11 w-full rounded-2xl bg-primary font-semibold text-primary-foreground shadow-md shadow-primary/20 transition-all hover:bg-primary/90 active:scale-[0.98]"
        >
          모임 홈으로 이동
        </Button>

        <Button
          type="button"
          variant="outline"
          onClick={() => navigate(ROUTES.groupMembers(groupId))}
          className="h-11 w-full rounded-2xl border-border/70 bg-card font-semibold transition-all hover:bg-muted/60 active:scale-[0.98]"
        >
          <Check className="h-4 w-4" />
          멤버 리스트로 이동
        </Button>
      </main>
    </div>
  )
}
