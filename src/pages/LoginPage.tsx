import * as React from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Leaf, Lock } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { ENV } from '@/config/env'
import { useAuth } from '@/context/AuthContext'

const loginSchema = z.object({
  email: z.string().email('Enter a valid administrator email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

type LoginFormValues = z.infer<typeof loginSchema>

export default function LoginPage() {
  const { login, loginDemo } = useAuth()
  const navigate = useNavigate()
  const [serverError, setServerError] = React.useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: 'elena.vance@growthecomglobal.com',
      password: '',
    },
  })

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null)
    try {
      await login(values)
      navigate('/', { replace: true })
    } catch (err) {
      setServerError(
        err instanceof Error ? err.message : 'Authentication failed.'
      )
    }
  }

  const handleDemoLogin = async () => {
    setServerError(null)
    await loginDemo()
    navigate('/', { replace: true })
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F7F8F3] p-4">
      <Card className="w-full max-w-md shadow-md">
        <CardHeader className="space-y-2 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#174D3A] text-white">
            <Leaf className="h-6 w-6" />
          </div>
          <CardTitle className="text-xl">
            Growth Ecommerce Store Global
          </CardTitle>
          <CardDescription>
            Sign in to the Organic Wellness Admin Dashboard
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {serverError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="email"
                className="text-xs font-medium text-[#202923]"
              >
                Admin Email
              </label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                {...register('email')}
              />
              {errors.email && (
                <p className="text-xs text-red-600">{errors.email.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="password"
                className="text-xs font-medium text-[#202923]"
              >
                Password
              </label>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                placeholder="••••••••"
                {...register('password')}
              />
              {errors.password && (
                <p className="text-xs text-red-600">
                  {errors.password.message}
                </p>
              )}
            </div>

            <Button type="submit" className="w-full" disabled={isSubmitting}>
              <Lock className="h-4 w-4" />
              {isSubmitting ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>

          {ENV.USE_DEMO_DATA && (
            <div className="border-t border-[#E2E8E1] pt-4">
              <Button
                type="button"
                variant="secondary"
                className="w-full"
                onClick={() => void handleDemoLogin()}
              >
                Continue with Demo Admin Session
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
