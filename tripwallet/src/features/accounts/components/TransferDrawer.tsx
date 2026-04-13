import { useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { X } from "lucide-react";

import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerOverlay } from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { transferDefaultValues, transferSchema, type TransferValues } from "../schemas/accountSchema";
import { useTransferMutation } from "../hooks/useAccountHooks";
import { useMultiCurrencyTransferMutation } from "@/features/groups/hooks/useGroupAccountHooks";

interface TransferDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  accountId?: string;
  currencyOptions?: string[];
  defaultCurrency?: string;
}

export function TransferDrawer({ open, onOpenChange, accountId, currencyOptions, defaultCurrency }: TransferDrawerProps) {
  const { mutate: doMultiCurrencyTransfer, isPending: isMultiCurrencyPending } = useMultiCurrencyTransferMutation();
  const { mutate: doTransfer, isPending: isDefaultPending } = useTransferMutation();
  const isGroupAccountTransfer = currencyOptions !== undefined;

  const isPending = isMultiCurrencyPending || isDefaultPending;

  const availableCurrencies = useMemo(() => {
    const normalized = (currencyOptions ?? ["KRW"]).map((currency) => currency.toUpperCase().trim()).filter((currency) => currency.length > 0);

    const unique = Array.from(new Set(normalized));
    return unique.length > 0 ? unique : ["KRW"];
  }, [currencyOptions]);

  const showCurrencyField = !(availableCurrencies.length === 1 && availableCurrencies[0] === "KRW");

  const form = useForm<TransferValues>({
    resolver: zodResolver(transferSchema),
    defaultValues: {
      ...transferDefaultValues,
      currency: (defaultCurrency ?? availableCurrencies[0]).toUpperCase(),
    },
    mode: "onChange",
  });

  const selectedCurrency = form.watch("currency");

  useEffect(() => {
    const preferredCurrency = (defaultCurrency ?? availableCurrencies[0] ?? "KRW").toUpperCase();
    const nextCurrency = availableCurrencies.includes(preferredCurrency) ? preferredCurrency : availableCurrencies[0];

    if (nextCurrency && form.getValues("currency") !== nextCurrency) {
      form.setValue("currency", nextCurrency, { shouldValidate: true });
    }
  }, [availableCurrencies, defaultCurrency, form]);

  const handleSuccess = () => {
    onOpenChange(false);
    form.reset({
      ...transferDefaultValues,
      currency: (defaultCurrency ?? availableCurrencies[0]).toUpperCase(),
    });
  };

  const onSubmit = (values: TransferValues) => {
    if (!accountId) {
      console.warn("Transfer attempted without accountId");
      return;
    }

    if (isGroupAccountTransfer) {
      doMultiCurrencyTransfer(
        {
          accountId,
          payload: {
            accountNo: values.accountNo,
            transactionAmount: values.amount,
            currency: values.currency,
            password: values.password,
          },
        },
        {
          onSuccess: handleSuccess,
        },
      );
    } else {
      doTransfer(
        {
          accountId,
          payload: {
            accountNo: values.accountNo,
            transactionAmount: String(values.amount),
            password: values.password,
          },
        },
        {
          onSuccess: handleSuccess,
        },
      );
    }
  };

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerOverlay />
      <DrawerContent className="mx-auto max-h-[calc(100dvh-0.75rem)] max-w-md rounded-t-[2.5rem] bg-card px-5 pb-[calc(2.5rem+env(safe-area-inset-bottom))] pt-4">
        <DrawerHeader className="relative mb-8 flex items-center justify-center p-0">
          <DrawerTitle className="text-xl font-bold text-foreground">이체하기</DrawerTitle>
          <button
            onClick={() => onOpenChange(false)}
            className="absolute right-0 top-0 flex h-10 w-10 items-center justify-center rounded-full bg-muted/80 transition-transform active:scale-95"
            aria-label="닫기"
          >
            <X className="h-5 w-5 text-muted-foreground" />
          </button>
        </DrawerHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="accountNo"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="ml-1 text-xs font-semibold text-muted-foreground">이체 대상 계좌번호</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="이체할 계좌번호를 입력하세요"
                      className="h-16 rounded-2xl border-none bg-muted/30 px-6 text-lg font-medium text-foreground placeholder:text-muted-foreground/50 focus-visible:ring-2 focus-visible:ring-primary/30"
                    />
                  </FormControl>
                  <FormMessage className="ml-1" />
                </FormItem>
              )}
            />

            {showCurrencyField ? (
              <FormField
                control={form.control}
                name="currency"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="ml-1 text-xs font-semibold text-muted-foreground">통화</FormLabel>
                    <FormControl>
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger className="h-12 w-full rounded-2xl border-border/70 bg-background text-sm font-semibold">
                          <SelectValue placeholder="통화를 선택해주세요" />
                        </SelectTrigger>
                        <SelectContent>
                          {availableCurrencies.map((currency) => (
                            <SelectItem key={currency} value={currency}>
                              {currency}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </FormControl>
                    <FormMessage className="ml-1" />
                  </FormItem>
                )}
              />
            ) : null}

            <FormField
              control={form.control}
              name="amount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="ml-1 text-xs font-semibold text-muted-foreground">이체 금액</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input
                        {...field}
                        type="number"
                        placeholder="0"
                        className="h-20 rounded-2xl border-none bg-muted/30 pr-14 text-center text-4xl font-bold text-foreground focus-visible:ring-2 focus-visible:ring-primary/30"
                      />
                      <span className="absolute right-6 top-1/2 -translate-y-1/2 text-xl font-bold text-foreground">{selectedCurrency}</span>
                    </div>
                  </FormControl>
                  <FormMessage className="text-center" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="ml-1 text-xs font-semibold text-muted-foreground">계좌 비밀번호</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      type="password"
                      inputMode="numeric"
                      placeholder="비밀번호를 입력하세요"
                      className="h-16 rounded-2xl border-none bg-muted/30 px-6 text-lg font-medium text-foreground placeholder:text-muted-foreground/50 focus-visible:ring-2 focus-visible:ring-primary/30"
                    />
                  </FormControl>
                  <FormMessage className="ml-1" />
                </FormItem>
              )}
            />

            <Button
              type="submit"
              disabled={!form.formState.isValid || isPending}
              className="mt-4 h-14 w-full rounded-2xl bg-primary text-lg font-bold text-primary-foreground shadow-lg shadow-primary/20 transition-all hover:bg-primary/90 active:scale-[0.98] disabled:bg-primary/50"
            >
              {isPending ? "처리 중..." : "이체 요청"}
            </Button>
          </form>
        </Form>
      </DrawerContent>
    </Drawer>
  );
}
