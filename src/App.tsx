import * as React from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { LoadingState } from '@/components/shared/StateViews'
import { TooltipProvider } from '@/components/ui/tooltip'
import { AuthProvider, useAuth } from '@/context/AuthContext'
import { FilterProvider } from '@/context/FilterContext'

const OverviewPage = React.lazy(() => import('@/pages/OverviewPage'))
const SalesAnalyticsPage = React.lazy(
  () => import('@/pages/SalesAnalyticsPage')
)
const TransactionsPage = React.lazy(() => import('@/pages/TransactionsPage'))
const ProductsPage = React.lazy(() => import('@/pages/ProductsPage'))
const CustomersPage = React.lazy(() => import('@/pages/CustomersPage'))
const ReportsPage = React.lazy(() => import('@/pages/ReportsPage'))
const SettingsPage = React.lazy(() => import('@/pages/SettingsPage'))
const LoginPage = React.lazy(() => import('@/pages/LoginPage'))

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      gcTime: 5 * 60_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
})

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth()

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F8F3] p-6">
        <div className="w-full max-w-md">
          <LoadingState rows={3} />
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return <>{children}</>
}

function PageLoader() {
  return (
    <div className="rounded-xl border border-[#E2E8E1] bg-white p-6">
      <LoadingState rows={6} />
    </div>
  )
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <FilterProvider>
            <BrowserRouter>
              <React.Suspense fallback={<PageLoader />}>
                <Routes>
                  <Route path="/login" element={<LoginPage />} />
                  <Route
                    element={
                      <ProtectedRoute>
                        <DashboardLayout />
                      </ProtectedRoute>
                    }
                  >
                    <Route path="/" element={<OverviewPage />} />
                    <Route path="/sales" element={<SalesAnalyticsPage />} />
                    <Route
                      path="/transactions"
                      element={<TransactionsPage />}
                    />
                    <Route path="/products" element={<ProductsPage />} />
                    <Route path="/customers" element={<CustomersPage />} />
                    <Route path="/reports" element={<ReportsPage />} />
                    <Route path="/settings" element={<SettingsPage />} />
                  </Route>
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </React.Suspense>
            </BrowserRouter>
          </FilterProvider>
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  )
}

export default App
