import { create } from 'zustand'

import type { AuthStore } from '@/features/auth/types'
import {
  clearAuthStorage,
  getStoredAuth,
  setAuthStorage,
} from '@/services/storage/authStorage'

export const useAuthStore = create<AuthStore>((set) => ({
  isAuthenticated: false,
  isAuthReady: false,
  accessToken: null,
  user: null,

  setAuth: ({ accessToken, user }) => {
    setAuthStorage({ accessToken, user })
    set({
      isAuthenticated: true,
      isAuthReady: true,
      accessToken,
      user,
    })
  },

  clearAuth: () => {
    clearAuthStorage()
    set({
      isAuthenticated: false,
      isAuthReady: true,
      accessToken: null,
      user: null,
    })
  },

  restoreAuth: () => {
    const saved = getStoredAuth()

    if (!saved?.accessToken || !saved?.user) {
      clearAuthStorage()
      set({
        isAuthenticated: false,
        isAuthReady: true,
        accessToken: null,
        user: null,
      })
      return
    }

    set({
      isAuthenticated: true,
      isAuthReady: true,
      accessToken: saved.accessToken,
      user: saved.user,
    })
  },
}))
