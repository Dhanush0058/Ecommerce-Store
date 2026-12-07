import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { EmptyState, ErrorState, LoadingState } from '@/components/shared/StateViews'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { formatCurrency } from '@/lib/utils'
import type { RevenueSeriesPoint, TimeGrouping } from '@/types/api'

interface RevenueChartProps {
  data?: RevenueSeriesPoint[]
  grouping: TimeGrouping
  onGroupingChange: (g: TimeGrouping) => void
  loading?: boolean
  error?: Error | null
  onRetry?: () => void
  currency?: string
}

export function RevenueChart({
  data,
  grouping,
  onGroupingChange,
  loading,
  error,
  onRetry,
  currency = 'USD',
}: RevenueChartProps) {
  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle>Revenue Analytics</CardTitle>
          <CardDescription>
            Settled revenue performance over the selected period
          </CardDescription>
        </div>
        <Tabs
          value={grouping}
          onValueChange={(val) => onGroupingChange(val as TimeGrouping)}
        >
          <TabsList>
            <TabsTrigger value="daily">Daily</TabsTrigger>
            <TabsTrigger value="weekly">Weekly</TabsTrigger>
            <TabsTrigger value="monthly">Monthly</TabsTrigger>
          </TabsList>
        </Tabs>
      </CardHeader>
      <CardContent>
        {loading ? (
          <LoadingState rows={5} />
        ) : error ? (
          <ErrorState message={error.message} onRetry={onRetry} />
        ) : !data || data.length === 0 ? (
          <EmptyState
            title="No revenue data"
            description="No settled transactions were recorded in this date range."
          />
        ) : (
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={data}
                margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#174D3A" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#174D3A" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#E2E8E1"
                />
                <XAxis
                  dataKey="label"
                  tick={{ fill: '#7B857D', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#7B857D', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v: number) =>
                    formatCurrency(v, currency, 0)
                  }
                  width={68}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #E2E8E1',
                    boxShadow: '0 4px 12px rgba(16,59,45,0.08)',
                    fontSize: '12px',
                  }}
                  formatter={(value) => [
                    formatCurrency(Number(value ?? 0), currency),
                    'Revenue',
                  ]}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#174D3A"
                  strokeWidth={2.25}
                  fillOpacity={1}
                  fill="url(#revenueFill)"
                  activeDot={{ r: 5, fill: '#103B2D' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
