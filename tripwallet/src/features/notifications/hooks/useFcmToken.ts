import { useEffect } from 'react'
import { getToken, onMessage } from 'firebase/messaging'
import { toast } from 'sonner'

import { useAuthStore } from '@/features/auth/stores/useAuthStore'
import {
  createFirebaseServiceWorkerUrl,
  firebaseMessagingScope,
  firebaseNotificationIconPath,
  getFirebaseMessagingSupportStatus,
  getLastFirebaseMessagingError,
  getMessagingInstance,
  vapidKey,
} from '@/lib/firebase'

import { savePushToken } from '../api/fcmApi'

function isIosDevice() {
  if (typeof navigator === 'undefined') {
    return false
  }

  return /iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
}

function isStandaloneDisplayMode() {
  if (typeof window === 'undefined') {
    return false
  }

  return window.matchMedia('(display-mode: standalone)').matches || (window.navigator as Navigator & { standalone?: boolean }).standalone === true
}

function showNotification(title: string, body: string) {
  if (Notification.permission === 'granted') {
    new Notification(title, {
      body,
      icon: firebaseNotificationIconPath,
    })
  }
}

function extractMessage(payload: unknown) {
  const source = (payload ?? {}) as {
    notification?: { title?: string; body?: string }
    data?: { title?: string; body?: string }
  }

  const notification = source.notification ?? {}
  const data = source.data ?? {}

  return {
    title: notification.title || data.title || 'ToTo 알림',
    body: notification.body || data.body || '',
  }
}

type InitializeFcmOptions = {
  requestPermission?: boolean
  showToast?: boolean
}

export type PushDebugInfo = {
  permission: NotificationPermission | 'unsupported'
  isSecureContext: boolean
  hasNotificationApi: boolean
  hasServiceWorkerApi: boolean
  hasPushManagerApi: boolean
  isIosDevice: boolean
  isStandalone: boolean
  userAgent: string
  firebaseMessagingSupported: boolean
  firebaseMessagingError: string | null
  authReady: boolean
  authenticated: boolean
}

let initializeFcmPromise: Promise<boolean> | null = null
let lastSavedToken: string | null = null

export async function collectPushDebugInfo(): Promise<PushDebugInfo> {
  const { isAuthReady, isAuthenticated } = useAuthStore.getState()
  const hasWindow = typeof window !== 'undefined'
  const hasNotificationApi = hasWindow && 'Notification' in window
  const firebaseMessagingSupported = await getFirebaseMessagingSupportStatus()

  return {
    permission: hasNotificationApi ? Notification.permission : 'unsupported',
    isSecureContext: hasWindow ? window.isSecureContext : false,
    hasNotificationApi,
    hasServiceWorkerApi: typeof navigator !== 'undefined' && 'serviceWorker' in navigator,
    hasPushManagerApi: hasWindow && 'PushManager' in window,
    isIosDevice: isIosDevice(),
    isStandalone: isStandaloneDisplayMode(),
    userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : '',
    firebaseMessagingSupported,
    firebaseMessagingError: getLastFirebaseMessagingError(),
    authReady: isAuthReady,
    authenticated: isAuthenticated,
  }
}

async function waitForServiceWorkerActivation(registration: ServiceWorkerRegistration) {
  if (registration.active?.state === 'activated') {
    return
  }

  const worker = registration.installing ?? registration.waiting
  if (worker) {
    await new Promise<void>((resolve) => {
      const handleStateChange = () => {
        if (worker.state === 'activated') {
          worker.removeEventListener('statechange', handleStateChange)
          resolve()
        }
      }

      worker.addEventListener('statechange', handleStateChange)
      handleStateChange()
    })
  }

  await navigator.serviceWorker.ready
}

async function initializeFcm(options?: InitializeFcmOptions): Promise<boolean> {
  if (initializeFcmPromise) {
    if (options?.showToast) {
      toast.message('알림 설정을 처리 중이에요.')
    }
    return initializeFcmPromise
  }

  initializeFcmPromise = (async () => {
    const { isAuthReady, isAuthenticated, accessToken } = useAuthStore.getState()

    if (typeof window === 'undefined') {
      return false
    }

    if (!isAuthReady) {
      if (options?.showToast) {
        toast.message('로그인 정보를 확인한 뒤 다시 시도해 주세요.')
      }
      return false
    }

    if (!isAuthenticated || !accessToken) {
      if (options?.showToast) {
        toast.error('로그인 후 알림을 설정할 수 있어요.')
      }
      return false
    }

    const hasNotification = 'Notification' in window
    const hasServiceWorker = 'serviceWorker' in navigator

    if (!hasNotification || !hasServiceWorker) {
      console.warn('[FCM] Notification or Service Worker is not supported.', {
        hasNotification,
        hasServiceWorker,
        isSecureContext: window.isSecureContext,
        userAgent: navigator.userAgent,
      })

      if (options?.showToast) {
        if (!window.isSecureContext) {
          toast.error('현재 접속 환경이 HTTPS가 아니라서 모바일 푸시를 사용할 수 없어요.')
        } else if (!hasServiceWorker) {
          toast.error('이 브라우저에서는 서비스 워커를 지원하지 않아 푸시 알림을 사용할 수 없어요.')
        } else {
          toast.error('이 브라우저에서는 알림 API를 지원하지 않아 푸시 알림을 사용할 수 없어요.')
        }
      }

      return false
    }

    const currentPermission = Notification.permission

    if (currentPermission === 'granted' && options?.showToast) {
      toast.message('브라우저 알림 권한은 이미 허용되어 있어요.')
    }

    if (currentPermission === 'denied') {
      if (options?.showToast) {
        toast.error('브라우저 알림 권한이 차단되어 있어요. 사이트 권한에서 알림을 허용해 주세요.')
      }
      return false
    }

    if (currentPermission !== 'granted') {
      if (!options?.requestPermission) {
        return false
      }

      if (isIosDevice() && !isStandaloneDisplayMode()) {
        if (options?.showToast) {
          toast.error('iPhone/iPad에서는 홈 화면에 추가한 앱에서 버튼을 눌러야 알림 권한을 요청할 수 있어요.')
        }
        return false
      }

      const permission = await Notification.requestPermission()

      if (permission !== 'granted') {
        if (options?.showToast) {
          toast.error(
            permission === 'denied'
              ? '브라우저 알림 권한이 차단되어 있어요. 사이트 권한에서 알림을 허용해 주세요.'
              : '브라우저 알림 권한이 허용되지 않아 푸시 알림을 받을 수 없어요.',
          )
        }
        return false
      }
    }

    const messaging = getMessagingInstance()

    if (!messaging) {
      if (options?.showToast) {
        toast.error(getLastFirebaseMessagingError() || '이 모바일 브라우저 환경에서는 FCM 푸시를 지원하지 않아요.')
      }
      return false
    }

    try {
      const registrations = await navigator.serviceWorker.getRegistrations()
      await Promise.all(
        registrations
          .filter((registration) => {
            const scriptURL =
              registration.active?.scriptURL ??
              registration.waiting?.scriptURL ??
              registration.installing?.scriptURL ??
              ''

            if (!scriptURL.includes('firebase-messaging-sw.js')) {
              return false
            }

            try {
              return new URL(registration.scope).pathname !== firebaseMessagingScope
            } catch {
              return true
            }
          })
          .map((registration) => registration.unregister()),
      )

      const swRegistration = await navigator.serviceWorker.register(createFirebaseServiceWorkerUrl(), {
        scope: firebaseMessagingScope,
        updateViaCache: 'none',
      })
      await swRegistration.update()
      await waitForServiceWorkerActivation(swRegistration)

      const token = await getToken(messaging, {
        vapidKey,
        serviceWorkerRegistration: swRegistration,
      })

      if (!token) {
        if (options?.showToast) {
          toast.error('푸시 토큰 발급에 실패했어요. 잠시 후 다시 시도해 주세요.')
        }
        return false
      }

      if (lastSavedToken !== token) {
        await savePushToken(token)
        lastSavedToken = token
      }

      if (options?.showToast) {
        toast.success('알림이 허용되었어요.')
      }

      return true
    } catch (error) {
      console.error('[FCM] Initialization failed:', error)

      if (options?.showToast) {
        toast.error('알림 설정 중 오류가 발생했어요. 콘솔 로그를 확인해 주세요.')
      }

      return false
    } finally {
      initializeFcmPromise = null
    }
  })()

  return initializeFcmPromise
}

export async function requestFcmPermissionAndRegister() {
  return initializeFcm({ requestPermission: true, showToast: true })
}

export function useFcmToken() {
  const isAuthReady = useAuthStore((state) => state.isAuthReady)
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const accessToken = useAuthStore((state) => state.accessToken)

  useEffect(() => {
    if (!isAuthReady || !isAuthenticated || !accessToken) {
      return
    }

    if (typeof window === 'undefined' || !('Notification' in window)) {
      return
    }

    if (Notification.permission !== 'granted') {
      return
    }

    void initializeFcm({ requestPermission: false, showToast: false })
  }, [accessToken, isAuthReady, isAuthenticated])

  useEffect(() => {
    let unsubscribe: (() => void) | undefined

    const bindForegroundMessage = async () => {
      const messaging = getMessagingInstance()

      if (!messaging) {
        return
      }

      unsubscribe = onMessage(messaging, (payload) => {
        const { title, body } = extractMessage(payload)
        showNotification(title, body)
      })
    }

    void bindForegroundMessage().catch((error) => {
      console.error('[FCM] Foreground listener binding failed:', error)
    })

    return () => {
      unsubscribe?.()
    }
  }, [])
}
