import * as React from 'react'
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  CreditCard,
  DollarSign,
  Eye,
  Receipt,
  ShoppingBag,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { OrdersChart } from '@/components/charts/OrdersChart'
import { PaymentDistributionChart } from '@/components/charts/PaymentDistributionChart'
import { RevenueChart } from '@/components/charts/RevenueChart'
import { KpiCard } from '@/components/shared/KpiCard'
import { EmptyState, ErrorState, LoadingState } from '@/components/shared/StateViews'
import { StatusBadge, formatPaymentMethod } from '@/components/shared/StatusBadge'
import { TransactionDetailsSheet } from '@/components/transactions/TransactionDetailsSheet'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { useFilters } from '@/context/FilterContext'
import {
  useOrdersSeries,
  useOverviewMetrics,
  usePaymentDistribution,
  useProductAnalytics,
  useRevenueSeries,
  useTransactions,
} from '@/hooks/useDashboardData'
import { formatCurrency, formatDate, formatNumber } from '@/lib/utils'
import type { Transaction } from '@/types/api'

export default function OverviewPage() {
  const { datePreset, startDate, endDate, grouping, setGrouping } = useFilters()
  const [selectedTx, setSelectedTx] = React.useState<Transaction | null>(null)

  const dateFilter = React.useMemo(
    () => ({
      preset: datePreset,
      startDate: datePreset === 'custom' ? startDate : undefined,
      endDate: datePreset === 'custom' ? endDate : undefined,
    }),
    [datePreset, startDate, endDate]
  )

  const overview = useOverviewMetrics(dateFilter)
  const revenue = useRevenueSeries({ ...dateFilter, grouping })
  const orders = useOrdersSeries({ ...dateFilter, grouping })
  const paymentDist = usePaymentDistribution(dateFilter)
  const recentTx = useTransactions({
    datePreset,
    startDate: dateFilter.startDate,
    endDate: dateFilter.endDate,
    status: 'all',
    paymentMethod: 'all',
    category: 'all',
    sortBy: 'date',
    sortOrder: 'desc',
    page: 1,
    pageSize: 6,
  })
  const topProducts = useProductAnalytics({
    datePreset,
    startDate: dateFilter.startDate,
    endDate: dateFilter.endDate,
    category: 'all',
  })

  const currency = overview.data?.currency ?? 'USD'

  return (
    <div className="space-y-6">
      {/* Top 6 KPI Cards */}
      {overview.error ? (
        <ErrorState
          title="Unable to load overview metrics"
          message={overview.error.message}
          onRetry={() => void overview.refetch()}
        />
      ) : (
        <section
          aria-label="Key performance indicators"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
        >
          <KpiCard
            title="Total Revenue"
            value={
              overview.data
                ? formatCurrency(overview.data.totalRevenue.value, currency)
                : '—'
            }
            changePercent={overview.data?.totalRevenue.changePercent}
            icon={DollarSign}
            loading={overview.isLoading}
          />
          <KpiCard
            title="Total Orders"
            value={
              overview.data
                ? formatNumber(overview.data.totalOrders.value)
                : '—'
            }
            changePercent={overview.data?.totalOrders.changePercent}
            icon={ShoppingBag}
            loading={overview.isLoading}
          />
          <KpiCard
            title="Average Order Value"
            value={
              overview.data
                ? formatCurrency(
                    overview.data.averageOrderValue.value,
                    currency
                  )
                : '—'
            }
            changePercent={overview.data?.averageOrderValue.changePercent}
            icon={Receipt}
            loading={overview.isLoading}
          />
          <KpiCard
            title="Total Transactions"
            value={
              overview.data
                ? formatNumber(overview.data.totalTransactions.value)
                : '—'
            }
            changePercent={overview.data?.totalTransactions.changePercent}
            icon={CreditCard}
            loading={overview.isLoading}
          />
          <KpiCard
            title="Successful Payments"
            value={
              overview.data
                ? formatNumber(overview.data.successfulPayments.value)
                : '—'
            }
            changePercent={overview.data?.successfulPayments.changePercent}
            icon={CheckCircle2}
            loading={overview.isLoading}
          />
          <KpiCard
            title="Pending Payments"
            value={
              overview.data
                ? formatNumber(overview.data.pendingPayments.value)
                : '—'
            }
            changePercent={overview.data?.pendingPayments.changePercent}
            icon={Clock}
            loading={overview.isLoading}
          />
        </section>
      )}

      {/* Revenue + Payment Distribution */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <RevenueChart
            data={revenue.data}
            grouping={grouping}
            onGroupingChange={setGrouping}
            loading={revenue.isLoading}
            error={revenue.error}
            onRetry={() => void revenue.refetch()}
            currency={currency}
          />
        </div>
        <div>
          <PaymentDistributionChart
            data={paymentDist.data}
            loading={paymentDist.isLoading}
            error={paymentDist.error}
            onRetry={() => void paymentDist.refetch()}
          />
        </div>
      </section>

      {/* Orders Analytics + Top Products */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <OrdersChart
            data={orders.data}
            loading={orders.isLoading}
            error={orders.error}
            onRetry={() => void orders.refetch()}
          />
        </div>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <div>
              <CardTitle>Top Products</CardTitle>
              <CardDescription>Best sellers in organic catalog</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link to="/products">
                View All <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {topProducts.isLoading ? (
              <LoadingState rows={4} />
            ) : topProducts.error ? (
              <ErrorState
                message={topProducts.error.message}
                onRetry={() => void topProducts.refetch()}
              />
            ) : !topProducts.data || topProducts.data.length === 0 ? (
              <EmptyState title="No product sales" />
            ) : (
              <div className="space-y-3">
                {topProducts.data.slice(0, 5).map((product) => (
                  <div
                    key={product.id}
                    className="flex items-center justify-between gap-3 rounded-lg border border-[#E2E8E1] p-2.5"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        className="h-10 w-10 shrink-0 rounded-lg object-cover bg-[#E8F1E9]"
                        loading="lazy"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-[#202923]">
                          {product.name}
                        </p>
                        <p className="text-[11px] text-[#7B857D]">
                          {formatNumber(product.unitsSold)} sold
                          {product.stockQuantity !== undefined
                            ? ` • ${product.stockQuantity} in stock`
                            : ''}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 text-xs font-semibold text-[#174D3A]">
                      {formatCurrency(product.revenue, currency)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </section>

      {/* Recent Transactions */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2">
          <div>
            <CardTitle>Recent Transactions</CardTitle>
            <CardDescription>
              Latest payment activity across global storefronts
            </CardDescription>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link to="/transactions">
              View All <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          {recentTx.isLoading ? (
            <LoadingState rows={5} />
          ) : recentTx.error ? (
            <ErrorState
              message={recentTx.error.message}
              onRetry={() => void recentTx.refetch()}
            />
          ) : !recentTx.data || recentTx.data.items.length === 0 ? (
            <EmptyState
              title="No recent transactions"
              description="No transactions were recorded in the selected date range."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E2E8E1] text-[11px] font-semibold uppercase tracking-wider text-[#7B857D]">
                    <th className="py-2.5 pr-4">Transaction ID</th>
                    <th className="py-2.5 pr-4">Customer</th>
                    <th className="py-2.5 pr-4">Order / Product</th>
                    <th className="py-2.5 pr-4">Date</th>
                    <th className="py-2.5 pr-4">Method</th>
                    <th className="py-2.5 pr-4">Amount</th>
                    <th className="py-2.5 pr-4">Status</th>
                    <th className="py-2.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8E1]">
                  {recentTx.data.items.map((tx) => (
                    <tr
                      key={tx.id}
                      className="transition-colors hover:bg-[#F7F8F3]"
                    >
                      <td className="py-3 pr-4 font-mono font-medium text-[#174D3A]">
                        {tx.id}
                      </td>
                      <td className="py-3 pr-4 font-medium text-[#202923]">
                        {tx.customerName}
                      </td>
                      <td className="py-3 pr-4 text-[#7B857D]">
                        <span className="font-mono text-[#202923]">
                          {tx.orderId}
                        </span>{' '}
                        • {tx.productReference}
                      </td>
                      <td className="py-3 pr-4 text-[#7B857D]">
                        {formatDate(tx.date)}
                      </td>
                      <td className="py-3 pr-4 text-[#202923]">
                        {formatPaymentMethod(tx.paymentMethod)}
                      </td>
                      <td className="py-3 pr-4 font-semibold text-[#202923]">
                        {formatCurrency(tx.amount, tx.currency)}
                      </td>
                      <td className="py-3 pr-4">
                        <StatusBadge status={tx.status} />
                      </td>
                      <td className="py-3 text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setSelectedTx(tx)}
                        >
                          <Eye className="h-3.5 w-3.5" />
                          Details
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <TransactionDetailsSheet
        transaction={selectedTx}
        open={Boolean(selectedTx)}
        onOpenChange={(open) => {
          if (!open) setSelectedTx(null)
        }}
      />
    </div>
  )
}
