import { registerSW } from 'virtual:pwa-register'

export function registerServiceWorker() {
  if (import.meta.env.DEV) {
    console.info('[PWA] Development mode: skip service worker auto-registration')
    return () => undefined
  }

  const updateSW = registerSW({
    immediate: true,
    onOfflineReady() {
      console.info('[PWA] App ready to work offline')
    },
    onNeedRefresh() {
      console.info('[PWA] New app version available, applying update')
      void updateSW(true)
    },
  })

  return updateSW
}
