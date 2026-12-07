import * as React from 'react'
import { ENV } from '@/config/env'
import { authService } from '@/services/authService'
import { DEMO_ADMIN_USER } from '@/services/demoData'
import { getAuthToken, setAuthToken } from '@/services/httpClient'
import type { AdminUser, AuthLoginPayload } from '@/types/api'

interface AuthContextValue {
  user: AdminUser | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (payload: AuthLoginPayload) => Promise<void>
  loginDemo: () => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = React.createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<AdminUser | null>(null)
  const [isLoading, setIsLoading] = React.useState(true)

  React.useEffect(() => {
    const controller = new AbortController()
    async function bootstrap() {
      try {
        const token = getAuthToken()
        if (token) {
          const current = await authService.getCurrentUser(controller.signal)
          if (current) {
            setUser(current)
          }
        } else if (ENV.USE_DEMO_DATA) {
          // Auto-authenticate in demo mode for immediate dashboard preview
          setAuthToken('demo-session-token')
          setUser(DEMO_ADMIN_USER)
        }
      } catch {
        setAuthToken(null)
        setUser(null)
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false)
        }
      }
    }
    void bootstrap()
    return () => controller.abort()
  }, [])

  const login = React.useCallback(async (payload: AuthLoginPayload) => {
    const session = await authService.login(payload)
    setUser(session.user)
  }, [])

  const loginDemo = React.useCallback(async () => {
    const session = await authService.login({
      email: DEMO_ADMIN_USER.email,
      password: 'demo-password',
    })
    setUser(session.user)
  }, [])

  const logout = React.useCallback(async () => {
    await authService.logout()
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isLoading,
        login,
        loginDemo,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextValue {
  const ctx = React.useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return ctx
}
