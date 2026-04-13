import { useQuery } from "@tanstack/react-query";

import {
  getCardTransactions,
  getMyCard,
  type CardTransactionsQueryParams,
} from "@/features/groups/api/groupCardsApi";

export const groupCardKeys = {
  all: ["group-cards"] as const,
  myCard: () => [...groupCardKeys.all, "my-card"] as const,
  transactions: (cardId?: string, params?: CardTransactionsQueryParams) =>
    [...groupCardKeys.all, "transactions", cardId ?? "none", params ?? {}] as const,
};

export function useMyCardQuery(enabled = true) {
  return useQuery({
    queryKey: groupCardKeys.myCard(),
    queryFn: getMyCard,
    enabled,
    retry: false,
  });
}

export function useCardTransactionsQuery(cardId?: string, params?: CardTransactionsQueryParams) {
  return useQuery({
    queryKey: groupCardKeys.transactions(cardId, params),
    queryFn: () => getCardTransactions(cardId!, params),
    enabled: Boolean(cardId),
  });
}
