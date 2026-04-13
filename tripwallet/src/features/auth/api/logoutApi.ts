import { apiPost } from '@/services/api/client'

export interface LogoutResponse {
  success: boolean
  message: string
  data: null
}

export async function logout(): Promise<LogoutResponse> {
  return apiPost<LogoutResponse, null>(
    '/auth/logout',
    null,
    {
      withAuth: false,
      retryOnAuthFailure: false,
    },
  )
}
