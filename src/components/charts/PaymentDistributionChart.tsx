import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { EmptyState, ErrorState, LoadingState } from '@/components/shared/StateViews'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { formatCurrency } from '@/lib/utils'
import type { PaymentDistributionItem, PaymentStatus } from '@/types/api'

const STATUS_COLORS: Record<PaymentStatus, string> = {
  success: '#15803D',
  pending: '#D97706',
  failed: '#DC2626',
  refunded: '#7C3AED',
}

const STATUS_LABELS: Record<PaymentStatus, string> = {
  success: 'Successful',
  pending: 'Pending',
  failed: 'Failed',
  refunded: 'Refunded',
}

interface PaymentDistributionChartProps {
  data?: PaymentDistributionItem[]
  loading?: boolean
  error?: Error | null
  onRetry?: () => void
}

export function PaymentDistributionChart({
  data,
  loading,
  error,
  onRetry,
}: PaymentDistributionChartProps) {
  const nonZero = data?.filter((d) => d.count > 0) ?? []

  return (
    <Card>
      <CardHeader>
        <CardTitle>Payment Distribution</CardTitle>
        <CardDescription>Breakdown by payment status</CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? (
          <LoadingState rows={5} />
        ) : error ? (
          <ErrorState message={error.message} onRetry={onRetry} />
        ) : nonZero.length === 0 ? (
          <EmptyState
            title="No payment data"
            description="No transactions found for the selected period."
          />
        ) : (
          <div className="space-y-4">
            <div className="h-[200px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={nonZero}
                    dataKey="count"
                    nameKey="status"
                    innerRadius={56}
                    outerRadius={82}
                    paddingAngle={3}
                  >
                    {nonZero.map((entry) => (
                      <Cell
                        key={entry.status}
                        fill={STATUS_COLORS[entry.status]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      borderRadius: '10px',
                      border: '1px solid #E2E8E1',
                      fontSize: '12px',
                    }}
                    formatter={(value, name) => [
                      `${value} txns`,
                      STATUS_LABELS[name as PaymentStatus] ?? String(name),
                    ]}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-2 border-t border-[#E2E8E1] pt-3">
              {data?.map((item) => (
                <div
                  key={item.status}
                  className="flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: STATUS_COLORS[item.status] }}
                    />
                    <span className="font-medium text-[#202923]">
                      {STATUS_LABELS[item.status]}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-[#7B857D]">
                    <span>
                      {item.count} ({item.percentage}%)
                    </span>
                    <span className="w-20 text-right font-medium text-[#202923]">
                      {formatCurrency(item.amount)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
