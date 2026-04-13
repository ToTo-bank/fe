import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'

import { ScreenHeader } from '@/components/common/ScreenHeader'
import { groupsApi } from '@/features/groups/api/groupsApi'
import { groupSettlementApi } from '@/features/groups/api/groupSettlementApi'
import type {
  AdjustmentResultDetail,
  AdjustmentResultParticipant,
  AdjustmentResultResponse,
  SettlementSummary,
} from '@/features/groups/types/settlement'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer'
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty'
import { ROUTES } from '@/utils/constants/routes'

interface GroupSettlementResultLocationState {
  summary?: SettlementSummary
  travelId?: string
  defaultTab?: ResultTab
}

type ResultTab = 'pending' | 'completed'

const NON_LEADER_COMPLETE_MESSAGE = `모임장이 아닌 사람은 완료 처리할 수 없습니다.`

function formatCurrency(amount: number, currency: string = 'KRW') {
  return `${new Intl.NumberFormat('ko-KR').format(Math.round(amount))} ${currency}`
}

function formatDateTime(value: string | undefined) {
  if (!value) {
    return '-'
  }

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return value
  }

  return new Intl.DateTimeFormat('ko-KR', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date)
}

function getParticipantName(
  participant: AdjustmentResultParticipant | AdjustmentResultResponse | null,
) {
  if (!participant) {
    return '참여자'
  }

  const value = participant.participantName ?? participant.userName ?? participant.name
  return typeof value === 'string' && value.trim() ? value : '참여자'
}

function getParticipantId(
  participant: AdjustmentResultParticipant | AdjustmentResultResponse | null,
) {
  if (!participant) {
    return ''
  }

  const value = participant.participantId ?? participant.userId
  return typeof value === 'string' ? value : ''
}

function getParticipantAmount(
  participant: AdjustmentResultParticipant | AdjustmentResultResponse | null,
) {
  if (!participant) {
    return 0
  }

  const value = participant.amount ?? participant.totalAmount ?? participant.settleAmount
  return typeof value === 'number' ? value : 0
}

function getParticipantSpentAmount(
  participant: AdjustmentResultParticipant | AdjustmentResultResponse | null,
) {
  if (!participant) {
    return 0
  }

  const value = participant.spentAmount
  return typeof value === 'number' ? value : 0
}

function isParticipantCompleted(
  participant: AdjustmentResultParticipant | AdjustmentResultResponse | null,
) {
  if (!participant) {
    return false
  }

  if (typeof participant.completed === 'boolean') {
    return participant.completed
  }

  if (typeof participant.isCompleted === 'boolean') {
    return participant.isCompleted
  }

  return participant.status === 'COMPLETED'
}

function getParticipantsFromResponse(result: AdjustmentResultResponse | null) {
  if (!result || typeof result !== 'object') {
    return []
  }

  const candidateKeys = [
    'participants',
    'participantResults',
    'results',
    'adjustmentResults',
    'memberResults',
    'settlements',
  ] as const

  for (const key of candidateKeys) {
    const value = result[key]
    if (Array.isArray(value)) {
      return value as AdjustmentResultParticipant[]
    }
  }

  const firstArrayValue = Object.values(result).find((value) => Array.isArray(value))
  return Array.isArray(firstArrayValue) ? (firstArrayValue as AdjustmentResultParticipant[]) : []
}

function updateParticipantsInResponse(
  result: AdjustmentResultResponse,
  updater: (participants: AdjustmentResultParticipant[]) => AdjustmentResultParticipant[],
) {
  const candidateKeys = [
    'participants',
    'participantResults',
    'results',
    'adjustmentResults',
    'memberResults',
    'settlements',
  ] as const

  for (const key of candidateKeys) {
    const value = result[key]
    if (Array.isArray(value)) {
      return {
        ...result,
        [key]: updater(value as AdjustmentResultParticipant[]),
      }
    }
  }

  return {
    ...result,
    participants: updater(getParticipantsFromResponse(result)),
  }
}

function getMyResultFromResponse(result: AdjustmentResultResponse | null) {
  if (!result || typeof result !== 'object') {
    return null
  }

  if (typeof result.participantId === 'string' || typeof result.userId === 'string') {
    return result
  }

  const candidateKeys = ['me', 'myResult', 'participant', 'result'] as const
  for (const key of candidateKeys) {
    const value = result[key]
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      return value as AdjustmentResultResponse
    }
  }

  return null
}

export function GroupSettlementResultPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { groupId = '1' } = useParams<{ groupId: string }>()
  const state = location.state as GroupSettlementResultLocationState | null
  const summary = state?.summary ?? null
  const travelId = summary?.tripId ?? state?.travelId ?? null
  const defaultTab: ResultTab = state?.defaultTab === 'completed' ? 'completed' : 'pending'

  const [result, setResult] = useState<AdjustmentResultResponse | null>(null)
  const [myResult, setMyResult] = useState<AdjustmentResultResponse | null>(null)
  const [selectedParticipantId, setSelectedParticipantId] = useState<string | null>(null)
  const [selectedParticipantDetail, setSelectedParticipantDetail] =
    useState<AdjustmentResultResponse | null>(null)
  const [activeTab, setActiveTab] = useState<ResultTab>(defaultTab)
  const [isLoading, setIsLoading] = useState(true)
  const [isDetailLoading, setIsDetailLoading] = useState(false)
  const [isCompletingId, setIsCompletingId] = useState<string | null>(null)
  const [isLeader, setIsLeader] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const participants = useMemo(() => getParticipantsFromResponse(result), [result])
  const pendingParticipants = useMemo(
    () => participants.filter((participant) => !isParticipantCompleted(participant)),
    [participants],
  )
  const completedParticipants = useMemo(
    () => participants.filter((participant) => isParticipantCompleted(participant)),
    [participants],
  )
  const visibleParticipants = activeTab === 'pending' ? pendingParticipants : completedParticipants
  const completedCount = completedParticipants.length
  const totalCount = participants.length
  const progress = totalCount > 0 ? (completedCount / totalCount) * 100 : 0
  const pendingTotalAmount = pendingParticipants.reduce(
    (sum, participant) => sum + getParticipantAmount(participant),
    0,
  )
  const headerAmount = result?.totalTripExpense ?? summary?.totalAmount ?? 0

  useEffect(() => {
    setActiveTab(defaultTab)
  }, [defaultTab])

  useEffect(() => {
    let mounted = true

    const fetchGroupRole = async () => {
      try {
        const groups = await groupsApi.getGroups()
        if (!mounted) {
          return
        }

        const currentGroup = groups.find((group) => group.clubId === groupId)
        setIsLeader(Boolean(currentGroup?.isLeader))
      } catch {
        if (mounted) {
          setIsLeader(false)
        }
      }
    }

    void fetchGroupRole()

    return () => {
      mounted = false
    }
  }, [groupId])

  useEffect(() => {
    if (!travelId) {
      setIsLoading(false)
      return
    }

    let mounted = true

    const fetchResults = async () => {
      setIsLoading(true)
      setError(null)

      try {
        const [resultData, myResultData] = await Promise.all([
          groupSettlementApi.getAdjustmentResults(travelId),
          groupSettlementApi.getMyAdjustmentResult(travelId),
        ])

        if (!mounted) {
          return
        }

        setResult(resultData)
        setMyResult(getMyResultFromResponse(myResultData) ?? myResultData)
      } catch {
        if (mounted) {
          setError('정산 결과를 불러오지 못했습니다.')
        }
      } finally {
        if (mounted) {
          setIsLoading(false)
        }
      }
    }

    void fetchResults()

    return () => {
      mounted = false
    }
  }, [travelId])

  useEffect(() => {
    if (!travelId || !selectedParticipantId) {
      setSelectedParticipantDetail(null)
      return
    }

    let mounted = true

    const fetchParticipantDetail = async () => {
      setIsDetailLoading(true)

      try {
        const detail = await groupSettlementApi.getParticipantAdjustmentResult(
          travelId,
          selectedParticipantId,
        )

        if (mounted) {
          setSelectedParticipantDetail(detail)
        }
      } catch {
        if (mounted) {
          setSelectedParticipantDetail(null)
        }
      } finally {
        if (mounted) {
          setIsDetailLoading(false)
        }
      }
    }

    void fetchParticipantDetail()

    return () => {
      mounted = false
    }
  }, [selectedParticipantId, travelId])

  const handleCompleteParticipant = async (participantId: string) => {
    if (!travelId || !participantId) {
      return
    }

    if (!isLeader) {
      setError(NON_LEADER_COMPLETE_MESSAGE)
      return
    }

    try {
      setError(null)
      setIsCompletingId(participantId)
      await groupSettlementApi.completeParticipantAdjustment(travelId, participantId)

      const nextParticipants = participants.map((participant) =>
        getParticipantId(participant) === participantId
          ? { ...participant, completed: true, isCompleted: true, status: 'COMPLETED' }
          : participant,
      )


      setResult((previous) =>
        previous
          ? updateParticipantsInResponse(previous, (previousParticipants) =>
              previousParticipants.map((participant) =>
                getParticipantId(participant) === participantId
                  ? { ...participant, completed: true, isCompleted: true, status: 'COMPLETED' }
                  : participant,
              ),
            )
          : previous,
      )

      setMyResult((previous) =>
        getParticipantId(previous) === participantId
          ? { ...previous, completed: true, isCompleted: true, status: 'COMPLETED' }
          : previous,
      )

      setSelectedParticipantDetail((previous) =>
        getParticipantId(previous) === participantId
          ? { ...previous, completed: true, isCompleted: true, status: 'COMPLETED' }
          : previous,
      )
    } catch {
      setError('정산 완료 처리에 실패했습니다.')
    } finally {
      setIsCompletingId(null)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <ScreenHeader
        title="정산 결과"
        onBack={() => navigate(ROUTES.travelHistory(groupId), { replace: true })}
      />

      <main className="space-y-4 px-5 pb-10 pt-3">
        {!travelId ? (
          <div className="rounded-2xl border border-dashed border-border/80 bg-card px-5 py-10 shadow-sm">
            <Empty className="border-none p-0">
              <EmptyHeader>
                <EmptyTitle>정산 결과 정보가 없습니다.</EmptyTitle>
                <EmptyDescription>여행 목록에서 다시 진입해주세요.</EmptyDescription>
              </EmptyHeader>
            </Empty>
          </div>
        ) : null}

        {(summary || result) && (
          <Card className="overflow-hidden rounded-3xl border-border/60 py-0 shadow-sm">
            <CardContent className="space-y-5 p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-lg font-bold text-foreground">
                    {summary?.tripTitle ?? '여행 정산'}
                  </p>
                  <p className="mt-1 text-3xl font-bold tracking-tight text-foreground">
                    {formatCurrency(headerAmount, 'KRW')}
                  </p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {completedCount}/{totalCount}명 완료
                  </p>
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    const myParticipantId = getParticipantId(myResult)
                    if (myParticipantId) {
                      setSelectedParticipantId(myParticipantId)
                    }
                  }}
                  className="rounded-2xl px-4"
                >
                  내 결과
                </Button>
              </div>

              <div className="space-y-2">
                <div className="h-3 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary transition-all"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <p className="text-sm font-semibold text-foreground">진행률 {Math.round(progress)}%</p>
              </div>
            </CardContent>
          </Card>
        )}

        {error ? (
          <div className="rounded-2xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm whitespace-pre-line text-destructive">
            {error}
          </div>
        ) : null}

        {isLoading ? (
          <Card className="rounded-3xl border-border/60 py-0 shadow-sm">
            <CardContent className="space-y-3 p-5">
              <div className="h-6 w-32 animate-pulse rounded bg-muted/50" />
              <div className="h-20 w-full animate-pulse rounded-2xl bg-muted/40" />
              <div className="h-20 w-full animate-pulse rounded-2xl bg-muted/40" />
            </CardContent>
          </Card>
        ) : null}

        {!isLoading && (
          <Card className="rounded-3xl border-border/60 py-0 shadow-sm">
            <CardContent className="p-5">
              <div className="flex gap-6 border-b border-border/70">
                <button
                  type="button"
                  onClick={() => setActiveTab('pending')}
                  className={`pb-3 text-base font-bold transition-colors ${
                    activeTab === 'pending'
                      ? 'border-b-4 border-foreground text-foreground'
                      : 'text-muted-foreground'
                  }`}
                >
                  대기 {pendingParticipants.length}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('completed')}
                  className={`pb-3 text-base font-bold transition-colors ${
                    activeTab === 'completed'
                      ? 'border-b-4 border-foreground text-foreground'
                      : 'text-muted-foreground'
                  }`}
                >
                  완료 {completedParticipants.length}
                </button>
              </div>

              <div className="mt-5">
                <p className="mb-4 text-base font-bold text-foreground">
                  {activeTab === 'pending'
                    ? `총 ${formatCurrency(pendingTotalAmount, 'KRW')}`
                    : '완료된 정산'}
                </p>

                {!isLeader && activeTab === 'pending' ? (
                  <div className="mb-4 text-xs whitespace-pre-line text-muted-foreground">
                    {NON_LEADER_COMPLETE_MESSAGE}
                  </div>
                ) : null}

                {visibleParticipants.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-border/80 px-4 py-10 text-center text-sm text-muted-foreground">
                    {activeTab === 'pending' ? '정산이 완료되었습니다' : '표시할 참여자가 없습니다.'}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {visibleParticipants.map((participant) => {
                      const participantId = getParticipantId(participant)
                      const isPendingTab = activeTab === 'pending'

                      return (
                        <div
                          key={participantId}
                          className="flex items-center justify-between gap-3 rounded-2xl bg-muted/25 p-4"
                        >
                          <button
                            type="button"
                            onClick={() => setSelectedParticipantId(participantId)}
                            className="flex min-w-0 flex-1 items-center gap-3 text-left"
                          >
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-muted text-base font-bold text-foreground">
                              {getParticipantName(participant).charAt(0)}
                            </div>
                            <div className="min-w-0">
                              <p className="truncate text-xl font-bold tracking-tight text-foreground">
                                {formatCurrency(getParticipantAmount(participant), 'KRW')}
                              </p>
                              <p className="mt-0.5 text-[10px] text-muted-foreground">
                                사용 금액: {formatCurrency(getParticipantSpentAmount(participant), 'KRW')}
                              </p>
                              <p className="mt-1 truncate text-xs font-semibold text-muted-foreground">
                                {getParticipantName(participant)}
                              </p>
                            </div>
                          </button>

                          {isPendingTab ? (
                            <Button
                              type="button"
                              variant="secondary"
                              onClick={() => handleCompleteParticipant(participantId)}
                              disabled={!isLeader || isCompletingId === participantId}
                              className="rounded-full px-5"
                            >
                              {isCompletingId === participantId ? '처리중' : '완료 처리'}
                            </Button>
                          ) : (
                            <div className="rounded-full bg-primary/10 px-4 py-2 text-sm font-semibold text-primary">
                              완료
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}
      </main>

      <Drawer
        open={Boolean(selectedParticipantId)}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedParticipantId(null)
          }
        }}
      >
        <DrawerContent className="mx-auto max-w-md rounded-t-[2rem] px-5 pb-7 pt-4">
          <DrawerHeader className="px-0 pb-4 pt-0 text-left">
            <DrawerTitle className="text-lg font-bold text-foreground">
              {selectedParticipantDetail ? getParticipantName(selectedParticipantDetail) : '참여자 상세'}
            </DrawerTitle>
            <DrawerDescription>참여자별 정산 금액과 사용 내역을 확인할 수 있습니다.</DrawerDescription>
          </DrawerHeader>

          {isDetailLoading ? (
            <div className="h-28 animate-pulse rounded-2xl bg-muted/40" />
          ) : selectedParticipantDetail ? (
            <div className="space-y-4">
              <div className="rounded-2xl bg-muted/25 p-4 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">정산 금액</span>
                   <span className="font-semibold text-foreground">
                    {formatCurrency(getParticipantAmount(selectedParticipantDetail), 'KRW')}
                  </span>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-muted-foreground">총 사용 금액</span>
                  <span className="font-semibold text-foreground">
                    {formatCurrency(getParticipantSpentAmount(selectedParticipantDetail), 'KRW')}
                  </span>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-muted-foreground">정산 상태</span>
                  <span className={`font-semibold ${isParticipantCompleted(selectedParticipantDetail) ? 'text-primary' : 'text-sky-700'}`}>
                    {isParticipantCompleted(selectedParticipantDetail) ? '완료' : '대기'}
                  </span>
                </div>
              </div>

              {(selectedParticipantDetail.details ?? []).length > 0 ? (
                <div className="space-y-3">
                  <p className="text-sm font-semibold text-foreground">사용 내역</p>
                  {(selectedParticipantDetail.details ?? []).map(
                    (detail: AdjustmentResultDetail, index: number) => (
                      <div
                        key={`${detail.franchiseName ?? 'detail'}-${detail.transactionAt ?? index}`}
                        className="rounded-2xl bg-muted/25 px-4 py-3"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-foreground">
                              {detail.franchiseName ?? '사용처'}
                            </p>
                            <p className="mt-1 text-xs text-muted-foreground">
                              {formatDateTime(detail.transactionAt)}
                            </p>
                          </div>
                          <div className="flex flex-col items-end gap-0.5 shrink-0 text-right">
                            <p className="font-semibold text-foreground">
                              {formatCurrency(detail.amount ?? 0, detail.currency ?? 'KRW')}
                            </p>
                            {detail.currency && detail.currency !== 'KRW' && detail.krwAmount && (
                              <p className="text-[10px] text-muted-foreground">
                                ({formatCurrency(detail.krwAmount, 'KRW')})
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    ),
                  )}
                </div>
              ) : null}

              {!isParticipantCompleted(selectedParticipantDetail) ? (
                <Button
                  type="button"
                  onClick={() => handleCompleteParticipant(getParticipantId(selectedParticipantDetail))}
                  disabled={
                    !isLeader ||
                    !getParticipantId(selectedParticipantDetail) ||
                    isCompletingId === getParticipantId(selectedParticipantDetail)
                  }
                  className="h-12 w-full rounded-2xl text-base font-semibold"
                >
                  {isCompletingId === getParticipantId(selectedParticipantDetail)
                    ? '처리중'
                    : '완료 처리'}
                </Button>
              ) : null}

              {!isLeader && !isParticipantCompleted(selectedParticipantDetail) ? (
                <p className="text-center text-sm whitespace-pre-line text-muted-foreground">
                  {NON_LEADER_COMPLETE_MESSAGE}
                </p>
              ) : null}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-border/80 px-4 py-8 text-center text-sm text-muted-foreground">
              참여자 상세 정보를 불러오지 못했습니다.
            </div>
          )}
        </DrawerContent>
      </Drawer>
    </div>
  )
}
