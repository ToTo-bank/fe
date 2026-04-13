import { ArrowDownLeft, ArrowUpRight, Bell, ChevronRight, LogOut, Settings } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AccountActionButtons } from "@/features/accounts/components/AccountActionButtons";
import { AccountCard } from "@/features/accounts/components/AccountCard";
import { DepositDrawer } from "@/features/accounts/components/DepositDrawer";
import { TransferDrawer } from "@/features/accounts/components/TransferDrawer";
import { useAccountQuery, useMyAccountsQuery } from "@/features/accounts/hooks/useAccountHooks";
import { getMe } from "@/features/auth/api/meApi";
import { logout } from "@/features/auth/api/logoutApi";
import { useAuthStore } from "@/features/auth/stores/useAuthStore";
import { useExchangeRateCurrentQuery } from "@/features/exchange/hooks/useExchangeHooks";
import { groupsApi } from "@/features/groups/api/groupsApi";
import { requestFcmPermissionAndRegister } from "@/features/notifications/hooks/useFcmToken";
import { useGroupClubStore } from "@/features/groups/stores/useGroupClubStore";
import { useInstallPrompt } from "@/hooks/useInstallPrompt";
import { ROUTES } from "@/utils/constants/routes";

function getUserDisplayName(user: { name?: string; email?: string } | null) {
  const name = user?.name?.trim();
  if (name) return name;

  const emailId = user?.email?.split("@")[0]?.trim();
  if (emailId) return emailId;

  return "게스트";
}

export function HomePage() {
  const [isDepositOpen, setIsDepositOpen] = useState(false);
  const [isTransferOpen, setIsTransferOpen] = useState(false);
  const [isGroupsLoading, setIsGroupsLoading] = useState(false);
  const [groupLoadError, setGroupLoadError] = useState<string | null>(null);
  const [myGroups, setMyGroups] = useState<Array<{ id: string; clubId: string; name: string }>>([]);
  const [isNotificationRequesting, setIsNotificationRequesting] = useState(false);

  const accessToken = useAuthStore((state) => state.accessToken);
  const user = useAuthStore((state) => state.user);
  const setAuth = useAuthStore((state) => state.setAuth);
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const selectedGroupId = useGroupClubStore((state) => state.selectedGroupId);
  const setSelectedGroupId = useGroupClubStore((state) => state.setSelectedGroupId);
  const setGroupClubId = useGroupClubStore((state) => state.setGroupClubId);
  const navigate = useNavigate();
  const { canInstall, promptInstall } = useInstallPrompt();
  const [isInstallPrompting, setIsInstallPrompting] = useState(false);

  const { data: accountsRes } = useMyAccountsQuery();
  const accounts = accountsRes?.data || [];
  const krwAccount = accounts.find((acc) => acc.productType === "KRW_DEMAND_DEPOSIT" || acc.productType === "KRW");
  const hasKrwAccount = !!krwAccount;

  const { data: accountRes } = useAccountQuery(krwAccount?.accountId);
  const accountDetail = accountRes?.data;

  useExchangeRateCurrentQuery("USD", { enabled: true });

  const userDisplayName = getUserDisplayName(user);

  useEffect(() => {
    if (!accessToken || user?.name?.trim()) return;

    let mounted = true;

    (async () => {
      try {
        const meRes = await getMe();
        if (!mounted) return;

        setAuth({
          accessToken,
          user: {
            name: meRes.data.name,
            email: meRes.data.email,
          },
        });
      } catch {
        // /auth/me 실패 시 기존 fallback 표시를 유지한다.
      }
    })();

    return () => {
      mounted = false;
    };
  }, [accessToken, setAuth, user?.name]);

  useEffect(() => {
    if (!accessToken) return;

    let mounted = true;
    setIsGroupsLoading(true);
    setGroupLoadError(null);

    (async () => {
      try {
        const groups = await groupsApi.getGroups();
        if (!mounted) return;

        setMyGroups(
          groups.map((group) => ({
            id: (group.groupId ?? group.clubId).trim(),
            clubId: group.clubId.trim(),
            name: group.name.trim(),
          })),
        );
      } catch {
        if (!mounted) return;
        setGroupLoadError("모임 목록을 불러오지 못했어요.");
      } finally {
        if (mounted) setIsGroupsLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [accessToken]);

  const handleLogout = async () => {
    try {
      await logout();
    } catch {
      // 서버 로그아웃 실패 시에도 로컬 세션을 정리해 로그아웃 처리한다.
    } finally {
      clearAuth();
      navigate(ROUTES.login, { replace: true });
    }
  };

  const settlementPath = selectedGroupId ? ROUTES.groupSettlement(selectedGroupId) : ROUTES.groups;
  const cardPath = selectedGroupId ? ROUTES.groupCardManage(selectedGroupId) : ROUTES.groups;

  const handleSelectGroup = (groupId: string) => {
    const selected = myGroups.find((group) => group.id === groupId);
    if (!selected) return;

    setSelectedGroupId(selected.id);
    setGroupClubId(selected.id, selected.clubId);
  };

  const handleInstallApp = async () => {
    if (!canInstall || isInstallPrompting) return;

    setIsInstallPrompting(true);
    try {
      await promptInstall();
    } finally {
      setIsInstallPrompting(false);
    }
  };

  const handleEnableNotifications = async () => {
    setIsNotificationRequesting(true);

    try {
      await requestFcmPermissionAndRegister();
    } finally {
      setIsNotificationRequesting(false);
    }
  };

  const quickActions = [
    {
      key: "exchange",
      title: "환전",
      description: "실시간 환율 확인 후 바로 환전",
      icon: ArrowUpRight,
      onClick: () => navigate(ROUTES.exchange),
    },
    {
      key: "settlement",
      title: "정산",
      description: "모임 정산 요청 및 진행 상태 확인",
      icon: ArrowDownLeft,
      onClick: () => navigate(settlementPath),
    },
    {
      key: "card",
      title: "카드",
      description: "모임 카드 발급/관리로 이동",
      icon: Settings,
      onClick: () => navigate(cardPath),
    },
  ];

  return (
    <div className="scrollbar-hide min-h-screen overflow-y-auto pb-24">
      <div className="px-5 pb-2 pt-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-primary">To To</h1>
          <div className="flex items-center gap-2">
            {canInstall && (
              <button
                type="button"
                onClick={handleInstallApp}
                disabled={isInstallPrompting}
                className="inline-flex h-10 items-center gap-2 rounded-full border border-border/70 bg-card px-4 text-sm font-semibold text-foreground shadow-sm transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-60 active:scale-95"
              >
                {isInstallPrompting ? "설치 준비중..." : "설치하기"}
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                void handleEnableNotifications();
              }}
              disabled={isNotificationRequesting}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-border/70 bg-card text-foreground shadow-sm transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-60 active:scale-95"
              aria-label="알림"
            >
              <Bell className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex h-10 items-center gap-2 rounded-full border border-border/70 bg-card px-4 text-sm font-semibold text-foreground shadow-sm transition-colors hover:bg-muted active:scale-95"
            >
              <LogOut className="h-4 w-4" />
              로그아웃
            </button>
          </div>
        </div>
        <p className="mt-6 text-2xl font-bold tracking-tight text-foreground">{userDisplayName}님, 환영해요</p>
      </div>

      <section className="px-5 pt-3">
        {hasKrwAccount && accountDetail ? (
          <div className="cursor-pointer" onClick={() => navigate(ROUTES.accountMain)}>
            <AccountCard
              account={{
                accountId: accountDetail.accountId,
                accountNumber: accountDetail.accountNo,
                accounAlias: accountDetail.productName,
                balance: Number.parseInt(accountDetail.balance.amount, 10),
                createdAt: "",
              }}
            />
          </div>
        ) : (
          <div className="cursor-pointer" onClick={() => navigate(ROUTES.accountCreateIntro)}>
            <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-accent via-primary to-primary/80 p-8 text-primary-foreground shadow-xl shadow-primary/10">
              <div className="relative z-10">
                <p className="text-sm font-semibold opacity-90">원화 계좌 개설하기</p>
                <p className="mt-4 text-3xl font-bold tracking-tight">원화 계좌가 아직 없어요</p>
                <p className="mt-2 text-sm opacity-85">눌러서 바로 개설해 보세요</p>
              </div>
              <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/20" />
              <div className="absolute -bottom-20 -left-10 h-40 w-40 rounded-full bg-black/5" />
              <div className="absolute right-1/4 top-1/4 h-20 w-20 rounded-full bg-white/10 blur-xl" />
            </div>
          </div>
        )}
      </section>

      {hasKrwAccount && <AccountActionButtons onDepositClick={() => setIsDepositOpen(true)} onTransferClick={() => setIsTransferOpen(true)} className="px-5 pt-6" />}

      <section className="px-5 pt-5">
        <div className="rounded-3xl border border-border/60 bg-card p-5 shadow-sm">
          <p className="text-sm font-semibold text-muted-foreground">빠른 실행</p>

          {myGroups.length > 1 && (
            <div className="mt-4">
              <p className="mb-2 text-sm font-semibold text-foreground">모임 선택</p>
              <Select value={selectedGroupId ?? ""} onValueChange={handleSelectGroup} disabled={isGroupsLoading}>
                <SelectTrigger className="h-12 w-full rounded-xl border-border/70 bg-background text-sm font-medium">
                  <SelectValue placeholder={isGroupsLoading ? "모임 불러오는 중..." : "모임을 선택해 주세요"} />
                </SelectTrigger>
                <SelectContent>
                  {myGroups.map((group) => (
                    <SelectItem key={group.id} value={group.id}>
                      {group.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {groupLoadError && <p className="mt-2 text-xs text-destructive">{groupLoadError}</p>}
            </div>
          )}

          <div className="mt-4 grid grid-cols-1 gap-3">
            {quickActions.map((action) => {
              const Icon = action.icon;

              return (
                <button
                  key={action.key}
                  type="button"
                  onClick={action.onClick}
                  className="flex w-full items-center justify-between rounded-2xl border border-border/60 bg-background px-4 py-3 text-left transition-colors hover:bg-muted active:scale-[0.99]"
                >
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 rounded-xl bg-primary/10 p-2 text-primary">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="font-semibold text-foreground">{action.title}</p>
                      <p className="mt-1 text-xs text-muted-foreground">{action.description}</p>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <DepositDrawer open={isDepositOpen} onOpenChange={setIsDepositOpen} accountId={krwAccount?.accountId || ""} />
      <TransferDrawer open={isTransferOpen} onOpenChange={setIsTransferOpen} accountId={krwAccount?.accountId || ""} />
    </div>
  );
}
