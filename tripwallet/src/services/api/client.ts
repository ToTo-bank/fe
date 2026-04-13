import { useAuthStore } from '@/features/auth/stores/useAuthStore'
import { getAccessToken, setAccessToken } from '@/services/storage/authStorage'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '/api'

export class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

async function extractErrorMessage(response: Response): Promise<string> {
  try {
    const data = await response.json()
    if (data && typeof data === 'object' && 'message' in data) {
      return String((data as { message?: unknown }).message ?? 'API request failed')
    }
    return 'API request failed'
  } catch {
    return 'API request failed'
  }
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}


interface ApiRequestInit extends RequestInit {
  withAuth?: boolean
  retryOnAuthFailure?: boolean
}

interface RefreshResponseBody {
  success: boolean
  message: string
  data?: {
    accessToken?: string
  }
}

function resolveAccessToken(): string | null {
  const storeToken = useAuthStore.getState().accessToken
  if (storeToken) {
    return storeToken
  }

  return getAccessToken()
}

function applyAccessToken(nextToken: string): void {
  setAccessToken(nextToken)
  useAuthStore.setState((prev) => ({
    ...prev,
    isAuthenticated: true,
    accessToken: nextToken,
  }))
}

function clearAuthSession(): void {
  useAuthStore.getState().clearAuth()
}

async function refreshAccessToken(): Promise<string | null> {
  const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
  })

  if (!response.ok) {
    return null
  }

  const payload = (await response.json()) as RefreshResponseBody
  const nextToken = payload?.data?.accessToken

  if (!nextToken) {
    return null
  }

  return nextToken
}

async function request<T>(path: string, init: ApiRequestInit, hasRetried = false): Promise<T> {
  try {
    const shouldAttachAuth = init.withAuth !== false
    const token = shouldAttachAuth ? resolveAccessToken() : null
    const headers = new Headers(init.headers ?? {})

    if (!headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json')
    }

    if (token) {
      headers.set('Authorization', `Bearer ${token}`)
    }

    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      credentials: 'include',
      headers,
    })

    const shouldRetryOnAuthFailure =
      response.status === 401 &&
      !hasRetried &&
      init.retryOnAuthFailure !== false &&
      path !== '/auth/refresh'

    if (shouldRetryOnAuthFailure) {
      const nextToken = await refreshAccessToken()

      if (nextToken) {
        applyAccessToken(nextToken)
        return request<T>(path, init, true)
      }

      clearAuthSession()
    }

    if (!response.ok) {
      const message = await extractErrorMessage(response)
      throw new ApiError(response.status, message)
    }

    return (await response.json()) as T
  } catch (error) {
    // fetch 자체 실패(네트워크 등)
    if (error instanceof ApiError) throw error
    throw new ApiError(0, 'network-error')
  }
}

export function apiGet<T>(path: string, init?: ApiRequestInit): Promise<ApiResponse<T>> {
  return request<ApiResponse<T>>(path, { ...init, method: 'GET' });
}

export function apiPost<T, U = unknown>(path: string, body?: U, init?: ApiRequestInit): Promise<T> {
  return request<T>(path, {
    ...init,
    method: 'POST',
    body: body === undefined ? undefined : JSON.stringify(body),
  })
}

export function apiPatch<T, U = unknown>(path: string, body: U, init?: ApiRequestInit): Promise<T> {
  return request<T>(path, {
    ...init,
    method: 'PATCH',
    body: JSON.stringify(body),
  })
}

export function apiDelete<T>(path: string, init?: ApiRequestInit): Promise<T> {
  return request<T>(path, { ...init, method: 'DELETE' })
}
