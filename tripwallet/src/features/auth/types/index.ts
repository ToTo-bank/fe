export type AuthUser = {
  userId?: string
  name?: string
  email: string
}

export interface AuthState {
  isAuthenticated: boolean;
  isAuthReady: boolean;
  accessToken: string | null;
  user: AuthUser | null;
}

export interface AuthActions {
  setAuth: (payload: { accessToken: string; user: AuthUser }) => void; //로그인 성공 데이터 저장 (store + localStorage)
  clearAuth: () => void; //로그아웃 (store 초기화 + localStorage 삭제)
  restoreAuth: () => void; //앱 시작 시 localStorage에서 복원 
}

export type AuthStore = AuthState & AuthActions

export type StoredAuth = {
  accessToken: string,
  user: AuthUser,
}
