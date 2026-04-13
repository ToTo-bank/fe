import { useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ROUTES } from "@/utils/constants/routes";

interface GroupCreateState {
  groupId?: string;
  clubId?: string;
  groupName?: string;
  memberCount?: number;
}

export function GroupCreateSuccessPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const state = location.state as GroupCreateState | null;

  const groupId = useMemo(
    () => state?.groupId?.trim() || state?.clubId?.trim() || "new-group",
    [state?.clubId, state?.groupId],
  );
  const groupName = useMemo(() => state?.groupName?.trim() || "새로운 모임", [state?.groupName]);
  const memberCount = state?.memberCount ?? 4;

  return (
    <div className="flex min-h-screen flex-col bg-background px-5 py-8">
      <main className="mb-4">
        <Card className="rounded-3xl border-border/60 py-0 shadow-sm">
          <CardContent className="space-y-5 p-6 text-center">
            <div className="overflow-hidden rounded-2xl">
              <video src="/videos/clap.webm" autoPlay muted loop playsInline preload="auto" className="h-64 w-full bg-transparent object-contain" />
            </div>

            <div>
              <p className="text-sm font-medium text-primary mb-10">모임이 개설되었어요!</p>
              <h1 className="mt-1 text-2xl font-bold text-foreground">{groupName}</h1>
              <p className="mt-2 text-sm text-muted-foreground">모임 인원을 {memberCount}명으로 설정했어요.</p>
            </div>

            <div className="rounded-2xl bg-secondary/50 px-4 py-3 text-sm text-muted-foreground">이제 모임원을 초대해서 함께 모임 통장을 시작해보세요.</div>
          </CardContent>
        </Card>
      </main>

      <footer className="space-y-3 pb-16">
        <Button
          type="button"
          onClick={() =>
            navigate(ROUTES.groupInviteCode(groupId), {
              state: {
                groupId,
                clubId: state?.clubId,
                groupName,
                memberCount,
                fromCreate: true,
              },
            })
          }
          className="h-14 w-full rounded-2xl bg-primary text-lg font-bold text-primary-foreground shadow-lg shadow-primary/20 transition-all active:scale-[0.98]"
        >
          모임원 초대하기
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => navigate(ROUTES.groups)}
          className="h-12 w-full rounded-2xl border-border/70 bg-card font-semibold transition-all hover:bg-muted/60 active:scale-[0.98]"
        >
          나중에 하기
        </Button>
      </footer>
    </div>
  );
}
