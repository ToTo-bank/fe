import { initializeApp } from 'firebase/app'
import { getMessaging, isSupported } from 'firebase/messaging'

export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

export const firebaseEnvDebug = {
  VITE_FIREBASE_API_KEY: import.meta.env.VITE_FIREBASE_API_KEY,
  VITE_FIREBASE_AUTH_DOMAIN: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  VITE_FIREBASE_PROJECT_ID: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  VITE_FIREBASE_STORAGE_BUCKET: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  VITE_FIREBASE_MESSAGING_SENDER_ID: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  VITE_FIREBASE_APP_ID: import.meta.env.VITE_FIREBASE_APP_ID,
  VITE_FIREBASE_VAPID_KEY: import.meta.env.VITE_FIREBASE_VAPID_KEY,
}

// 1. Initialize Firebase App
export const app = initializeApp(firebaseConfig)
let lastFirebaseMessagingError: string | null = null

export async function getFirebaseMessagingSupportStatus() {
  try {
    lastFirebaseMessagingError = null
    return await isSupported()
  } catch (err) {
    lastFirebaseMessagingError = err instanceof Error ? err.message : String(err)
    console.error('[FCM] Support probe failed:', err)
    return false
  }
}

// 2. Export Messaging instance. Actual token requests still validate runtime support.
export const getMessagingInstance = () => {
  try {
    lastFirebaseMessagingError = null
    return getMessaging(app)
  } catch (err) {
    lastFirebaseMessagingError = err instanceof Error ? err.message : String(err)
    console.error('[FCM] Messaging instance creation failed:', err)
    return null
  }
}

export function getLastFirebaseMessagingError() {
  return lastFirebaseMessagingError
}

export const vapidKey = import.meta.env.VITE_FIREBASE_VAPID_KEY
export const firebaseMessagingScope = '/firebase-cloud-messaging-push-scope'
export const firebaseNotificationIconPath = '/pwa-192.png'

export function createFirebaseServiceWorkerUrl() {
  const params = new URLSearchParams({
    apiKey: firebaseConfig.apiKey,
    authDomain: firebaseConfig.authDomain,
    projectId: firebaseConfig.projectId,
    storageBucket: firebaseConfig.storageBucket,
    messagingSenderId: firebaseConfig.messagingSenderId,
    appId: firebaseConfig.appId,
  })

  return `/firebase-messaging-sw.js?${params.toString()}`
}
