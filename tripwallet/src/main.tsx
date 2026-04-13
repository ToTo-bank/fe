import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import { AppShell } from '@/app/AppShell'
import '@/app/styles/globals.css'
import { registerServiceWorker } from '@/services/pwa/registerSW'

registerServiceWorker()

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <AppShell />
  </StrictMode>,
)
