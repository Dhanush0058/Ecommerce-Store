import {
  CheckCircle2,
  DollarSign,
  Receipt,
  RotateCcw,
  ShoppingBag,
  TrendingUp,
} from 'lucide-react'
import { OrdersChart } from '@/components/charts/OrdersChart'
import { RevenueChart } from '@/components/charts/RevenueChart'
import { DateRangeFilter } from '@/components/shared/DateRangeFilter'
import { KpiCard } from '@/components/shared/KpiCard'
import { ErrorState } from '@/components/shared/StateViews'
import { useFilters } from '@/context/FilterContext'
import { useSalesAnalytics } from '@/hooks/useDashboardData'
import { formatCurrency, formatNumber } from '@/lib/utils'

export default function SalesAnalyticsPage() {
  const { datePreset, startDate, endDate, grouping, setGrouping } = useFilters()

  const sales = useSalesAnalytics({
    preset: datePreset,
    startDate: datePreset === 'custom' ? startDate : undefined,
    endDate: datePreset === 'custom' ? endDate : undefined,
    grouping,
  })

  const currency = sales.data?.currency ?? 'USD'

  return (
    <div className="space-y-6">
      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2E8E1] bg-white p-4">
        <div>
          <h2 className="font-display text-sm font-semibold text-[#202923]">
            Sales Period & Grouping
          </h2>
          <p className="text-xs text-[#7B857D]">
            All sales metrics and charts synchronize with your selected period
          </p>
        </div>
        <DateRangeFilter />
      </div>

      {/* Sales KPIs */}
      {sales.error ? (
        <ErrorState
          title="Unable to load sales analytics"
          message={sales.error.message}
          onRetry={() => void sales.refetch()}
        />
      ) : (
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <KpiCard
            title="Gross Revenue"
            value={
              sales.data
                ? formatCurrency(sales.data.grossRevenue.value, currency)
                : '—'
            }
            changePercent={sales.data?.grossRevenue.changePercent}
            icon={DollarSign}
            loading={sales.isLoading}
          />
          <KpiCard
            title="Net Revenue"
            value={
              sales.data
                ? formatCurrency(sales.data.netRevenue.value, currency)
                : '—'
            }
            changePercent={sales.data?.netRevenue.changePercent}
            icon={TrendingUp}
            loading={sales.isLoading}
          />
          <KpiCard
            title="Total Orders"
            value={
              sales.data ? formatNumber(sales.data.totalOrders.value) : '—'
            }
            changePercent={sales.data?.totalOrders.changePercent}
            icon={ShoppingBag}
            loading={sales.isLoading}
          />
          <KpiCard
            title="Average Order Value"
            value={
              sales.data
                ? formatCurrency(sales.data.averageOrderValue.value, currency)
                : '—'
            }
            changePercent={sales.data?.averageOrderValue.changePercent}
            icon={Receipt}
            loading={sales.isLoading}
          />
          <KpiCard
            title="Refund Amount"
            value={
              sales.data
                ? formatCurrency(sales.data.refundAmount.value, currency)
                : '—'
            }
            changePercent={sales.data?.refundAmount.changePercent}
            icon={RotateCcw}
            loading={sales.isLoading}
          />
          <KpiCard
            title="Successful Transactions"
            value={
              sales.data
                ? formatNumber(sales.data.successfulTransactions.value)
                : '—'
            }
            changePercent={sales.data?.successfulTransactions.changePercent}
            icon={CheckCircle2}
            loading={sales.isLoading}
          />
        </section>
      )}

      {/* Charts */}
      <RevenueChart
        data={sales.data?.revenueSeries}
        grouping={grouping}
        onGroupingChange={setGrouping}
        loading={sales.isLoading}
        error={sales.error}
        onRetry={() => void sales.refetch()}
        currency={currency}
      />

      <OrdersChart
        data={sales.data?.ordersSeries}
        loading={sales.isLoading}
        error={sales.error}
        onRetry={() => void sales.refetch()}
      />
    </div>
  )
}
