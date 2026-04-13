import { Delete } from "lucide-react";
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";

import { ScreenHeader } from "@/components/common/ScreenHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useExchangeReservationMutation } from "@/features/exchange/hooks/useExchangeHooks";
import { GroupCardPinIndicator } from "@/features/groups/components/card/GroupCardPinIndicator";
import { getCurrentClubId } from "@/features/groups/stores/useGroupClubStore";
import { ApiError } from "@/services/api/client";
import { ROUTES } from "@/utils/constants/routes";

const PIN_KEYS: Array<number | "del"> = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0, "del"];

interface ReservationPasswordState {
  toCurrency: string;
  exchangeAmount: number;
  targetRate: number;
  krwAmount: number;
}

export function TargetRateReservationPasswordPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as ReservationPasswordState | null;
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { mutate: requestReservation } = useExchangeReservationMutation();

  const handlePasswordInput = (value: number) => {
    if (password.length >= 4 || isSubmitting) return;
    setPassword((prev) => `${prev}${value}`);
  };

  const handlePasswordDelete = () => {
    if (isSubmitting) return;
    setPassword((prev) => prev.slice(0, -1));
  };

  const handleSubmit = () => {
    if (!state) {
      toast.error("?덉빟 ?뺣낫媛 ?놁뼱 ?ㅼ떆 ?쒕룄??二쇱꽭??");
      navigate(ROUTES.exchangeReservationCreate, { replace: true });
      return;
    }

    if (!/^\d{4}$/.test(password)) {
      toast.error("怨꾩쥖 鍮꾨?踰덊샇 4?먮━瑜??낅젰??二쇱꽭??");
      return;
    }

    const clubId = getCurrentClubId({ allowGroupIdAsClubId: true });
    if (!clubId) {
      toast.error("紐⑥엫 ?뺣낫瑜?李얠쓣 ???놁뼱 ?덉빟??吏꾪뻾?????놁뒿?덈떎.");
      return;
    }

    setIsSubmitting(true);

    requestReservation(
      {
        clubId,
        payload: {
          toCurrency: state.toCurrency,
          exchangeAmount: state.exchangeAmount,
          targetRate: state.targetRate,
          password,
        },
      },
      {
        onSuccess: () => {
          setIsSubmitting(false);
          toast.success("?섏쟾 ?덉빟???꾨즺?섏뿀?듬땲??");
          navigate(`${ROUTES.exchangeReservations}?created=1`, { replace: true, state: { clubId } });
        },
        onError: (error) => {
          if (error instanceof ApiError) {
            const normalized = error.message.toLowerCase();
            const hasPasswordKeyword = normalized.includes("password") || normalized.includes("pin");
            const isPasswordLikeStatus = error.status === 400 || error.status === 401 || error.status === 403;
            if (hasPasswordKeyword || isPasswordLikeStatus) {
              toast.error("怨꾩쥖 鍮꾨?踰덊샇媛 ?щ컮瑜댁? ?딆뒿?덈떎.");
              setIsSubmitting(false);
              return;
            }
          }

          toast.error("?섏쟾 ?덉빟???ㅽ뙣?덉뒿?덈떎. ?좎떆 ???ㅼ떆 ?쒕룄??二쇱꽭??");
          setIsSubmitting(false);
        },
      },
    );
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      <ScreenHeader title="怨꾩쥖 鍮꾨?踰덊샇 ?낅젰" onBack={() => navigate(-1)} />

      <main className="space-y-4 px-5 pt-4">
        <Card className="gap-4 rounded-2xl border-border/70 py-4">
          <CardHeader className="px-4">
            <CardTitle className="text-base font-semibold">?덉빟 ?뺣낫 ?뺤씤</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 px-4 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">?섏쟾 ?듯솕</span>
              <span className="font-medium text-foreground">{state?.toCurrency ?? "-"}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">?덉빟 ?먰솕 湲덉븸</span>
              <span className="font-medium text-foreground">
                {state ? `${Math.round(state.krwAmount).toLocaleString()} KRW` : "-"}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">紐⑺몴 ?섏쑉</span>
              <span className="font-bold text-foreground">
                {state ? `${state.targetRate.toLocaleString()} KRW` : "-"}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card className="gap-4 rounded-2xl border-border/70 py-4">
          <CardHeader className="px-4">
            <CardTitle className="text-base font-semibold">鍮꾨?踰덊샇 ?낅젰</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 px-4">
            <GroupCardPinIndicator length={password.length} />
            <div className="grid grid-cols-3 gap-3">
              {PIN_KEYS.map((keyValue) =>
                keyValue === "del" ? (
                  <button
                    key={keyValue}
                    type="button"
                    onClick={handlePasswordDelete}
                    disabled={password.length === 0 || isSubmitting}
                    className="flex h-12 items-center justify-center rounded-xl bg-secondary text-foreground transition-transform active:scale-[0.98] disabled:opacity-50"
                    aria-label="鍮꾨?踰덊샇 ??湲????젣"
                  >
                    <Delete className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    key={keyValue}
                    type="button"
                    onClick={() => handlePasswordInput(keyValue)}
                    disabled={password.length >= 4 || isSubmitting}
                    className="h-12 rounded-xl bg-secondary text-base font-bold text-foreground transition-transform active:scale-[0.98] disabled:opacity-50"
                    aria-label={`${keyValue} ?낅젰`}
                  >
                    {keyValue}
                  </button>
                ),
              )}
            </div>
          </CardContent>
        </Card>
      </main>

      <div className="fixed bottom-16 left-0 right-0 z-30 mx-auto w-full max-w-md bg-background/92 px-5 pb-4 pt-3 backdrop-blur-sm">
        <Button
          type="button"
          variant="gradient"
          size="lg"
          className="h-14 w-full rounded-2xl text-base font-semibold shadow-lg shadow-primary/20"
          disabled={isSubmitting || password.length !== 4 || !state}
          onClick={handleSubmit}
        >
          {isSubmitting ? "?덉빟 以?.." : "?덉빟 ?뺤젙"}
        </Button>
      </div>
    </div>
  );
}

