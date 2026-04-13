export const pwaManifest = {
  name: 'To To',
  short_name: 'To To',
  description: 'Mobile-first trip wallet progressive web app',
  icons: [
    {
      src: '/pwa-192.png',
      sizes: '192x192',
      type: 'image/png',
      purpose: 'any maskable',
    },
    {
      src: '/pwa-512.png',
      sizes: '512x512',
      type: 'image/png',
      purpose: 'any maskable',
    },
  ],
  theme_color: '#EFF6FF',
  background_color: '#EFF6FF',
  display: 'standalone',
  orientation: 'portrait',
  start_url: '/home',
  scope: '/',
}

export const pwaWorkbox = {
  cleanupOutdatedCaches: true,
  clientsClaim: true,
  skipWaiting: true,
  navigateFallback: '/index.html',
  globPatterns: ['**/*.{js,css,html,ico,png,svg,webp,jpg,jpeg}'],
  maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
}
