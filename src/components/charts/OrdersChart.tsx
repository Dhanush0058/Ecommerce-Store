import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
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
import type { OrdersSeriesPoint } from '@/types/api'

interface OrdersChartProps {
  data?: OrdersSeriesPoint[]
  loading?: boolean
  error?: Error | null
  onRetry?: () => void
}

export function OrdersChart({
  data,
  loading,
  error,
  onRetry,
}: OrdersChartProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Orders Analytics</CardTitle>
        <CardDescription>
          Successful, pending, and cancelled orders over time
        </CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? (
          <LoadingState rows={5} />
        ) : error ? (
          <ErrorState message={error.message} onRetry={onRetry} />
        ) : !data || data.length === 0 ? (
          <EmptyState
            title="No orders data"
            description="No orders were placed in the selected date range."
          />
        ) : (
          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data}
                margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
              >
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
                  allowDecimals={false}
                  tick={{ fill: '#7B857D', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #E2E8E1',
                    boxShadow: '0 4px 12px rgba(16,59,45,0.08)',
                    fontSize: '12px',
                  }}
                />
                <Legend
                  wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }}
                />
                <Bar
                  dataKey="successful"
                  name="Successful"
                  stackId="orders"
                  fill="#174D3A"
                  radius={[0, 0, 0, 0]}
                />
                <Bar
                  dataKey="pending"
                  name="Pending"
                  stackId="orders"
                  fill="#D97706"
                  radius={[0, 0, 0, 0]}
                />
                <Bar
                  dataKey="cancelled"
                  name="Failed / Refunded"
                  stackId="orders"
                  fill="#A9BDA9"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
