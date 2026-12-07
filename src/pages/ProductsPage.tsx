import * as React from 'react'
import { Package, Search } from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { DateRangeFilter } from '@/components/shared/DateRangeFilter'
import { EmptyState, ErrorState, LoadingState } from '@/components/shared/StateViews'
import { Badge } from '@/components/ui/badge'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useFilters } from '@/context/FilterContext'
import { useProductAnalytics } from '@/hooks/useDashboardData'
import { useDebounce } from '@/hooks/useDebounce'
import { formatCurrency, formatNumber } from '@/lib/utils'
import type { ProductCategory } from '@/types/api'

const CATEGORIES: ProductCategory[] = [
  'Organic skincare',
  'Cosmetics',
  'Hair care',
  'Wellness',
  'Personal care',
]

export default function ProductsPage() {
  const { datePreset, startDate, endDate } = useFilters()
  const [category, setCategory] = React.useState<ProductCategory | 'all'>('all')
  const [search, setSearch] = React.useState('')
  const debouncedSearch = useDebounce(search, 300)

  const products = useProductAnalytics({
    datePreset,
    startDate: datePreset === 'custom' ? startDate : undefined,
    endDate: datePreset === 'custom' ? endDate : undefined,
    category,
    search: debouncedSearch,
  })

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-xl border border-[#E2E8E1] bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#7B857D]" />
            <Input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search product or SKU..."
              className="pl-9"
              aria-label="Search products"
            />
          </div>

          <Select
            value={category}
            onValueChange={(val) =>
              setCategory(val as ProductCategory | 'all')
            }
          >
            <SelectTrigger className="w-[185px]" aria-label="Filter by category">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {CATEGORIES.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <DateRangeFilter />
      </div>

      {/* Product Revenue Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Revenue by Product</CardTitle>
          <CardDescription>
            Top organic skincare, cosmetics, and wellness performers
          </CardDescription>
        </CardHeader>
        <CardContent>
          {products.isLoading ? (
            <LoadingState rows={4} />
          ) : products.error ? (
            <ErrorState
              message={products.error.message}
              onRetry={() => void products.refetch()}
            />
          ) : !products.data || products.data.length === 0 ? (
            <EmptyState title="No product performance data" />
          ) : (
            <div className="h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={products.data.slice(0, 8)}
                  margin={{ top: 10, right: 16, left: 0, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#E2E8E1"
                  />
                  <XAxis
                    dataKey="sku"
                    tick={{ fill: '#7B857D', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: '#7B857D', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v: number) => formatCurrency(v, 'USD', 0)}
                    width={64}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '10px',
                      border: '1px solid #E2E8E1',
                      fontSize: '12px',
                    }}
                    formatter={(value) => [
                      formatCurrency(Number(value ?? 0)),
                      'Revenue',
                    ]}
                  />
                  <Bar
                    dataKey="revenue"
                    fill="#174D3A"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Product Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-4 w-4 text-[#174D3A]" />
            Product Performance Breakdown
          </CardTitle>
        </CardHeader>
        <CardContent>
          {products.isLoading ? (
            <LoadingState rows={5} />
          ) : products.error ? (
            <ErrorState
              message={products.error.message}
              onRetry={() => void products.refetch()}
            />
          ) : !products.data || products.data.length === 0 ? (
            <EmptyState
              title="No matching products"
              description="Adjust your category or search query."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E2E8E1] text-[11px] font-semibold uppercase tracking-wider text-[#7B857D]">
                    <th className="py-2.5 pr-4">Product</th>
                    <th className="py-2.5 pr-4">SKU</th>
                    <th className="py-2.5 pr-4">Category</th>
                    <th className="py-2.5 pr-4">Units Sold</th>
                    <th className="py-2.5 pr-4">Orders</th>
                    <th className="py-2.5 pr-4">Stock</th>
                    <th className="py-2.5 text-right">Revenue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8E1]">
                  {products.data.map((p) => (
                    <tr key={p.id} className="hover:bg-[#F7F8F3]">
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={p.imageUrl}
                            alt={p.name}
                            className="h-10 w-10 rounded-lg object-cover bg-[#E8F1E9]"
                            loading="lazy"
                          />
                          <span className="font-semibold text-[#202923]">
                            {p.name}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 pr-4 font-mono text-[#7B857D]">
                        {p.sku}
                      </td>
                      <td className="py-3 pr-4">
                        <Badge variant="secondary">{p.category}</Badge>
                      </td>
                      <td className="py-3 pr-4 font-medium text-[#202923]">
                        {formatNumber(p.unitsSold)}
                      </td>
                      <td className="py-3 pr-4 text-[#7B857D]">
                        {formatNumber(p.orderCount)}
                      </td>
                      <td className="py-3 pr-4">
                        {p.stockQuantity !== undefined ? (
                          <span
                            className={
                              p.stockQuantity < 40
                                ? 'font-semibold text-amber-700'
                                : 'text-[#202923]'
                            }
                          >
                            {p.stockQuantity} units
                          </span>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="py-3 text-right font-semibold text-[#174D3A]">
                        {formatCurrency(p.revenue)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
