import { create } from 'zustand'

interface AppStoreState {
  // 현재 선택된 계좌 통화 코드 (예: "KRW", "USD")
  selectedAccountCurrency: string | null
  // selectedAccountCurrency 값 변경, null을 전달하면 선택 해제 
  setSelectedAccountCurrency: (currencyCode: string | null) => void
}

export const useAppStore = create<AppStoreState>((set) => ({
  // 앱 최초 진입 시에는 통화가 선택되지 않은 상태
  selectedAccountCurrency: null,
  setSelectedAccountCurrency: (currencyCode) => set({ selectedAccountCurrency: currencyCode }),
}))
