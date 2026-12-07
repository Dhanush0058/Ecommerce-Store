import { API_ENDPOINTS, ENV } from '@/config/env'
import { DEMO_ADMIN_USER } from '@/services/demoData'
import { apiRequest, getAuthToken, setAuthToken } from '@/services/httpClient'
import type { AdminUser, AuthLoginPayload, AuthSession } from '@/types/api'

const DEMO_SESSION_KEY = 'growth_ecom_demo_user'

export const authService = {
  async login(payload: AuthLoginPayload): Promise<AuthSession> {
    if (ENV.USE_DEMO_DATA) {
      await new Promise((r) => setTimeout(r, 250))
      const user: AdminUser = {
        ...DEMO_ADMIN_USER,
        email: payload.email,
      }
      const token = 'demo-session-token'
      setAuthToken(token)
      sessionStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(user))
      return { user, token }
    }

    const session = await apiRequest<AuthSession>(API_ENDPOINTS.auth.login, {
      method: 'POST',
      body: payload,
    })
    setAuthToken(session.token)
    return session
  },

  async getCurrentUser(signal?: AbortSignal): Promise<AdminUser | null> {
    const token = getAuthToken()
    if (!token) return null

    if (ENV.USE_DEMO_DATA) {
      const raw = sessionStorage.getItem(DEMO_SESSION_KEY)
      return raw ? (JSON.parse(raw) as AdminUser) : DEMO_ADMIN_USER
    }

    return apiRequest<AdminUser>(API_ENDPOINTS.auth.me, { signal })
  },

  async logout(): Promise<void> {
    if (!ENV.USE_DEMO_DATA) {
      try {
        await apiRequest<void>(API_ENDPOINTS.auth.logout, { method: 'POST' })
      } catch {
        // Proceed to clear local token even if server logout fails
      }
    }
    setAuthToken(null)
    sessionStorage.removeItem(DEMO_SESSION_KEY)
  },
}
