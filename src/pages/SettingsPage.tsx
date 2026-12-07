import { Server, ShieldCheck } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { API_ENDPOINTS, ENV } from '@/config/env'
import { useAuth } from '@/context/AuthContext'

export default function SettingsPage() {
  const { user } = useAuth()

  const endpoints = [
    { module: 'Auth', route: API_ENDPOINTS.auth.login, method: 'POST' },
    { module: 'Auth', route: API_ENDPOINTS.auth.me, method: 'GET' },
    { module: 'Analytics', route: API_ENDPOINTS.analytics.overview, method: 'GET' },
    { module: 'Analytics', route: API_ENDPOINTS.analytics.revenue, method: 'GET' },
    { module: 'Analytics', route: API_ENDPOINTS.analytics.orders, method: 'GET' },
    {
      module: 'Analytics',
      route: API_ENDPOINTS.analytics.paymentDistribution,
      method: 'GET',
    },
    { module: 'Analytics', route: API_ENDPOINTS.analytics.sales, method: 'GET' },
    { module: 'Transactions', route: API_ENDPOINTS.transactions.list, method: 'GET' },
    { module: 'Transactions', route: '/transactions/:id', method: 'GET' },
    { module: 'Products', route: API_ENDPOINTS.products.list, method: 'GET' },
    { module: 'Customers', route: API_ENDPOINTS.customers.summary, method: 'GET' },
    { module: 'Customers', route: API_ENDPOINTS.customers.list, method: 'GET' },
    { module: 'Reports', route: API_ENDPOINTS.reports.export, method: 'GET' },
  ]

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#174D3A]" />
              Administrator Session
            </CardTitle>
            <CardDescription>Current authenticated admin profile</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div className="flex justify-between border-b border-[#E2E8E1] pb-2">
              <span className="text-[#7B857D]">Name</span>
              <span className="font-semibold text-[#202923]">{user?.name}</span>
            </div>
            <div className="flex justify-between border-b border-[#E2E8E1] pb-2">
              <span className="text-[#7B857D]">Email</span>
              <span className="font-medium text-[#202923]">{user?.email}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#7B857D]">Role</span>
              <Badge variant="default">{user?.role}</Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Server className="h-4 w-4 text-[#174D3A]" />
              API Integration Configuration
            </CardTitle>
            <CardDescription>
              Controlled via environment variables (.env)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div className="flex justify-between border-b border-[#E2E8E1] pb-2">
              <span className="text-[#7B857D]">Data Source Mode</span>
              <Badge variant={ENV.USE_DEMO_DATA ? 'pending' : 'success'}>
                {ENV.USE_DEMO_DATA ? 'Demo Mode (Mock)' : 'Live Backend API'}
              </Badge>
            </div>
            <div className="flex justify-between border-b border-[#E2E8E1] pb-2">
              <span className="text-[#7B857D]">VITE_API_BASE_URL</span>
              <code className="rounded bg-[#F7F8F3] px-2 py-0.5 font-mono text-[11px] text-[#174D3A]">
                {ENV.API_BASE_URL}
              </code>
            </div>
            <div className="flex justify-between">
              <span className="text-[#7B857D]">Request Timeout</span>
              <span className="font-medium text-[#202923]">
                {ENV.API_TIMEOUT_MS} ms
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Provisional Backend Endpoint Registry</CardTitle>
          <CardDescription>
            Update <code className="font-mono">src/config/env.ts</code> to map
            these provisional routes to your prepared backend endpoints.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E2E8E1] text-[11px] font-semibold uppercase tracking-wider text-[#7B857D]">
                  <th className="py-2 pr-4">Module</th>
                  <th className="py-2 pr-4">Method</th>
                  <th className="py-2">Provisional Path</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8E1]">
                {endpoints.map((ep) => (
                  <tr key={ep.route}>
                    <td className="py-2.5 pr-4 font-medium text-[#202923]">
                      {ep.module}
                    </td>
                    <td className="py-2.5 pr-4">
                      <Badge variant="outline" className="font-mono">
                        {ep.method}
                      </Badge>
                    </td>
                    <td className="py-2.5 font-mono text-[#174D3A]">
                      {ep.route}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
