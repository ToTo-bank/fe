import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";

import { ScreenHeader } from "@/components/common/ScreenHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { groupsApi } from '@/features/groups/api/groupsApi'
import { groupSettlementApi } from '@/features/groups/api/groupSettlementApi'
import { BottomActionBar } from "@/features/groups/components/settlement/BottomActionBar";
import { ParticipantSelectSheet } from "@/features/groups/components/settlement/ParticipantSelectSheet";
import { PaymentDetailSheet } from "@/features/groups/components/settlement/PaymentDetailSheet";
import { PaymentSelectionList } from "@/features/groups/components/settlement/PaymentSelectionList";
import { SettlementCompleteCard } from "@/features/groups/components/settlement/SettlementCompleteCard";
import { useClubIdByGroupId } from "@/features/groups/hooks/useGroupClubId";
import type { SettlementMember, SettlementPayment, SettlementSummary, SettlementTransaction, SettlementTrip, } from "@/features/groups/types/settlement"
import { travelApi } from '@/features/travels/api/travelsApi'
import type { TravelHistory } from '@/features/travels/types/travelHistory'
import {
  isCompletedAdjustmentStatus,
  isInProgressAdjustmentStatus,
} from '@/features/travels/utils/adjustmentStatus'
import { ROUTES } from '@/utils/constants/routes'

type SettlementStep = "payment-selection" | "complete";

const BULK_APPLY_POLICY = "overwrite-selected-payments";
const NON_LEADER_ADJUST_MESSAGE =
  '모임장이 아닌 사람은 정산자를 조정할 수 없습니다.'

function toDateOnly(value: string) {
  const date = new Date(value);
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function isTripEnded(endDate: string) {
  const today = new Date();
  const todayDateOnly = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const endDateOnly = toDateOnly(endDate);
  return todayDateOnly.getTime() > endDateOnly.getTime();
}

function isSettlementAvailable(trip: SettlementTrip) {
  if (trip.status === "settled") {
    return true;
  }

  return isTripEnded(trip.endDate);
}

function formatDate(dateText: string) {
  const date = new Date(dateText);
  return `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(2, "0")}.${String(date.getDate()).padStart(2, "0")}`;
}

function formatKrw(amount: number) {
  return `${new Intl.NumberFormat("ko-KR").format(amount)} KRW`;
}

function getParticipantNamesFromUnknown(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return []
  }

  return value
    .map((item) => {
      if (typeof item === 'string') {
        return item.trim()
      }

      if (item && typeof item === 'object') {
        const candidate = (item as Record<string, unknown>).participantName
          ?? (item as Record<string, unknown>).userName
          ?? (item as Record<string, unknown>).name

        return typeof candidate === 'string' ? candidate.trim() : ''
      }

      return ''
    })
    .filter((name): name is string => Boolean(name))
}

function extractTransactionParticipantNames(transaction: SettlementTransaction): string[] {
  const candidateKeys = [
    'participantNames',
    'participants',
    'participantInfos',
    'adjustmentParticipants',
    'memberResults',
  ] as const

  for (const key of candidateKeys) {
    const names = getParticipantNamesFromUnknown(transaction[key])
    if (names.length > 0) {
      return names
    }
  }

  return []
}

function mapTransactionToPayment(transaction: SettlementTransaction): SettlementPayment {
  return {
    id: transaction.transactionId,
    cardId: transaction.cardId,
    franchiseId: transaction.franchiseId,
    merchantName: transaction.franchiseName,
    paidAt: transaction.createdAt,
    countryCode: (transaction.currency as string) === 'KRW' ? 'KR' : 'US', // fallback
    currency: (transaction.currency as string) || 'KRW',
    foreignAmount: transaction.amount,
    krwAmount: transaction.krwAmount ?? transaction.amount,
    address: transaction.franchiseName,
    participantIds: transaction.participantIds,
    participantNames: extractTransactionParticipantNames(transaction),
  }
}

function mapTravelStatus(status: string, isOngoing: boolean): SettlementTrip['status'] {
  if (status === 'SETTLED') {
    return 'settled'
  }

  if (isOngoing) {
    return 'ongoing'
  }

  return 'ended'
}

function getParticipantDelta(previous: string[], next: string[]) {
  const previousSet = new Set(previous)
  const nextSet = new Set(next)

  return {
    added: next.filter((participantId) => !previousSet.has(participantId)),
    removed: previous.filter((participantId) => !nextSet.has(participantId)),
  }
}

function getCommonParticipantIds(paymentIds: string[], participantMap: Record<string, string[]>) {
  if (paymentIds.length === 0) {
    return []
  }

  return paymentIds.reduce<string[]>((commonIds, paymentId, index) => {
    const currentIds = participantMap[paymentId] ?? []

    if (index === 0) {
      return currentIds
    }

    return commonIds.filter((participantId) => currentIds.includes(participantId))
  }, [])
}

function buildMemberLookup(members: SettlementMember[]) {
  const memberMap = new Map<string, SettlementMember>()

  members.forEach((member) => {
    memberMap.set(member.id, member)

    if (member.userId) {
      memberMap.set(member.userId, member)
    }
  })

  return memberMap
}

function resolveTravelMembers(
  participantIds: string[] | undefined,
  memberLookup: Map<string, SettlementMember>,
) {
  if (!participantIds?.length) {
    return []
  }

  const uniqueMembers = new Map<string, SettlementMember>()

  participantIds.forEach((participantId) => {
    const matchedMember = memberLookup.get(participantId)

    if (matchedMember) {
      uniqueMembers.set(matchedMember.id, matchedMember)
    }
  })

  return Array.from(uniqueMembers.values())
}

function collectTravelParticipantIds(
  participantIds: string[] | undefined,
  payments: SettlementPayment[],
) {
  const uniqueIds = new Set<string>(participantIds ?? [])

  payments.forEach((payment) => {
    getStoredParticipantIds(payment.participantIds).forEach((participantId) => {
      uniqueIds.add(participantId)
    })
  })

  return Array.from(uniqueIds)
}

function getDefaultParticipantIds(members: SettlementMember[]) {
  return members.map((member) => member.id)
}

function getStoredParticipantIds(participantIds: string[] | undefined) {
  return Array.isArray(participantIds) ? participantIds : []
}

function getEditableParticipantIds(
  participantIds: string[] | undefined,
  members: SettlementMember[],
) {
  const memberIdSet = new Set(
    members.flatMap((member) => (member.userId ? [member.id, member.userId] : [member.id])),
  )
  return (participantIds ?? []).filter((participantId) =>
    memberIdSet.has(participantId),
  )
}

interface GroupSettlementLocationState {
  selectedTravel?: TravelHistory
}

function mapSelectedTravelStatus(adjustmentStatus: string | undefined): SettlementTrip['status'] {
  if (isCompletedAdjustmentStatus(adjustmentStatus)) {
    return 'settled'
  }

  if (isInProgressAdjustmentStatus(adjustmentStatus)) {
    return 'ongoing'
  }

  return 'ended'
}

export function GroupSettlementPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { groupId = "1" } = useParams<{ groupId: string }>();
  const clubId = useClubIdByGroupId(groupId, { allowGroupIdAsClubId: true })
  const [step, setStep] = useState<SettlementStep>("payment-selection");
  const [selectedPaymentIds, setSelectedPaymentIds] = useState<string[]>([]);
  const [paymentParticipantsMap, setPaymentParticipantsMap] = useState<Record<string, string[]>>({});
  const [isParticipantSheetOpen, setIsParticipantSheetOpen] = useState(false);
  const [detailPaymentId, setDetailPaymentId] = useState<string | null>(null);
  const [draftDetailParticipantIds, setDraftDetailParticipantIds] = useState<string[]>([]);
  const [draftBulkParticipantIds, setDraftBulkParticipantIds] = useState<string[]>([]);
  const [settlementSummary, setSettlementSummary] = useState<SettlementSummary | null>(null);
  const [trip, setTrip] = useState<SettlementTrip | null>(null)
  const [tripPayments, setTripPayments] = useState<SettlementPayment[]>([])
  const [groupMembers, setGroupMembers] = useState<SettlementMember[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isLeader, setIsLeader] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  const memberLookup = useMemo(() => buildMemberLookup(groupMembers), [groupMembers])
  const selectedTravel = useMemo(() => {
    const state = location.state as GroupSettlementLocationState | null
    return state?.selectedTravel ?? null
  }, [location.state])
  const canSettle = useMemo(() => (trip ? isSettlementAvailable(trip) : false), [trip])
  const selectedPayments = useMemo(
    () => tripPayments.filter((payment) => selectedPaymentIds.includes(payment.id)),
    [selectedPaymentIds, tripPayments],
  )
  const selectedAmountTotal = useMemo(() => {
    const uniqueMap = new Map<string, number>()
    selectedPayments.forEach((p) => uniqueMap.set(p.id, p.krwAmount))
    return Array.from(uniqueMap.values()).reduce((sum, val) => sum + val, 0)
  }, [selectedPayments])

  const totalSettlementAmount = useMemo(() => {
    const uniqueMap = new Map<string, number>()
    tripPayments.forEach((p) => uniqueMap.set(p.id, p.krwAmount))
    return Array.from(uniqueMap.values()).reduce((sum, val) => sum + val, 0)
  }, [tripPayments])
  const detailPayment = useMemo(
    () => tripPayments.find((payment) => payment.id === detailPaymentId) ?? null,
    [detailPaymentId, tripPayments],
  )

  const buildPaymentParticipantsMap = (
    payments: SettlementPayment[],
    members: SettlementMember[],
  ) => {
    const defaultParticipantIds = getDefaultParticipantIds(members)

    return Object.fromEntries(
      payments.map((payment) => {
        const storedParticipantIds = getStoredParticipantIds(payment.participantIds)

        return [
          payment.id,
          storedParticipantIds.length > 0 ? storedParticipantIds : defaultParticipantIds,
        ]
      }),
    )
  }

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
    let mounted = true

    const fetchGroupMembers = async () => {
      try {
        const groupDetail = await groupsApi.getGroupDetail(groupId)

        if (!mounted) {
          return
        }

        setGroupMembers(
          groupDetail.members.map((member) => ({
            id: member.participantId ?? member.userId,
            userId: member.userId,
            name: member.name,
          })),
        )
      } catch {
        if (mounted) {
          setGroupMembers([])
        }
      }
    }

    void fetchGroupMembers();

    return () => {
      mounted = false
    }
  }, [groupId])

  useEffect(() => {
    let mounted = true

    const fetchSettlementData = async () => {
      setIsLoading(true)
      setLoadError(null)
      setActionError(null)

      try {
        if (selectedTravel) {
          setPaymentParticipantsMap({})
          setSelectedPaymentIds([])
          setDraftBulkParticipantIds([])
          setDraftDetailParticipantIds([])

          const transactionData = await groupSettlementApi.getTransactions(selectedTravel.travelId)

          if (!mounted) {
            return
          }

          const payments = transactionData.transactions
            .map(mapTransactionToPayment)
            .sort((left, right) => new Date(right.paidAt).getTime() - new Date(left.paidAt).getTime())
          const travelMembers = resolveTravelMembers(
            collectTravelParticipantIds(selectedTravel.participantIds, payments),
            memberLookup,
          )
          const defaultParticipantIds = getDefaultParticipantIds(travelMembers)

          setTrip({
            id: selectedTravel.travelId,
            title: selectedTravel.name,
            destination: selectedTravel.country,
            startDate: selectedTravel.startDate,
            endDate: selectedTravel.endDate,
            status: mapSelectedTravelStatus(selectedTravel.adjustmentStatus),
            members: travelMembers,
          })
          setTripPayments(payments)
          setPaymentParticipantsMap(buildPaymentParticipantsMap(payments, travelMembers))
          setDraftBulkParticipantIds(defaultParticipantIds)
          setDraftDetailParticipantIds(defaultParticipantIds)

          return
        }

        const activeTravel = clubId ? await travelApi.getActiveTravel(clubId) : null

        if (!mounted) {
          return;
        };

        if (!activeTravel) {
          setTrip(null)
          setTripPayments([])
          return
        }

        setPaymentParticipantsMap({})
        setSelectedPaymentIds([])
        setDraftBulkParticipantIds([])
        setDraftDetailParticipantIds([])

        const transactionData = await groupSettlementApi.getTransactions(activeTravel.travelId)

        if (!mounted) {
          return
        }

        const payments = transactionData.transactions
          .map(mapTransactionToPayment)
          .sort((left, right) => new Date(right.paidAt).getTime() - new Date(left.paidAt).getTime())
        const travelMembers = resolveTravelMembers(
          collectTravelParticipantIds(activeTravel.participantIds, payments),
          memberLookup,
        )
        const defaultParticipantIds = getDefaultParticipantIds(travelMembers)

        setTrip({
          id: activeTravel.travelId,
          title: activeTravel.name,
          destination: activeTravel.country,
          startDate: activeTravel.startDate,
          endDate: activeTravel.endDate,
          status: mapTravelStatus(activeTravel.travelStatus, activeTravel.isOngoing),
          members: travelMembers,
        })
        setTripPayments(payments)
        setPaymentParticipantsMap(buildPaymentParticipantsMap(payments, travelMembers))
        setDraftBulkParticipantIds(defaultParticipantIds)
        setDraftDetailParticipantIds(defaultParticipantIds)
      } catch {
        if (mounted) {
          setLoadError('정산 정보를 불러오지 못했습니다.')
          setTrip(null)
          setTripPayments([])
        }
      } finally {
        if (mounted) {
          setIsLoading(false)
        }
      }
    }

    void fetchSettlementData()

    return () => {
      mounted = false
    }
  }, [clubId, memberLookup, selectedTravel])

  useEffect(() => {
    setSelectedPaymentIds([])
    setPaymentParticipantsMap({})
    setIsParticipantSheetOpen(false)
    setDetailPaymentId(null)
    setDraftDetailParticipantIds([])
    setDraftBulkParticipantIds([])
    setSettlementSummary(null)
    setActionError(null)
    setStep("payment-selection")
  }, [trip?.id])

  useEffect(() => {
    if (!trip || !canSettle || tripPayments.length === 0) {
      return;
    }

    setPaymentParticipantsMap((previous) => {
      const next = { ...previous };
      let updated = false;

      tripPayments.forEach((payment) => {
        const storedParticipantIds = getStoredParticipantIds(next[payment.id])
        const fallbackParticipantIds = getDefaultParticipantIds(trip.members)
        const resolvedParticipantIds =
          storedParticipantIds.length > 0 ? storedParticipantIds : fallbackParticipantIds

        if (
          !Array.isArray(next[payment.id]) ||
          resolvedParticipantIds.length !== next[payment.id].length ||
          resolvedParticipantIds.some((participantId, index) => next[payment.id][index] !== participantId)
        ) {
          next[payment.id] = resolvedParticipantIds
          updated = true
        }
      });

      return updated ? next : previous;
    });
  }, [trip, canSettle, tripPayments]);

  const togglePaymentSelect = (paymentId: string, checked: boolean) => {
    if (!trip) {
      return;
    }

    if (!isLeader) {
      setActionError(NON_LEADER_ADJUST_MESSAGE)
      return
    }

    if (checked) {
      setSelectedPaymentIds((previous) => (previous.includes(paymentId) ? previous : [...previous, paymentId]))
      setPaymentParticipantsMap((previous) => {
        if (previous[paymentId]?.length) {
          return previous;
        }

        return {
          ...previous,
          [paymentId]: getDefaultParticipantIds(trip.members),
        };
      });
    } else {
      setSelectedPaymentIds((previous) => previous.filter((id) => id !== paymentId));
    }
  };

  const openParticipantSheet = () => {
    if (!trip || selectedPaymentIds.length === 0) {
      return;
    }

    if (!isLeader) {
      setActionError(NON_LEADER_ADJUST_MESSAGE)
      return
    }

    const commonParticipantIds = getCommonParticipantIds(selectedPaymentIds, paymentParticipantsMap)

    setDraftBulkParticipantIds(
      commonParticipantIds.length > 0
        ? commonParticipantIds
        : getDefaultParticipantIds(trip.members),
    );
    setIsParticipantSheetOpen(true)
  }

  const toggleDraftBulkMember = (memberId: string) => {
    if (!isLeader) {
      return
    }

    setDraftBulkParticipantIds((previous) =>
      previous.includes(memberId)
        ? previous.filter((id) => id !== memberId)
        : [...previous, memberId],
    )
  }

  const saveBulkParticipants = async () => {
    if (!trip || !selectedPaymentIds.length || !draftBulkParticipantIds.length) {
      return;
    }

    if (!isLeader) {
      setActionError(NON_LEADER_ADJUST_MESSAGE)
      return
    }

    try {
      setIsSaving(true)
      setActionError(null)

      if (BULK_APPLY_POLICY === "overwrite-selected-payments") {
        await Promise.all(
          selectedPaymentIds.flatMap((paymentId) => {
            const previousParticipantIds =
              getEditableParticipantIds(paymentParticipantsMap[paymentId], trip.members)
            const { added, removed } = getParticipantDelta(previousParticipantIds, draftBulkParticipantIds)

            return [
              ...added.map((participantId) =>
                groupSettlementApi.addTransactionParticipant(trip.id, paymentId, participantId),
              ),
              ...removed.map((participantId) =>
                groupSettlementApi.removeTransactionParticipant(trip.id, paymentId, participantId),
              ),
            ]
          }),
        )

        setPaymentParticipantsMap((previous) => {
          const next = { ...previous }

          selectedPaymentIds.forEach((paymentId) => {
            next[paymentId] = draftBulkParticipantIds
          })

          return next;
        })
        setSelectedPaymentIds([])
      }

      setIsParticipantSheetOpen(false)
    } catch {
      setActionError('참여 인원 조정에 실패했어요.')
    } finally {
      setIsSaving(false)
    }
  }

  const openDetailSheet = (paymentId: string) => {
    if (!trip) {
      return;
    }

    const assigned = getEditableParticipantIds(paymentParticipantsMap[paymentId], trip.members)
    setDraftDetailParticipantIds(
      assigned.length > 0 ? assigned : getDefaultParticipantIds(trip.members),
    );
    setDetailPaymentId(paymentId);
  };

  const toggleDraftDetailMember = (memberId: string) => {
    if (!isLeader) {
      return
    }

    setDraftDetailParticipantIds((previous) =>
      previous.includes(memberId) ? previous.filter((id) => id !== memberId) : [...previous, memberId],
    )
  };

  const saveDetailParticipants = async () => {
    if (!detailPaymentId || !draftDetailParticipantIds.length || !trip) {
      return;
    }

    if (!isLeader) {
      setActionError(NON_LEADER_ADJUST_MESSAGE)
      return
    }

    try {
      setIsSaving(true)
      setActionError(null)

      const previousParticipantIds =
        getEditableParticipantIds(paymentParticipantsMap[detailPaymentId], trip.members)
      const { added, removed } = getParticipantDelta(previousParticipantIds, draftDetailParticipantIds)

      await Promise.all([
        ...added.map((participantId) =>
          groupSettlementApi.addTransactionParticipant(trip.id, detailPaymentId, participantId),
        ),
        ...removed.map((participantId) =>
          groupSettlementApi.removeTransactionParticipant(trip.id, detailPaymentId, participantId),
        ),
      ])

      setPaymentParticipantsMap((previous) => ({
        ...previous,
        [detailPaymentId]: draftDetailParticipantIds,
      }))
      setSelectedPaymentIds([])
      setDetailPaymentId(null)
    } catch {
      setActionError('정산자 변경에 실패했습니다.')
    } finally {
      setIsSaving(false)
    }
  }

  const saveSettlement = async () => {
    if (!trip || tripPayments.length === 0) {
      return;
    }

    if (!isLeader) {
      setActionError(NON_LEADER_ADJUST_MESSAGE)
      return
    }

    try {
      setIsSaving(true)
      setActionError(null)

      await groupSettlementApi.createAdjustment(trip.id)

      const summary: SettlementSummary = {
        tripId: trip.id,
        tripTitle: trip.title,
        selectedCount: tripPayments.length,
        totalAmount: totalSettlementAmount,
      }

      setSettlementSummary(summary)
      navigate(ROUTES.groupSettlementResult(groupId), {
        replace: true,
        state: { summary },
      })
    } catch {
      setActionError('정산 완료 처리에 실패했어요.')
    } finally {
      setIsSaving(false)
    }
  }

  const resetToSelection = () => {
    setStep("payment-selection");
    setSelectedPaymentIds([]);
    setPaymentParticipantsMap({});
    setDetailPaymentId(null);
  };

  return (
    <div className="scrollbar-hide min-h-screen overflow-y-auto bg-background pb-24">
      <ScreenHeader
        title={step === "complete" ? "정산 완료" : "여행 정산"}
        onBack={() => {
          if (step === "complete") {
            setStep("payment-selection");
            return;
          }

          navigate(ROUTES.travelHistory(groupId));
        }}
      />

      {isLoading ? (
        <main className="space-y-4 px-5 pt-2">
          <Card className="rounded-2xl border-border/60 py-0 shadow-sm">
            <CardContent className="space-y-3 p-5">
              <div className="h-5 w-32 animate-pulse rounded bg-muted/50" />
              <div className="h-4 w-full animate-pulse rounded bg-muted/40" />
              <div className="h-4 w-2/3 animate-pulse rounded bg-muted/40" />
            </CardContent>
          </Card>
        </main>
      ) : null}

      {!isLoading && loadError ? (
        <main className="space-y-4 px-5 pt-2">
          <div className="rounded-2xl border border-dashed border-border/80 bg-card px-5 py-10 shadow-sm">
            <Empty className="border-none p-0">
              <EmptyHeader>
                <EmptyTitle>정산 내역을 불러올 수 없어요</EmptyTitle>
                <EmptyDescription>{loadError}</EmptyDescription>
              </EmptyHeader>
            </Empty>
          </div>
        </main>
      ) : null}

      {!isLoading && !loadError && actionError ? (
        <main className="px-5 pt-2">
          <div className="rounded-2xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
            {actionError}
          </div>
        </main>
      ) : null}

      {!isLoading && !loadError && !trip ? (
        <main className="space-y-4 px-5 pt-2">
          <div className="rounded-2xl border border-dashed border-border/80 bg-card px-5 py-10 shadow-sm">
            <Empty className="border-none p-0">
              <EmptyHeader>
                <EmptyTitle>정산 가능한 여행이 없습니다.</EmptyTitle>
                <EmptyDescription>여행 목록에서 종료된 여행을 선택해 정산을 시작해주세요.</EmptyDescription>
              </EmptyHeader>
            </Empty>
          </div>
        </main>
      ) : null}

      {!isLoading && !loadError && trip && !canSettle ? (
        <main className="space-y-4 px-5 pt-2">
          <Card className="rounded-2xl border-border/60 py-0 shadow-sm">
            <CardContent className="space-y-2 p-5">
              <p className="text-base font-bold text-foreground">여행이 종료된 후 정산할 수 있어요</p>
              <p className="text-sm text-muted-foreground">현재 여행이 진행 중이라 아직 정산을 시작할 수 없어요. 여행 종료 후 자동으로 정산이 가능해져요.</p>
              <p className="text-xs font-medium text-muted-foreground">종료일: {formatDate(trip.endDate)} 다음 날부터 정산 가능</p>
            </CardContent>
          </Card>
        </main>
      ) : null}

      {!isLoading && !loadError && step === 'payment-selection' && trip && canSettle ? (
        <main className="space-y-4 px-5 pt-2 pb-30">
          <section className="py-4">
            <p className="text-lg font-semibold text-foreground">정산 멤버를 한 번에 설정해요</p>
            <p className="mt-1 text-sm text-muted-foreground">
              결제별 참여자를 확인하고 필요한 경우 정산자를 조정할 수 있습니다.
            </p>
          </section>

          {!isLeader ? (
            <div className="mt-2 text-xs text-muted-foreground">
              {NON_LEADER_ADJUST_MESSAGE}
            </div>
          ) : null}

          <section className="rounded-2xl border border-border/60 bg-card px-4 py-4 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-foreground">여행 참여자</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  거래를 누르거나 선택 후 하단 버튼으로 참여 인원을 수정할 수 있어요.
                </p>
              </div>
              <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
                {trip.members.length}명
              </span>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {trip.members.map((member) => (
                <span
                  key={member.id}
                  className="rounded-full border border-border/60 bg-muted/30 px-3 py-1.5 text-sm text-foreground"
                >
                  {member.name}
                </span>
              ))}
            </div>
          </section>

          <PaymentSelectionList
            payments={tripPayments}
            selectedPaymentIds={selectedPaymentIds}
            paymentParticipantsMap={paymentParticipantsMap}
            members={trip.members}
            canEdit={isLeader}
            onClearSelection={() => setSelectedPaymentIds([])}
            onToggleSelect={togglePaymentSelect}
            onOpenDetail={openDetailSheet}
          />

          <section className="rounded-2xl bg-card px-4 py-3 shadow-sm">
            <p className="text-sm font-semibold text-foreground">정산 금액 요약</p>
            <div className="mt-1 flex items-center justify-between text-xs text-muted-foreground">
              <span>총 {tripPayments.length}건</span>
              <span>{formatKrw(totalSettlementAmount)}</span>
            </div>
          </section>
        </main>
      ) : null}

      {!isLoading && step === "complete" && settlementSummary ? (
        <main className="px-5 pt-2">
          <SettlementCompleteCard summary={settlementSummary} onConfirm={resetToSelection} />
        </main>
      ) : null}

      {!isLoading && !loadError && step === "payment-selection" && trip && canSettle ? (
        <BottomActionBar>
          <div className="space-y-2">
            <Button
              type="button"
              onClick={saveSettlement}
              disabled={!isLeader || tripPayments.length === 0 || isSaving}
              className="h-14 w-full rounded-2xl text-base font-semibold shadow-lg shadow-primary/20"
            >
              {isSaving ? '저장 중...' : '정산 저장'}
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={openParticipantSheet}
              disabled={!isLeader || selectedPaymentIds.length === 0 || isSaving}
              className="h-10 w-full rounded-xl"
            >
              선택 항목 정산자 일괄 설정
            </Button>
          </div>
        </BottomActionBar>
      ) : null}

      {trip ? (
        <ParticipantSelectSheet
          open={isParticipantSheetOpen}
          onOpenChange={setIsParticipantSheetOpen}
          travelTitle={trip.title}
          selectedPaymentCount={selectedPaymentIds.length}
          totalAmount={selectedAmountTotal}
          members={trip.members}
          selectedMemberIds={draftBulkParticipantIds}
          canEdit={isLeader}
          onToggleMember={toggleDraftBulkMember}
          onSave={saveBulkParticipants}
        />
      ) : null}

      {trip ? (
        <PaymentDetailSheet
          open={Boolean(detailPaymentId)}
          payment={detailPayment}
          members={trip.members}
          selectedMemberIds={draftDetailParticipantIds}
          canEdit={isLeader}
          onToggleMember={toggleDraftDetailMember}
          onOpenChange={(open) => {
            if (!open) {
              setDetailPaymentId(null);
            }
          }}
          onSave={saveDetailParticipants}
        />
      ) : null}
    </div>
  );
}
