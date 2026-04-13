import { Delete, Lock, X } from "lucide-react";
import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { ScreenHeader } from "@/components/common/ScreenHeader";
import { Button } from "@/components/ui/button";
import { GROUP_CARD_PRODUCT_ID, issueGroupCard } from "@/features/groups/api/groupCardsApi";
import { GroupCardBenefitItem } from "@/features/groups/components/card/GroupCardBenefitItem";
import { GroupCardPinIndicator } from "@/features/groups/components/card/GroupCardPinIndicator";
import { GroupCardVisualPlaceholder } from "@/features/groups/components/card/GroupCardVisualPlaceholder";
import {
  GROUP_CARD_BENEFITS,
  GROUP_CARD_FLOW_TITLE,
  GROUP_CARD_ISSUE_TITLE,
} from "@/features/groups/constants/cardIssueContent";
import { useGroupAccountStore } from "@/features/groups/stores/useGroupAccountStore";
import type { GroupCardIssueStep } from "@/features/groups/types/card";
import { ApiError } from "@/services/api/client";
import { cn } from "@/lib/utils";
import { ROUTES } from "@/utils/constants/routes";

const CARD_ISSUE_STEPS: GroupCardIssueStep[] = ["intro", "benefit", "pin", "complete"];
const PIN_KEYS: Array<number | "del"> = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0, "del"];

export function GroupCardIssuePage() {
  const navigate = useNavigate();
  const { groupId = "1" } = useParams<{ groupId: string }>();
  const groupAccountByGroupId = useGroupAccountStore((store) => store.groupAccountByGroupId);

  const [step, setStep] = useState<GroupCardIssueStep>("intro");
  const [pin, setPin] = useState("");
  const [isIssuing, setIsIssuing] = useState(false);
  const [issueError, setIssueError] = useState<string | null>(null);

  const stepIndex = useMemo(() => CARD_ISSUE_STEPS.indexOf(step), [step]);
  const isPinStep = step === "pin";
  const isCompleteStep = step === "complete";
  const isNoScrollStep = isPinStep || isCompleteStep;
  const isPinComplete = pin.length === 4;
  const accountId = groupAccountByGroupId[groupId]?.accountId;

  const handleClose = () => {
    navigate(ROUTES.groupAccount(groupId));
  };

  const handleBack = () => {
    if (isIssuing) return;

    if (stepIndex <= 0) {
      navigate(-1);
      return;
    }

    setIssueError(null);
    setStep(CARD_ISSUE_STEPS[stepIndex - 1]);
  };

  const handleNext = async () => {
    if (step === "pin" && !isPinComplete) return;

    if (step === "pin") {
      if (!accountId) {
        setIssueError("그룹 계좌 정보를 찾을 수 없습니다.");
        return;
      }

      if (isIssuing) return;

      setIssueError(null);
      setIsIssuing(true);

      try {
        await issueGroupCard({
          accountId,
          productId: GROUP_CARD_PRODUCT_ID,
          cardPassword: pin,
        });

        setStep("complete");
      } catch (error) {
        if (error instanceof ApiError) {
          setIssueError(error.message);
        } else if (error instanceof Error) {
          setIssueError(error.message);
        } else {
          setIssueError("카드 발급 중 오류가 발생했습니다.");
        }
      } finally {
        setIsIssuing(false);
      }

      return;
    }

    if (stepIndex < CARD_ISSUE_STEPS.length - 1) {
      setIssueError(null);
      setStep(CARD_ISSUE_STEPS[stepIndex + 1]);
      return;
    }

    navigate(ROUTES.groupCardManage(groupId));
  };

  const handlePinInput = (value: number) => {
    if (isIssuing) return;
    if (pin.length >= 4) return;
    setIssueError(null);
    setPin((prev) => `${prev}${value}`);
  };

  const handlePinDelete = () => {
    if (isIssuing) return;
    setIssueError(null);
    setPin((prev) => prev.slice(0, -1));
  };

  const headerTitle = isPinStep || isCompleteStep ? GROUP_CARD_ISSUE_TITLE : GROUP_CARD_FLOW_TITLE;
  const ctaLabel =
    step === "intro"
      ? "카드 만들기"
      : step === "benefit"
        ? "혜택 확인했어요"
        : step === "pin"
          ? "확인"
          : "카드 관리로 이동";

  return (
    <div className={cn("min-h-dvh bg-background", isNoScrollStep ? "overflow-hidden pb-0" : "pb-24")}>
      <ScreenHeader
        title={headerTitle}
        onBack={handleBack}
        rightAction={
          <button
            type="button"
            onClick={handleClose}
            className="flex h-10 w-10 items-center justify-center rounded-full text-foreground transition-colors active:bg-muted"
            aria-label="닫기"
          >
            <X className="h-5 w-5" />
          </button>
        }
      />

      <main className={cn("px-5 pt-2", isNoScrollStep ? "pb-4" : "pb-40")}>
        {step === "intro" ? (
          <section className="flex flex-col items-center text-center">
            <h2 className="mt-6 text-3xl font-bold leading-tight text-foreground">
              그룹카드를 발급하고
              <br />
              모임 경비를 편하게 관리해요
            </h2>
            <GroupCardVisualPlaceholder variant="intro" />
          </section>
        ) : null}

        {step === "benefit" ? (
          <section>
            <h2 className="mt-6 text-2xl font-bold leading-tight text-foreground">
              그룹카드 혜택을
              <br />
              한눈에 확인해요
            </h2>
            <div className="mt-6 grid grid-cols-2 gap-3">
              {GROUP_CARD_BENEFITS.map((item) => (
                <GroupCardBenefitItem key={item.id} item={item} />
              ))}
            </div>
          </section>
        ) : null}

        {isPinStep ? (
          <section className="flex flex-col items-center text-center">
            <h2 className="mt-6 text-2xl font-bold text-foreground">카드 비밀번호를 입력해 주세요</h2>
            <div className="mt-6">
              <GroupCardPinIndicator length={pin.length} />
            </div>

            <p className="mt-4 flex items-center gap-2 px-5 py-3 text-sm font-semibold text-muted-foreground">
              <Lock className="h-4 w-4 text-primary" />
              비밀번호는 카드 사용 시 필요해요
            </p>

            {issueError ? <p className="mt-2 text-sm text-destructive">{issueError}</p> : null}

            <div className="mt-4 grid w-full grid-cols-3 gap-3">
              {PIN_KEYS.map((keyValue) =>
                keyValue === "del" ? (
                  <button
                    key={keyValue}
                    type="button"
                    onClick={handlePinDelete}
                    disabled={isIssuing || pin.length === 0}
                    className="flex h-14 items-center justify-center rounded-2xl bg-card text-foreground shadow-sm transition-transform active:scale-[0.98] disabled:opacity-50"
                    aria-label="비밀번호 한 글자 삭제"
                  >
                    <Delete className="h-5 w-5" />
                  </button>
                ) : (
                  <button
                    key={keyValue}
                    type="button"
                    onClick={() => handlePinInput(keyValue)}
                    disabled={isIssuing}
                    className="h-14 rounded-2xl bg-card text-lg font-bold text-foreground shadow-sm transition-transform active:scale-[0.98] disabled:opacity-50"
                    aria-label={`${keyValue} 입력`}
                  >
                    {keyValue}
                  </button>
                ),
              )}
            </div>
          </section>
        ) : null}

        {isCompleteStep ? (
          <section className="flex flex-col items-center text-center">
            <GroupCardVisualPlaceholder variant="complete" />
            <h2 className="mt-10 text-3xl font-bold text-foreground">카드 발급이 완료됐어요!</h2>
            <p className="mt-3 text-base leading-relaxed text-muted-foreground">
              이제 모임 카드 관리 화면에서 사용 내역을 확인할 수 있어요.
            </p>
          </section>
        ) : null}
      </main>

      <footer
        className={cn(
          "fixed bottom-[calc(4.5rem+env(safe-area-inset-bottom))] left-1/2 w-full max-w-md -translate-x-1/2 bg-background px-5 pb-4 pt-3",
          isNoScrollStep ? "z-30" : "",
        )}
      >
        <Button
          type="button"
          onClick={() => void handleNext()}
          disabled={(isPinStep && !isPinComplete) || isIssuing}
          className="h-14 w-full rounded-2xl text-lg font-bold shadow-lg shadow-primary/20"
        >
          {isPinStep && isIssuing ? "처리 중..." : ctaLabel}
        </Button>
      </footer>
    </div>
  );
}
