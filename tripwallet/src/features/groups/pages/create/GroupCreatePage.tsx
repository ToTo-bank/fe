import { X } from "lucide-react";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import { ScreenHeader } from "@/components/common/ScreenHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { groupsApi } from "@/features/groups/api/groupsApi";
import { useGroupClubStore } from "@/features/groups/stores/useGroupClubStore";
import { ROUTES } from "@/utils/constants/routes";

const MEMBER_OPTIONS = [2, 3, 4, 5, 6];

export function GroupCreatePage() {
  const navigate = useNavigate();
  const setSelectedGroupId = useGroupClubStore((state) => state.setSelectedGroupId);
  const setGroupClubId = useGroupClubStore((state) => state.setGroupClubId);
  const [groupName, setGroupName] = useState("");
  const [memberCount, setMemberCount] = useState<number>(4);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const trimmedGroupName = useMemo(() => groupName.trim(), [groupName]);
  const canSubmit = trimmedGroupName.length > 0 && !isSubmitting;

  const handleCreate = async () => {
    if (!canSubmit) return;
    
    setIsSubmitting(true);
    try {
      const createdGroup = await groupsApi.createGroup(trimmedGroupName);
      const createdClubId = createdGroup.clubId;
      setGroupClubId(createdClubId, createdClubId);
      setSelectedGroupId(createdClubId);
      
      navigate(ROUTES.groupCreateSuccess, {
        state: {
          groupId: createdClubId,
          clubId: createdClubId,
          groupName: trimmedGroupName,
          memberCount,
        },
      });
    } catch (error) {
      console.error("Failed to create group:", error);
      alert("모임 생성에 실패했습니다. 다시 시도해주세요.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="scrollbar-hide min-h-screen overflow-y-auto bg-background pb-24">
      <ScreenHeader
        title="모임 만들기"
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
        <Card className="rounded-3xl border-border/60 py-0 shadow-sm">
          <CardContent className="space-y-6 p-5">
            <div>
              <p className="text-sm font-medium text-muted-foreground">모임명</p>
              <Input
                value={groupName}
                onChange={(event) => setGroupName(event.target.value)}
                placeholder="모임 이름을 입력해주세요"
                maxLength={20}
                className="mt-2 h-12 rounded-2xl border-border/70 bg-background"
              />
            </div>

            <div>
              <p className="text-sm font-medium text-muted-foreground">모임 인원</p>
              <div className="mt-2 grid gap-2">
                {MEMBER_OPTIONS.map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setMemberCount(value)}
                    className={`h-11 rounded-2xl border text-sm font-semibold transition-all active:scale-[0.98] ${
                      memberCount === value ? "border-primary bg-primary text-primary-foreground shadow-md shadow-primary/20" : "border-border/70 bg-card text-foreground hover:bg-muted/60"
                    }`}
                  >
                    {value}명
                  </button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Button
          type="button"
          onClick={handleCreate}
          disabled={!canSubmit}
          className="h-14 w-full rounded-2xl bg-primary text-lg font-bold text-primary-foreground shadow-lg shadow-primary/20 transition-all active:scale-[0.98] disabled:bg-primary/40"
        >
          모임 생성
        </Button>
      </main>
    </div>
  );
}
