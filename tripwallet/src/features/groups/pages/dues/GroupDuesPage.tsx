import { ChevronLeft, ChevronRight, Loader2, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'

import { ScreenHeader } from '@/components/common/ScreenHeader'
import { useMyAccountsQuery } from '@/features/accounts/hooks/useAccountHooks'
import type { MyAccount } from '@/features/accounts/types'
import { useAuthStore } from '@/features/auth/stores/useAuthStore'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from '@/components/ui/drawer'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { groupsApi } from '@/features/groups/api/groupsApi'
import {
  getGroupDueStatus,
  getGroupDuesSetup,
  sendGroupDueAlert,
  submitGroupDuePayment,
  type DueTransferAccountType,
  type GroupDueStatus,
} from '@/features/groups/api/groupDuesApi'
import { avatarColors } from '@/features/groups/constants/avatarColors'
import type { GroupMemberSummary } from '@/features/groups/types/group'
import { isGroupLeader } from '@/features/groups/utils/memberRole'
import { ROUTES } from '@/utils/constants/routes'

type MemberPaymentStatus = 'Paid' | 'Pending'

type MemberWithStatus = GroupMemberSummary & {
  displayName: string
  role: string
  status: MemberPaymentStatus
}

function getAccountType(productType: string): DueTransferAccountType {
  return productType === 'MULTI_CURRENCY_DEMAND_DEPOSIT' ? 'MULTICURRENCY' : 'KRW'
}

function getAccountLabel(account: MyAccount) {
  return `${account.productName} (${account.accountNo})`
}

function isPayablePersonalAccount(account: MyAccount) {
  return (
    account.productType === 'KRW' ||
    account.productType === 'KRW_DEMAND_DEPOSIT' ||
    account.productType === 'MULTI_CURRENCY_DEMAND_DEPOSIT'
  )
}

export function GroupDuesPage() {
  const navigate = useNavigate()
  const { groupId: clubId = '1' } = useParams<{ groupId: string }>()
  const currentUser = useAuthStore((state) => state.user)
  const { data: accountsResponse, isLoading: isAccountsLoading } = useMyAccountsQuery()

  const [currentDate, setCurrentDate] = useState(
    () => new Date(new Date().getFullYear(), new Date().getMonth(), 1),
  )
  const [duesAmount, setDuesAmount] = useState<number | null>(null)
  const [members, setMembers] = useState<GroupMemberSummary[]>([])
  const [statuses, setStatuses] = useState<GroupDueStatus[]>([])
  const [groupAccountId, setGroupAccountId] = useState<string | null>(null)
  const [groupAccountNo, setGroupAccountNo] = useState<string | null>(null)
  const [isLeader, setIsLeader] = useState(false)
  const [isLoadingSetup, setIsLoadingSetup] = useState(true)
  const [refreshKey, setRefreshKey] = useState(0)
  const [isPaymentDrawerOpen, setIsPaymentDrawerOpen] = useState(false)
  const [selectedAccountId, setSelectedAccountId] = useState('')
  const [accountPassword, setAccountPassword] = useState('')
  const [isSubmittingPayment, setIsSubmittingPayment] = useState(false)
  const [isSendingAlert, setIsSendingAlert] = useState(false)

  const personalAccounts = useMemo(
    () =>
      (accountsResponse?.data ?? []).filter((account) => {
        const isPayableAccount = isPayablePersonalAccount(account)
        const isSameAccountId = groupAccountId != null && account.accountId === groupAccountId
        const isSameAccountNo = groupAccountNo != null && account.accountNo === groupAccountNo

        return isPayableAccount && !isSameAccountId && !isSameAccountNo
      }),
    [accountsResponse?.data, groupAccountId, groupAccountNo],
  )

  useEffect(() => {
    if (personalAccounts.length === 0) {
      setSelectedAccountId('')
      return
    }

    setSelectedAccountId((previous) =>
      previous && personalAccounts.some((account) => account.accountId === previous)
        ? previous
        : personalAccounts[0].accountId,
    )
  }, [personalAccounts])

  useEffect(() => {
    let isMounted = true

    const loadGroupDuesData = async () => {
      setIsLoadingSetup(true)

      try {
        const [setup, groupDetail, myGroups] = await Promise.all([
          getGroupDuesSetup(clubId),
          groupsApi.getGroupDetail(clubId),
          groupsApi.getGroups(),
        ])

        if (!isMounted) return

        setDuesAmount(setup?.amount ?? null)
        setMembers(groupDetail.members ?? [])
        setGroupAccountId(groupDetail.accountId ?? null)
        setGroupAccountNo(groupDetail.accountNo ?? null)
        setIsLeader(myGroups.some((group) => group.clubId === clubId && group.isLeader))

        if (!setup) {
          setStatuses([])
          return
        }

        try {
          const dueStatuses = await getGroupDueStatus(
            clubId,
            currentDate.getFullYear(),
            currentDate.getMonth() + 1,
          )

          if (!isMounted) return
          setStatuses(dueStatuses)
        } catch (error) {
          console.error('Failed to fetch group due status:', error)
          if (isMounted) setStatuses([])
        }
      } catch (error) {
        console.error('Failed to fetch group dues data:', error)

        if (!isMounted) return
        setDuesAmount(null)
        setMembers([])
        setStatuses([])
        setGroupAccountId(null)
        setGroupAccountNo(null)
        setIsLeader(false)
      } finally {
        if (isMounted) setIsLoadingSetup(false)
      }
    }

    void loadGroupDuesData()
    return () => {
      isMounted = false
    }
  }, [clubId, currentDate, refreshKey])

  const membersWithStatus = useMemo<MemberWithStatus[]>(() => {
    const statusByUserId = new Map(statuses.map((status) => [status.userId, status]))

    return members.map((member) => {
      const matchedStatus = statusByUserId.get(member.userId)
      const isPaid = matchedStatus?.status === 'COMPLETED'

      return {
        ...member,
        displayName: matchedStatus?.name ?? member.name,
        role: isGroupLeader(member) ? '모임장' : '멤버',
        status: isPaid ? 'Paid' : 'Pending',
      }
    })
  }, [members, statuses])

  const completedCount = useMemo(
    () => membersWithStatus.filter((member) => member.status === 'Paid').length,
    [membersWithStatus],
  )

  const myDueStatus = useMemo(() => {
    const userId = currentUser?.userId?.trim()
    const userName = currentUser?.name?.trim()

    if (userId) {
      return statuses.find((status) => status.userId === userId) ?? null
    }

    if (!userName) {
      return null
    }

    return statuses.find((status) => status.name.trim() === userName) ?? null
  }, [currentUser?.name, currentUser?.userId, statuses])

  const selectedAccount = useMemo(
    () => personalAccounts.find((account) => account.accountId === selectedAccountId) ?? null,
    [personalAccounts, selectedAccountId],
  )
  const unpaidMembers = useMemo(
    () => statuses.filter((status) => status.status !== 'COMPLETED'),
    [statuses],
  )

  const totalAmount = completedCount * (duesAmount ?? 0)
  const monthLabel = `${currentDate.getMonth() + 1}월 회비`
  const hasDuesSetup = duesAmount !== null
  const isAlreadyPaid = myDueStatus?.status === 'COMPLETED'
  const hasGroupAccount = Boolean(groupAccountNo?.trim())

  const statusLabel = (status: string) =>
    status === 'Paid' ? '납부완료' : '미납'

  const handleMovePrevMonth = () => {
    setCurrentDate((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1))
  }

  const handleMoveNextMonth = () => {
    setCurrentDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1))
  }

  const handleOpenPaymentDrawer = () => {
    if (!hasGroupAccount) {
      toast.error('모임 통장이 없어 회비를 납부할 수 없습니다.')
      return
    }

    if (personalAccounts.length === 0) {
      toast.error('회비 납부에 사용할 개인 계좌가 없습니다.')
      return
    }

    setIsPaymentDrawerOpen(true)
  }

  const handleSubmitPayment = async () => {
    if (!selectedAccount || !accountPassword.trim() || isSubmittingPayment) {
      return
    }

    if (!hasGroupAccount) {
      toast.error('모임 통장이 없어 회비를 납부할 수 없습니다.')
      return
    }

    setIsSubmittingPayment(true)

    try {
      await submitGroupDuePayment({
        clubId,
        accountId: selectedAccount.accountId,
        password: accountPassword.trim(),
        accountType: getAccountType(selectedAccount.productType),
        year: currentDate.getFullYear(),
        month: currentDate.getMonth() + 1,
      })

      toast.success('회비 납부가 완료되었습니다.')
      setAccountPassword('')
      setIsPaymentDrawerOpen(false)
      setRefreshKey((prev) => prev + 1)
    } catch (error) {
      console.error('Failed to submit due payment:', error)
      toast.error(error instanceof Error ? error.message : '회비 납부 중 문제가 발생했습니다.')
    } finally {
      setIsSubmittingPayment(false)
    }
  }

  const handleSendAlert = async () => {
    if (isSendingAlert) {
      return
    }

    if (unpaidMembers.length === 0) {
      toast.success('이번 달 회비 미납 멤버가 없습니다.')
      return
    }

    setIsSendingAlert(true)

    try {
      await sendGroupDueAlert(
        clubId,
        unpaidMembers.map((member) => member.userId),
      )

      toast.success('회비 납부 알림을 전송했습니다.')
    } catch (error) {
      console.error('Failed to send due alert:', error)
      toast.error(error instanceof Error ? error.message : '회비 납부 알림 전송 중 문제가 발생했습니다.')
    } finally {
      setIsSendingAlert(false)
    }
  }

  return (
    <div className="scrollbar-hide min-h-screen overflow-y-auto bg-background pb-24">
      <ScreenHeader title="월 회비" onBack={() => navigate(-1)} />

      <div className="flex items-center justify-between px-5 pb-4 pt-2">
        <h2 className="text-xl font-bold text-foreground">회비</h2>
        <button
          type="button"
          onClick={() => navigate(ROUTES.groupDuesSetup(clubId))}
          className="rounded-full border border-border bg-card px-4 py-2 text-sm font-semibold text-foreground shadow-sm transition-colors active:bg-muted"
        >
          금액 설정
        </button>
      </div>

      <div className="px-5">
        <Card className="rounded-3xl border-border/60 py-0 shadow-sm">
          <CardContent className="p-5">
            {isLoadingSetup ? (
              <div className="py-16 text-center text-sm text-muted-foreground">
                회비 정보를 불러오는 중입니다.
              </div>
            ) : hasDuesSetup ? (
              <>
                <div className="flex items-center justify-center gap-4">
                  <button
                    type="button"
                    onClick={handleMovePrevMonth}
                    className="text-muted-foreground transition-colors active:text-foreground"
                    aria-label="이전 달"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <h3 className="text-xl font-bold text-foreground">{monthLabel}</h3>
                  <button
                    type="button"
                    onClick={handleMoveNextMonth}
                    className="text-muted-foreground transition-colors active:text-foreground"
                    aria-label="다음 달"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </div>

                <p className="mt-2 text-center text-muted-foreground">
                  1인당 {duesAmount.toLocaleString()} KRW
                </p>

                <div className="mt-5 flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">
                    {completedCount}/{membersWithStatus.length}명 납부
                  </span>
                  <span className="text-muted-foreground">{totalAmount.toLocaleString()} KRW</span>
                </div>

                <div className="mt-2 h-2 overflow-hidden rounded-full bg-border">
                  <div
                    className="h-full rounded-full bg-primary transition-all"
                    style={{
                      width:
                        membersWithStatus.length > 0
                          ? `${(completedCount / membersWithStatus.length) * 100}%`
                          : '0%',
                    }}
                  />
                </div>

                <div className="mt-4 rounded-2xl bg-muted/25 px-4 py-3 text-sm text-muted-foreground">
                  {!hasGroupAccount
                    ? '모임 통장이 없어 회비 납부를 진행할 수 없어요.'
                    : myDueStatus
                      ? isAlreadyPaid
                        ? '이번 달 회비를 이미 납부했어요.'
                        : '이번 달 회비가 아직 미납 상태예요.'
                      : '개인 계좌를 선택해 회비를 납부할 수 있어요.'}
                </div>

                <Button
                  type="button"
                  onClick={handleOpenPaymentDrawer}
                  disabled={!hasGroupAccount || isAccountsLoading || personalAccounts.length === 0 || isAlreadyPaid}
                  className="mt-4 h-12 w-full rounded-2xl font-bold"
                >
                  {!hasGroupAccount
                    ? '모임 통장 필요'
                    : isAccountsLoading
                      ? '계좌 확인 중...'
                      : isAlreadyPaid
                        ? '이미 납부 완료'
                        : `${monthLabel} 납부하기`}
                </Button>

                {isLeader ? (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => void handleSendAlert()}
                    disabled={isSendingAlert || unpaidMembers.length === 0}
                    className="mt-3 h-11 w-full rounded-2xl font-semibold"
                  >
                    {isSendingAlert ? '알림 전송 중...' : unpaidMembers.length === 0 ? '미납 멤버 없음' : '회비 납부 알림 보내기'}
                  </Button>
                ) : null}

                <div className="mt-5 flex flex-col gap-3">
                  {membersWithStatus.map((member, idx) => (
                    <div
                      key={member.userId}
                      className="flex items-center justify-between rounded-2xl border border-border/60 bg-secondary/25 px-4 py-3.5 shadow-xs"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-10 w-10 items-center justify-center rounded-full bg-linear-to-br ${avatarColors[idx % avatarColors.length]}`}
                        >
                          <span className="text-sm font-bold text-white">
                            {member.displayName.charAt(0)}
                          </span>
                        </div>
                        <div>
                          <p className="font-semibold text-foreground">{member.displayName}</p>
                          <p className="text-xs text-muted-foreground">{member.role}</p>
                        </div>
                      </div>

                      <span
                        className={`rounded-full px-3 py-1 text-sm font-medium ${
                          member.status === 'Paid'
                            ? 'bg-primary/15 text-primary'
                            : 'border border-border bg-white text-muted-foreground'
                        }`}
                      >
                        {statusLabel(member.status)}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="space-y-4">
                <div className="rounded-2xl border border-dashed border-border/70 bg-muted/20 px-4 py-8 text-center">
                  <h3 className="text-lg font-bold text-foreground">아직 등록된 회비가 없어요</h3>
                  <p className="mt-2 text-sm text-muted-foreground">
                    1인당 회비 금액과 납부일을 먼저 설정해 주세요.
                  </p>
                </div>
                <Button
                  type="button"
                  onClick={() => navigate(ROUTES.groupDuesSetup(clubId))}
                  className="h-12 w-full rounded-2xl font-bold"
                >
                  회비 등록하기
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Drawer open={isPaymentDrawerOpen} onOpenChange={setIsPaymentDrawerOpen}>
        <DrawerContent className="mx-auto max-h-[calc(100dvh-0.75rem)] max-w-md overflow-y-auto rounded-t-[2.5rem] bg-card px-5 pb-[calc(2.5rem+env(safe-area-inset-bottom))] pt-4">
          <DrawerHeader className="relative mb-8 flex items-center justify-center p-0">
            <DrawerTitle className="text-xl font-bold text-foreground">회비 납부하기</DrawerTitle>
            <button
              type="button"
              onClick={() => setIsPaymentDrawerOpen(false)}
              className="absolute right-0 top-0 flex h-10 w-10 items-center justify-center rounded-full bg-muted/80 transition-transform active:scale-95"
              aria-label="닫기"
            >
              <X className="h-5 w-5 text-muted-foreground" />
            </button>
          </DrawerHeader>

          <div className="space-y-6">
            <div className="rounded-2xl bg-muted/25 px-4 py-3 text-sm text-muted-foreground">
              {monthLabel} {duesAmount?.toLocaleString() ?? 0} KRW를 개인 계좌에서 납부합니다.
            </div>

            <div className="space-y-2">
              <label className="ml-1 text-xs font-semibold text-muted-foreground">출금 계좌</label>
              <Select value={selectedAccountId} onValueChange={setSelectedAccountId}>
                <SelectTrigger className="h-12 w-full rounded-2xl border-border/70 bg-background text-sm font-semibold">
                  <SelectValue placeholder="계좌를 선택해 주세요" />
                </SelectTrigger>
                <SelectContent>
                  {personalAccounts.map((account) => (
                    <SelectItem key={account.accountId} value={account.accountId}>
                      {getAccountLabel(account)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="ml-1 text-xs font-semibold text-muted-foreground">계좌 비밀번호</label>
              <Input
                type="password"
                inputMode="numeric"
                value={accountPassword}
                onChange={(event) => setAccountPassword(event.target.value)}
                placeholder="계좌 비밀번호를 입력해 주세요"
                className="h-14 rounded-2xl border-border/70 bg-background px-4"
              />
            </div>

            <Button
              type="button"
              onClick={() => void handleSubmitPayment()}
              disabled={!selectedAccountId || !accountPassword.trim() || isSubmittingPayment}
              className="h-14 w-full rounded-2xl text-lg font-bold"
            >
              {isSubmittingPayment ? (
                <span className="inline-flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  납부 중...
                </span>
              ) : (
                '납부하기'
              )}
            </Button>
          </div>
        </DrawerContent>
      </Drawer>
    </div>
  )
}
