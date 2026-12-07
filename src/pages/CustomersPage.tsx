import * as React from 'react'
import {
  ChevronLeft,
  ChevronRight,
  DollarSign,
  Search,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react'
import { DateRangeFilter } from '@/components/shared/DateRangeFilter'
import { KpiCard } from '@/components/shared/KpiCard'
import { EmptyState, ErrorState, LoadingState } from '@/components/shared/StateViews'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useFilters } from '@/context/FilterContext'
import {
  useCustomerSummary,
  useCustomersList,
} from '@/hooks/useDashboardData'
import { useDebounce } from '@/hooks/useDebounce'
import { formatCurrency, formatDate, formatNumber } from '@/lib/utils'

export default function CustomersPage() {
  const { datePreset, startDate, endDate } = useFilters()
  const [search, setSearch] = React.useState('')
  const debouncedSearch = useDebounce(search, 300)
  const [segment, setSegment] = React.useState<
    'all' | 'new' | 'returning' | 'vip'
  >('all')
  const [page, setPage] = React.useState(1)

  const dateFilter = React.useMemo(
    () => ({
      preset: datePreset,
      startDate: datePreset === 'custom' ? startDate : undefined,
      endDate: datePreset === 'custom' ? endDate : undefined,
    }),
    [datePreset, startDate, endDate]
  )

  const summary = useCustomerSummary(dateFilter)
  const list = useCustomersList({
    datePreset,
    startDate: dateFilter.startDate,
    endDate: dateFilter.endDate,
    search: debouncedSearch,
    segment,
    page,
    pageSize: 10,
  })

  return (
    <div className="space-y-6">
      {/* KPIs */}
      {summary.error ? (
        <ErrorState
          message={summary.error.message}
          onRetry={() => void summary.refetch()}
        />
      ) : (
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard
            title="Total Customers"
            value={
              summary.data
                ? formatNumber(summary.data.totalCustomers.value)
                : '—'
            }
            changePercent={summary.data?.totalCustomers.changePercent}
            icon={Users}
            loading={summary.isLoading}
          />
          <KpiCard
            title="New Customers"
            value={
              summary.data
                ? formatNumber(summary.data.newCustomers.value)
                : '—'
            }
            changePercent={summary.data?.newCustomers.changePercent}
            icon={UserPlus}
            loading={summary.isLoading}
          />
          <KpiCard
            title="Returning Customers"
            value={
              summary.data
                ? formatNumber(summary.data.returningCustomers.value)
                : '—'
            }
            changePercent={summary.data?.returningCustomers.changePercent}
            icon={UserCheck}
            loading={summary.isLoading}
          />
          <KpiCard
            title="Avg. Customer Spend"
            value={
              summary.data
                ? formatCurrency(summary.data.averageCustomerSpend.value)
                : '—'
            }
            changePercent={summary.data?.averageCustomerSpend.changePercent}
            icon={DollarSign}
            loading={summary.isLoading}
          />
        </section>
      )}

      {/* Filter bar */}
      <div className="flex flex-col gap-3 rounded-xl border border-[#E2E8E1] bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#7B857D]" />
            <Input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPage(1)
              }}
              placeholder="Search customer, email, country..."
              className="pl-9"
              aria-label="Search customers"
            />
          </div>

          <Select
            value={segment}
            onValueChange={(val) => {
              setSegment(val as 'all' | 'new' | 'returning' | 'vip')
              setPage(1)
            }}
          >
            <SelectTrigger className="w-[165px]" aria-label="Customer segment">
              <SelectValue placeholder="Segment" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Segments</SelectItem>
              <SelectItem value="vip">VIP</SelectItem>
              <SelectItem value="returning">Returning</SelectItem>
              <SelectItem value="new">New</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <DateRangeFilter />
      </div>

      {/* Customers Table */}
      <Card>
        <CardHeader>
          <CardTitle>Customer Activity</CardTitle>
        </CardHeader>
        <CardContent>
          {list.isLoading ? (
            <LoadingState rows={6} />
          ) : list.error ? (
            <ErrorState
              message={list.error.message}
              onRetry={() => void list.refetch()}
            />
          ) : !list.data || list.data.items.length === 0 ? (
            <EmptyState
              title="No customers found"
              description="Try broadening your search or date range."
            />
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[700px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E2E8E1] text-[11px] font-semibold uppercase tracking-wider text-[#7B857D]">
                      <th className="py-2.5 pr-4">Customer</th>
                      <th className="py-2.5 pr-4">Country</th>
                      <th className="py-2.5 pr-4">Segment</th>
                      <th className="py-2.5 pr-4">Orders</th>
                      <th className="py-2.5 pr-4">Last Order</th>
                      <th className="py-2.5 text-right">Total Spent</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8E1]">
                    {list.data.items.map((c) => (
                      <tr key={c.id} className="hover:bg-[#F7F8F3]">
                        <td className="py-3 pr-4">
                          <p className="font-semibold text-[#202923]">
                            {c.name}
                          </p>
                          <p className="text-[11px] text-[#7B857D]">
                            {c.email}
                          </p>
                        </td>
                        <td className="py-3 pr-4 text-[#202923]">
                          {c.country}
                        </td>
                        <td className="py-3 pr-4">
                          <Badge
                            variant={
                              c.segment === 'vip'
                                ? 'success'
                                : c.segment === 'returning'
                                  ? 'default'
                                  : 'secondary'
                            }
                          >
                            {c.segment.toUpperCase()}
                          </Badge>
                        </td>
                        <td className="py-3 pr-4 font-medium text-[#202923]">
                          {c.orderCount}
                        </td>
                        <td className="py-3 pr-4 text-[#7B857D]">
                          {formatDate(c.lastOrderDate)}
                        </td>
                        <td className="py-3 text-right font-semibold text-[#174D3A]">
                          {formatCurrency(c.totalSpent, c.currency)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[#E2E8E1] pt-3 text-xs text-[#7B857D]">
                <span>
                  Total: <strong className="text-[#202923]">{list.data.total}</strong> customers
                </span>
                <div className="flex items-center gap-1.5">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page <= 1}
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Prev
                  </Button>
                  <span className="px-2 font-medium text-[#202923]">
                    Page {page} of {list.data.totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setPage((p) => Math.min(list.data!.totalPages, p + 1))
                    }
                    disabled={page >= list.data.totalPages}
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
