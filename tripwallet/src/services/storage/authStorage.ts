import type { StoredAuth } from '@/features/auth/types'
import { appStorage } from '@/services/storage/localStorage'

const AUTH_STORAGE_KEY = 'auth'

export function getStoredAuth(): StoredAuth | null {
  return appStorage.get<StoredAuth>(AUTH_STORAGE_KEY)
}

export function getAccessToken(): string | null {
  return getStoredAuth()?.accessToken ?? null
}

export function setAccessToken(accessToken: string): void {
  const prev = getStoredAuth()
  if (!prev?.user) return
  appStorage.set<StoredAuth>(AUTH_STORAGE_KEY, { ...prev, accessToken })
}

export function setAuthStorage(payload: StoredAuth): void {
  appStorage.set<StoredAuth>(AUTH_STORAGE_KEY, payload)
}

export function clearAuthStorage(): void {
  appStorage.remove(AUTH_STORAGE_KEY)
}
