import { Calendar, ChevronRight, History, ShieldCheck, Users, Wallet, Globe } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { ScreenHeader } from "@/components/common/ScreenHeader";
import { AccountActionButtons } from "@/features/accounts/components/AccountActionButtons";
import { DepositDrawer } from "@/features/accounts/components/DepositDrawer";
import { TransferDrawer } from "@/features/accounts/components/TransferDrawer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getMyCard } from "@/features/groups/api/groupCardsApi";
import { GroupAccountOverviewCard } from "@/features/groups/components/detail/GroupAccountOverviewCard";
import { useClubAccountQuery } from "@/features/groups/hooks/useGroupAccountHooks";
import { useGroupAccountStore } from "@/features/groups/stores/useGroupAccountStore";
import { useGroupClubStore } from "@/features/groups/stores/useGroupClubStore";
import { toAccountCurrencies } from "@/features/groups/utils/accountCurrency";
import { ApiError } from "@/services/api/client";
import { travelApi } from "@/features/travels/api/travelsApi";
import { COUNTRY_CONFIG } from "@/features/travels/constants/countries";
import type { ActiveTravelResponse } from "@/features/travels/types/travel";
import { ROUTES } from "@/utils/constants/routes";
import { calculateDDay, formatDDay } from "@/utils/date";
import { type Account } from '@/features/accounts/types'
import { groupsApi } from '@/features/groups/api/groupsApi'
import type { GroupDetailResponse } from '@/features/groups/types/group'


const groupAccount: Account = {
  accountId: 'group-main-account',
  accountNumber: '1002-1234-5678',
  accounAlias: '모임 통장',
  balance: 1234567890,
  createdAt: new Date().toISOString(),
}


interface GroupDetailLocationState {
  groupId?: string;
  clubId?: string;
  groupName?: string;
  accountId?: string;
  accountNo?: string;
  memberCount?: number;
  fromCreate?: boolean;
  hasGroupAccount?: boolean;
  hasTravel?: boolean;
}

const CREATED_GROUP_ID = "new-group";

export function GroupDetailPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { groupId: clubIdParam = '1' } = useParams<{ groupId: string }>()

  const state = location.state as GroupDetailLocationState | null

  const clubId = state?.clubId?.trim() || clubIdParam;

  const setSelectedGroupId = useGroupClubStore((store) => store.setSelectedGroupId);
  const setGroupClubId = useGroupClubStore((store) => store.setGroupClubId);
  const groupAccountByGroupId = useGroupAccountStore((store) => store.groupAccountByGroupId);

  const [copied, setCopied] = useState(false);
  const [isDepositOpen, setIsDepositOpen] = useState(false);
  const [isTransferOpen, setIsTransferOpen] = useState(false);
  const [activeTravel, setActiveTravel] = useState<ActiveTravelResponse | null>(null);
  const [groupDetail, setGroupDetail] = useState<GroupDetailResponse | null>(null)
  const [isTravelLoading, setIsTravelLoading] = useState(true);
  const [isCardLoading, setIsCardLoading] = useState(false);
  const [cardErrorMessage, setCardErrorMessage] = useState<string | null>(null);

  const groupAccountReference = groupAccountByGroupId[clubId];
  const accountClubId = clubId === CREATED_GROUP_ID ? undefined : clubId;
  const { data: clubAccount } = useClubAccountQuery(accountClubId);
  const accountId = clubAccount?.accountId ?? groupAccountReference?.accountId ?? state?.accountId ?? undefined;

  const groupAccountNo = clubAccount?.accountNo ?? groupAccountReference?.accountNo ?? null;
  const groupAccountCurrencies = useMemo(() => toAccountCurrencies(clubAccount?.balance ?? []), [clubAccount?.balance]);
  const depositCurrencyOptions = useMemo(() => Array.from(new Set((clubAccount?.balance ?? []).map((item) => item.currency.toUpperCase()))), [clubAccount?.balance]);

  useEffect(() => {
    setSelectedGroupId(clubId);
    setGroupClubId(clubId, clubId);
  }, [clubId, setGroupClubId, setSelectedGroupId]);

  useEffect(() => {
    if (!clubId || clubId === CREATED_GROUP_ID) {
      setGroupDetail(null)
      return
    }

    let isMounted = true

    const fetchGroupDetail = async () => {
      try {
        const data = await groupsApi.getGroupDetail(clubId)
        if (isMounted) {
          setGroupDetail(data)
        }
      } catch (error) {
        console.error('Failed to fetch group detail:', error)
        if (isMounted) {
          setGroupDetail(null)
        }
      }
    }

    void fetchGroupDetail()

    return () => {
      isMounted = false
    }
  }, [clubId])

  useEffect(() => {
    const fetchActiveTravel = async () => {
      setIsTravelLoading(true);

      if (!clubId) {
        setActiveTravel(null);
        setIsTravelLoading(false);
        return;
      }

      try {
        const data = await travelApi.getActiveTravel(clubId);
        setActiveTravel(data);
      } catch (error) {
        console.error("Failed to fetch active travel:", error);
      } finally {
        setIsTravelLoading(false);
      }
    };

    void fetchActiveTravel();
  }, [clubId]);

  const group = useMemo(
    () => ({
      id: clubId,
      name: state?.groupName?.trim() || groupDetail?.name || "New Group",
      dates: activeTravel ? `${activeTravel.startDate} ~ ${activeTravel.endDate.slice(5)}` : "No schedule yet",
      members: groupDetail?.members?.length ?? 0,
      balance: "Not linked",
      dDay: activeTravel ? formatDDay(calculateDDay(activeTravel.startDate)) : "D-Day TBD",
      destination: activeTravel?.country || "Travel / Dues Group",
    }),
    [activeTravel, clubId, groupDetail?.members?.length, groupDetail?.name, state?.groupName],
  )

  const countryPhoto = useMemo(() => {
    if (!activeTravel) return "";
    return COUNTRY_CONFIG[activeTravel.country]?.photo || "";
  }, [activeTravel]);

  const hasGroupAccount = useMemo(() => {
    if (clubAccount) {
      return true;
    }

    if (groupAccountReference?.accountId) {
      return true;
    }

    if (typeof state?.hasGroupAccount === "boolean") {
      return state.hasGroupAccount;
    }

    if (state?.fromCreate || clubId === CREATED_GROUP_ID) {
      return false;
    }
    return false
  }, [clubAccount, clubId, groupAccountReference?.accountId, state?.fromCreate, state?.hasGroupAccount])

  const hasTravel = useMemo(() => {
    if (isTravelLoading) return false
    return !!activeTravel
  }, [isTravelLoading, activeTravel])
  const groupAccountNumber = clubAccount?.accountNo || groupAccount.accountNumber
  const duesSummaryText = groupDetail?.due?.amount != null
    ? `월 ${Number(groupDetail.due.amount).toLocaleString()} KRW`
    : '미설정'

  const handleCopy = async () => {
    const accountNumberToCopy = groupAccountNo ?? groupAccountNumber

    try {
      await navigator.clipboard.writeText(accountNumberToCopy)
      setCopied(true)
      setTimeout(() => setCopied(false), 1200)
    } catch {
      setCopied(false)
    }
  }

  const handleCardButtonClick = async () => {
    if (isCardLoading) return;

    setCardErrorMessage(null);
    setIsCardLoading(true);

    try {
      const card = await getMyCard();
      navigate(`${ROUTES.groupCardManage(group.id)}?cardId=${encodeURIComponent(card.cardId)}`);
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) {
        navigate(ROUTES.groupCardIssue(group.id));
        return;
      }

      if (error instanceof Error) {
        setCardErrorMessage(error.message);
      } else {
        setCardErrorMessage("카드 조회 중 오류가 발생했습니다.");
      }
    } finally {
      setIsCardLoading(false);
    }
  }

  return (
    <div className="scrollbar-hide min-h-screen overflow-y-auto bg-background pb-24">
      <ScreenHeader title="모임 상세" onBack={() => navigate(-1)} />

      <div className="px-5 pt-2">
        {hasGroupAccount ? (
          <>
            <GroupAccountOverviewCard
              onCardClick={() => navigate(ROUTES.groupAccount(group.id))}
              onCardButtonClick={() => void handleCardButtonClick()}
              onExchangeButtonClick={() =>
                navigate(ROUTES.exchange)
              }
              accountNumber={groupAccountNo ?? groupAccountNumber}
              currencies={groupAccountCurrencies}
              copied={copied}
              onCopy={handleCopy}
            />
            {cardErrorMessage ? <p className="mt-2 text-sm text-destructive">{cardErrorMessage}</p> : null}
          </>
        ) : (
          <Card className="rounded-3xl border-border/60 py-0 shadow-sm">
            <CardContent className="space-y-4 p-5">
              <div className="rounded-2xl border border-dashed border-border/80 bg-muted/20 px-4 py-6 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <Wallet className="h-7 w-7" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-foreground">모임 통장을 아직 만들지 않았어요</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">모임 통장을 만들면 멤버들과 여행 경비를 한 곳에서 쉽게 관리할 수 있어요.</p>
              </div>

              <ul className="space-y-2 rounded-2xl bg-muted/25 p-4">
                <li className="flex items-center gap-2 text-sm text-foreground">
                  <ShieldCheck className="h-4 w-4 text-primary" />
                  투명한 공동 경비 내역 확인
                </li>
                <li className="flex items-center gap-2 text-sm text-foreground">
                  <Users className="h-4 w-4 text-primary" />
                  모임원과 간편하게 비용 관리
                </li>
              </ul>

              <Button
                type="button"
                onClick={() =>
                  navigate(ROUTES.accountCreateIntro, {
                    state: {
                      fromGroup: true,
                      groupId: group.id,
                      clubId,
                      groupName: group.name,
                    },
                  })
                }
                className="h-12 w-full rounded-2xl font-bold"
              >
                모임 통장 만들기
              </Button>
            </CardContent>
          </Card>
        )}

        {hasGroupAccount ? <AccountActionButtons onDepositClick={() => setIsDepositOpen(true)} onTransferClick={() => setIsTransferOpen(true)} className="mt-4" /> : null}
      </div>

      <div className="px-5 pt-4">
        <button onClick={() => navigate(ROUTES.groupMembers(group.id))} className="flex w-full items-center justify-between rounded-2xl bg-card px-5 py-4 shadow-sm transition-all active:scale-[0.98]">
          <div className="flex items-center gap-3">
            <Users className="h-5 w-5 text-primary" />
            <span className="font-semibold text-foreground">모임원</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="font-semibold text-foreground">{group.members}</span>
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          </div>
        </button>
      </div>

      <div className="px-5 pt-3">
        <button onClick={() => navigate(ROUTES.groupDues(group.id))} className="flex w-full items-center justify-between rounded-2xl bg-card px-5 py-4 shadow-sm transition-all active:scale-[0.98]">
          <div className="flex items-center gap-3">
            <Calendar className="h-5 w-5 text-primary" />
            <span className="font-semibold text-foreground">회비</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-sm text-muted-foreground">{duesSummaryText}</span>
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          </div>
        </button>
      </div>

      <div className="px-5 pt-3">
        <button
          onClick={() => navigate(ROUTES.travelHistory(group.id))}
          className="flex w-full items-center justify-between rounded-2xl bg-card px-5 py-4 shadow-sm transition-all active:scale-[0.98]"
        >
          <div className="flex items-center gap-3">
            <History className="h-5 w-5 text-primary" />
            <span className="font-semibold text-foreground">여행 내역</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-sm text-muted-foreground">지난 여행 기록 보기</span>
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          </div>
        </button>
      </div>

      <div className="px-5 pt-3">
        <button
          onClick={() => navigate(ROUTES.groupRecap(group.id))}
          className="flex w-full items-center justify-between rounded-2xl bg-card px-5 py-4 shadow-sm transition-all active:scale-[0.98]"
        >
          <div className="flex items-center gap-3">
            <Globe className="h-5 w-5 text-primary" />
            <span className="font-semibold text-foreground">여행 회상</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-sm text-muted-foreground">우리의 추억 돌아보기</span>
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          </div>
        </button>
      </div>

      <div className="px-5 pt-3">
        <button
          onClick={() =>
            hasGroupAccount
              ? navigate(ROUTES.groupAccount(group.id))
              : navigate(ROUTES.accountCreateIntro, {
                  state: {
                    fromGroup: true,
                    groupId: group.id,
                    clubId,
                    groupName: group.name,
                  },
                })
          }
          className="flex w-full items-center justify-between rounded-2xl bg-card px-5 py-4 shadow-sm transition-all active:scale-[0.98]"
        >
          <div className="flex items-center gap-3">
            <Wallet className="h-5 w-5 text-primary" />
            <span className="font-semibold text-foreground">모임 통장</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-sm text-muted-foreground">{hasGroupAccount ? "모임 통장 관리하기" : "통장을 먼저 만들어 주세요"}</span>
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          </div>
        </button>
      </div>

      {isTravelLoading ? (
        <div className="px-5 pb-4 pt-4">
          <div className="h-32 w-full animate-pulse rounded-2xl bg-muted/30"></div>
        </div>
      ) : hasTravel ? (
        <div className="px-5 pb-4 pt-4">
          <button
            onClick={() => navigate(ROUTES.groupSettlement(group.id))}
            className="relative flex h-40 w-full flex-col justify-end overflow-hidden rounded-2xl p-5 text-left shadow-md transition-all active:scale-[0.98]"
            style={{
              backgroundImage: `linear-gradient(to bottom, rgba(0,0,0,0.1), rgba(0,0,0,0.6)), url(${countryPhoto})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          >
            <div className="z-10">
              <p className="text-sm font-medium text-white/90">진행 중인 여행</p>
              <h3 className="mt-1 line-clamp-1 text-2xl font-bold text-white">{activeTravel?.name || group.name}</h3>
              <div className="mt-2 flex items-center justify-between">
                <p className="text-sm text-white/80">{group.dates}</p>
                <span className="rounded-full bg-white/20 px-3 py-1 text-sm font-bold text-white backdrop-blur-md">{group.dDay}</span>
              </div>
            </div>
          </button>
        </div>
      ) : (
        <div className="px-5 pb-8 pt-4">
          <Card className="rounded-3xl border-border/60 py-0 shadow-sm">
            <CardContent className="space-y-4 p-5">
              <div className="rounded-2xl border border-dashed border-border/80 bg-muted/20 px-4 py-6 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <Calendar className="h-7 w-7" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-foreground">예정된 여행이 없어요</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">새로운 여행을 만들고 모임원과 함께 일정을 관리해 보세요.</p>
              </div>

              <ul className="space-y-2 rounded-2xl bg-muted/25 p-4">
                <li className="flex items-center gap-2 text-sm text-foreground">
                  <ShieldCheck className="h-4 w-4 text-primary" />
                  여행 생성 후 정산 기능까지 한 번에
                </li>
                <li className="flex items-center gap-2 text-sm text-foreground">
                  <Users className="h-4 w-4 text-primary" />
                  모임원과 함께 여행을 준비할 수 있어요
                </li>
              </ul>

              <Button type="button" onClick={() => navigate(ROUTES.travelCreateDestination(group.id))} className="h-12 w-full rounded-2xl font-bold">
                여행 만들기
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      <DepositDrawer open={isDepositOpen} onOpenChange={setIsDepositOpen} accountId={accountId} currencyOptions={depositCurrencyOptions} defaultCurrency={depositCurrencyOptions[0] ?? "KRW"} />
      <TransferDrawer open={isTransferOpen} onOpenChange={setIsTransferOpen} accountId={accountId} currencyOptions={depositCurrencyOptions} defaultCurrency={depositCurrencyOptions[0] ?? "KRW"} />
    </div>
  );
}






