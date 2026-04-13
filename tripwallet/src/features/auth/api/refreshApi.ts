import { apiPost } from '@/services/api/client'

export interface RefreshResponse {
  success: boolean
  message: string
  data: {
    accessToken: string
    tokenType: 'Bearer'
    expiresIn: number
  }
}

export async function refresh(): Promise<RefreshResponse> {
  return apiPost<RefreshResponse, null>(
    '/auth/refresh',
    null,
    {
      withAuth: false,
      retryOnAuthFailure: false,
    },
  )
}
