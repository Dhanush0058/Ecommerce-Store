import { ENV } from '@/config/env'
import type { ApiErrorPayload } from '@/types/api'

export class ApiClientError extends Error {
  status: number
  code?: string
  details?: Record<string, string[]>

  constructor(payload: ApiErrorPayload) {
    super(payload.message)
    this.name = 'ApiClientError'
    this.status = payload.status ?? 500
    this.code = payload.code
    this.details = payload.details
  }
}

const AUTH_TOKEN_KEY = 'growth_ecom_admin_token'

export function getAuthToken(): string | null {
  try {
    return sessionStorage.getItem(AUTH_TOKEN_KEY)
  } catch {
    return null
  }
}

export function setAuthToken(token: string | null): void {
  try {
    if (token) {
      sessionStorage.setItem(AUTH_TOKEN_KEY, token)
    } else {
      sessionStorage.removeItem(AUTH_TOKEN_KEY)
    }
  } catch {
    // Ignore storage errors in restricted environments
  }
}

export function buildQueryString(
  params: Record<string, string | number | boolean | undefined | null>
): string {
  const searchParams = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (
      value !== undefined &&
      value !== null &&
      value !== '' &&
      value !== 'all'
    ) {
      searchParams.set(key, String(value))
    }
  })
  const qs = searchParams.toString()
  return qs ? `?${qs}` : ''
}

interface RequestOptions extends Omit<RequestInit, 'body'> {
  params?: Record<string, string | number | boolean | undefined | null>
  body?: unknown
  signal?: AbortSignal
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {}
): Promise<T> {
  const { params, body, signal, headers, ...rest } = options
  const url = `${ENV.API_BASE_URL}${path}${params ? buildQueryString(params) : ''}`

  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), ENV.API_TIMEOUT_MS)

  if (signal) {
    if (signal.aborted) {
      controller.abort()
    } else {
      signal.addEventListener('abort', () => controller.abort(), { once: true })
    }
  }

  const token = getAuthToken()

  try {
    const response = await fetch(url, {
      ...rest,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })

    if (!response.ok) {
      let errorPayload: ApiErrorPayload = {
        message: `Request failed with status ${response.status}`,
        status: response.status,
      }
      try {
        const parsed = (await response.json()) as Partial<ApiErrorPayload>
        if (parsed?.message) {
          errorPayload = {
            message: parsed.message,
            code: parsed.code,
            status: response.status,
            details: parsed.details,
          }
        }
      } catch {
        // Non-JSON error response
      }
      throw new ApiClientError(errorPayload)
    }

    if (response.status === 204) {
      return undefined as T
    }

    return (await response.json()) as T
  } catch (error) {
    if (error instanceof ApiClientError) {
      throw error
    }
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new ApiClientError({
        message: 'Request was cancelled or timed out.',
        code: 'REQUEST_ABORTED',
        status: 408,
      })
    }
    throw new ApiClientError({
      message:
        error instanceof Error
          ? error.message
          : 'Unable to reach backend server.',
      code: 'NETWORK_ERROR',
      status: 0,
    })
  } finally {
    clearTimeout(timeoutId)
  }
}
