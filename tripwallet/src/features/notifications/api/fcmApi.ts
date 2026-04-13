import { apiPost } from '@/services/api/client'

function maskToken(token: string): string {
  if (token.length <= 12) {
    return token
  }

  return `${token.slice(0, 6)}...${token.slice(-6)}`
}

export async function savePushToken(pushToken: string): Promise<void> {
  try {
    console.log('[FCM] 토큰 저장 요청. 토큰:', maskToken(pushToken))
    await apiPost('/business/users/push-tokens', { pushToken })
    console.log('[FCM] 기기 토큰 백엔드 저장 성공!')
  } catch (error) {
    console.error('[FCM] 기기 토큰 백엔드 저장 실패:', error)
    throw error
  }
}
