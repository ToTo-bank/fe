import type { GroupCardBenefitItem } from '@/features/groups/types/card'

export const GROUP_CARD_FLOW_TITLE = 'TripWallet 모임 카드'
export const GROUP_CARD_ISSUE_TITLE = '카드 발급'

export const GROUP_CARD_BENEFITS: GroupCardBenefitItem[] = [
  { id: 'auto-topup', title: '부족한 돈 자동충전', icon: 'autoTopup' },
  { id: 'currency', title: '7종 통화 지원', icon: 'currency' },
  { id: 'fee', title: '해외결제 수수료 0원', icon: 'fee' },
  { id: 'atm', title: '해외 ATM 현지 화폐 출금 가능', icon: 'atm' },
]
