import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronLeft, Lock } from "lucide-react";
import { REGEXP_ONLY_DIGITS } from "input-otp";
import { useLocation, useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { useCreateGroupAccountMutation } from "@/features/groups/hooks/useGroupAccountHooks";
import { useClubIdByGroupId } from "@/features/groups/hooks/useGroupClubId";
import { useGroupAccountStore } from "@/features/groups/stores/useGroupAccountStore";
import { ROUTES } from "@/utils/constants/routes";

import { useAccountProductsQuery, useCreateAccountMutation } from "../hooks/useAccountHooks";
import { accountPinDefaultValues, accountPinSchema, type AccountPinValues } from "../schemas/accountSchema";

export function AccountCreatePinPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as {
    fromGroup?: boolean;
    groupId?: string;
    clubId?: string;
    groupName?: string;
  } | null;

  const mappedClubId = useClubIdByGroupId(state?.groupId, { allowGroupIdAsClubId: true });
  const clubId = state?.clubId?.trim() || mappedClubId;

  const { data: productsResponse, isLoading: isProductsLoading } = useAccountProductsQuery();
  const products = productsResponse?.data ?? [];
  const krwProduct = products.find((product) => product.type === "KRW_DEMAND_DEPOSIT" || product.type === "KRW");
  const productId = krwProduct?.id;

  const { mutate: createAccount, isPending: isCreateAccountPending } = useCreateAccountMutation();
  const { mutate: createGroupAccount, isPending: isCreateGroupAccountPending } = useCreateGroupAccountMutation();
  const setGroupAccount = useGroupAccountStore((store) => store.setGroupAccount);
  const isPending = isCreateAccountPending || isCreateGroupAccountPending;

  const form = useForm<AccountPinValues>({
    resolver: zodResolver(accountPinSchema),
    defaultValues: accountPinDefaultValues,
    mode: "onChange",
  });

  const onSubmit = (values: AccountPinValues) => {
    if (state?.fromGroup) {
      if (!clubId) {
        alert("모임 정보를 찾을 수 없어 계좌를 개설할 수 없습니다.");
        return;
      }

      createGroupAccount(
        { clubId, password: values.pin },
        {
          onSuccess: (created) => {
            if (state.groupId) {
              setGroupAccount(state.groupId, created.accountId, created.accountNo);
            }

            navigate(ROUTES.accountCreateSuccess, {
              state: {
                fromGroup: true,
                groupId: state.groupId,
                clubId,
                groupName: state.groupName,
                accountNo: created.accountNo,
                accountId: created.accountId,
                productName: created.productName,
              },
            });
          },
        },
      );
      return;
    }

    if (!productId) {
      alert("원화 계좌 상품 정보를 찾지 못했습니다. 잠시 후 다시 시도해 주세요.");
      return;
    }

    createAccount(
      { password: values.pin, productId },
      {
        onSuccess: () => {
          navigate(ROUTES.accountCreateSuccess);
        },
      },
    );
  };

  const isCreateDisabled =
    !form.formState.isValid ||
    isPending ||
    (!state?.fromGroup && (isProductsLoading || !productId));

  return (
    <div className="flex min-h-full flex-col bg-background px-6 pb-24 pt-6">
      <header className="flex items-center">
        <button
          onClick={() => navigate(-1)}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-card shadow-sm transition-all outline-none hover:bg-muted active:scale-95"
        >
          <ChevronLeft className="h-6 w-6 text-foreground" />
        </button>
      </header>

      <main className="mt-12 flex flex-1 flex-col items-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-foreground">비밀번호 설정</h1>
          <p className="mt-3 font-medium leading-relaxed text-muted-foreground">
            계좌 이체 및 중요 거래 시 사용할
            <br />
            숫자 4자리를 입력해 주세요.
          </p>
        </div>

        <div className="mt-20 flex w-full flex-col items-center">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="flex w-full flex-col items-center">
              <FormField
                control={form.control}
                name="pin"
                render={({ field }) => (
                  <FormItem className="flex w-full flex-col items-center">
                    <FormControl>
                      <InputOTP
                        maxLength={4}
                        value={field.value}
                        onChange={field.onChange}
                        autoFocus
                        pattern={REGEXP_ONLY_DIGITS}
                      >
                        <InputOTPGroup className="gap-4">
                          <InputOTPSlot index={0} />
                          <InputOTPSlot index={1} />
                          <InputOTPSlot index={2} />
                          <InputOTPSlot index={3} />
                        </InputOTPGroup>
                      </InputOTP>
                    </FormControl>
                    <FormMessage className="mt-6 text-center" />
                  </FormItem>
                )}
              />

              <div className="mt-16 flex items-center justify-center gap-2 rounded-full border border-border/50 bg-card px-6 py-4 shadow-sm">
                <Lock className="h-4 w-4 text-primary" />
                <p className="text-sm font-semibold text-muted-foreground">비밀번호는 타인과 공유하지 마세요.</p>
              </div>
            </form>
          </Form>
        </div>
      </main>

      <footer className="mt-12">
        <Button
          onClick={form.handleSubmit(onSubmit)}
          disabled={isCreateDisabled}
          className="h-14 w-full rounded-2xl bg-primary text-lg font-bold text-primary-foreground shadow-lg shadow-primary/20 transition-all hover:bg-primary/90 active:scale-[0.98] disabled:bg-primary/30"
        >
          {isPending ? "설정 중..." : isProductsLoading && !state?.fromGroup ? "상품 정보 확인 중..." : "비밀번호 설정하기"}
        </Button>
      </footer>
    </div>
  );
}
