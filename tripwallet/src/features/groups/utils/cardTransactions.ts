import type {
  CardTransactionResponse,
  GetMyCardResponse,
} from "@/features/groups/api/groupCardsApi";
import type {
  GroupCardDailyUsageSection,
  GroupCardTransaction,
  GroupManagedCard,
} from "@/features/groups/types/cardManagement";

function getDateKey(dateTime: string): string {
  const datePart = dateTime.split("T")[0];
  if (/^\d{4}-\d{2}-\d{2}$/.test(datePart)) {
    return datePart;
  }

  const parsed = new Date(dateTime);
  if (Number.isNaN(parsed.getTime())) {
    return "";
  }

  return parsed.toISOString().slice(0, 10);
}

function formatDateLabel(dateKey: string): string {
  const date = new Date(`${dateKey}T00:00:00+09:00`);

  return new Intl.DateTimeFormat("ko-KR", {
    month: "long",
    day: "numeric",
    weekday: "short",
  }).format(date);
}

function extractCardDigits(value: string): string {
  return value.replace(/\D/g, "").slice(0, 16);
}

function formatCardNumber(value: string): string {
  const digits = extractCardDigits(value);

  if (digits.length !== 16) {
    return value.trim();
  }

  return digits.replace(/(\d{4})(?=\d)/g, "$1-");
}

function maskCardNumber(value: string): string {
  const digits = extractCardDigits(value);

  if (digits.length !== 16) {
    return value.trim();
  }

  return `${digits.slice(0, 4)}-****-****-${digits.slice(-4)}`;
}

export function mapApiCardTransaction(
  transaction: CardTransactionResponse,
): GroupCardTransaction {
  return {
    transactionId: transaction.transactionId,
    merchantName: transaction.franchiseName,
    category: "카드 결제",
    amount: Number(transaction.amount) || 0,
    currency: transaction.currency,
    status: "APPROVED",
    approvedAt: transaction.createdAt,
    dateKey: getDateKey(transaction.createdAt),
  };
}

export function buildGroupCardManagedCard(
  card: GetMyCardResponse,
): GroupManagedCard {
  const normalizedCardId = card.cardId.trim();
  const rawCardNumber =
    card.fullCardNumber?.trim() ||
    card.cardNumber?.trim() ||
    card.maskedCardNumber?.trim() ||
    normalizedCardId;

  return {
    cardId: normalizedCardId,
    cardName: "모임 카드",
    groupName: "모임",
    maskedCardNumber: card.maskedCardNumber?.trim()
      ? formatCardNumber(card.maskedCardNumber)
      : maskCardNumber(rawCardNumber),
    fullCardNumber: formatCardNumber(rawCardNumber),
  };
}

export function buildGroupCardDailyUsageSections(
  transactions: GroupCardTransaction[],
): GroupCardDailyUsageSection[] {
  const grouped = new Map<string, GroupCardTransaction[]>();

  transactions.forEach((transaction) => {
    const bucket = grouped.get(transaction.dateKey) ?? [];
    bucket.push(transaction);
    grouped.set(transaction.dateKey, bucket);
  });

  return Array.from(grouped.entries())
    .sort(([left], [right]) => (left < right ? 1 : -1))
    .map(([dateKey, dateTransactions]) => ({
      dateKey,
      dateLabel: formatDateLabel(dateKey),
      totalAmount: dateTransactions
        .filter((item) => item.status !== "CANCELED")
        .reduce((sum, item) => sum + item.amount, 0),
      currency: dateTransactions[0]?.currency ?? "KRW",
      transactions: dateTransactions.sort((a, b) =>
        a.approvedAt < b.approvedAt ? 1 : -1,
      ),
    }));
}
