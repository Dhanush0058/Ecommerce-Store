import * as React from 'react'
import { Download, FilterX, Search } from 'lucide-react'
import { DATE_PRESET_LABELS, DateRangeFilter } from '@/components/shared/DateRangeFilter'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useFilters } from '@/context/FilterContext'
import { useDebounce } from '@/hooks/useDebounce'
import { reportService } from '@/services/reportService'
import type {
  PaymentMethod,
  PaymentStatus,
  ProductCategory,
  SortOrder,
  TransactionSortField,
} from '@/types/api'

const PRODUCT_CATEGORIES: ProductCategory[] = [
  'Organic skincare',
  'Cosmetics',
  'Hair care',
  'Wellness',
  'Personal care',
]

export function TransactionFiltersBar() {
  const {
    datePreset,
    txFilters,
    activeFilterCount,
    updateTxFilters,
    setSorting,
    clearAllFilters,
  } = useFilters()

  const [searchInput, setSearchInput] = React.useState(txFilters.search ?? '')
  const debouncedSearch = useDebounce(searchInput, 300)
  const [exporting, setExporting] = React.useState(false)

  React.useEffect(() => {
    setSearchInput(txFilters.search ?? '')
  }, [txFilters.search])

  React.useEffect(() => {
    if (debouncedSearch !== (txFilters.search ?? '')) {
      updateTxFilters({ search: debouncedSearch })
    }
  }, [debouncedSearch, txFilters.search, updateTxFilters])

  const sortValue = `${txFilters.sortBy}:${txFilters.sortOrder}`

  const handleSortChange = (val: string) => {
    const [field, order] = val.split(':') as [TransactionSortField, SortOrder]
    setSorting(field, order)
  }

  const handleExportCsv = async () => {
    setExporting(true)
    try {
      await reportService.exportReport({
        reportType: 'transactions',
        format: 'csv',
        datePreset: txFilters.datePreset,
        startDate: txFilters.startDate,
        endDate: txFilters.endDate,
        status: txFilters.status,
        paymentMethod: txFilters.paymentMethod,
        category: txFilters.category,
      })
    } finally {
      setExporting(false)
    }
  }

  return (
    <div className="space-y-3 rounded-xl border border-[#E2E8E1] bg-white p-4 shadow-[0_1px_2px_rgba(16,59,45,0.03)]">
      {/* Row 1: Search, Date Range, Export */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1 lg:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#7B857D]" />
          <Input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search Transaction ID, Order ID, or Customer..."
            className="pl-9"
            aria-label="Search transactions"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <DateRangeFilter />
          <Button
            variant="outline"
            onClick={() => void handleExportCsv()}
            disabled={exporting}
          >
            <Download className="h-4 w-4 text-[#174D3A]" />
            {exporting ? 'Exporting...' : 'Export CSV'}
          </Button>
        </div>
      </div>

      {/* Row 2: Status, Method, Category, Amount Range, Sort */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-6">
        <Select
          value={txFilters.status ?? 'all'}
          onValueChange={(val) =>
            updateTxFilters({ status: val as PaymentStatus | 'all' })
          }
        >
          <SelectTrigger aria-label="Filter by payment status">
            <SelectValue placeholder="Payment Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="success">Success</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="failed">Failed</SelectItem>
            <SelectItem value="refunded">Refunded</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={txFilters.paymentMethod ?? 'all'}
          onValueChange={(val) =>
            updateTxFilters({ paymentMethod: val as PaymentMethod | 'all' })
          }
        >
          <SelectTrigger aria-label="Filter by payment method">
            <SelectValue placeholder="Payment Method" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Methods</SelectItem>
            <SelectItem value="card">Credit / Debit Card</SelectItem>
            <SelectItem value="paypal">PayPal</SelectItem>
            <SelectItem value="apple_pay">Apple Pay</SelectItem>
            <SelectItem value="klarna">Klarna</SelectItem>
            <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={txFilters.category ?? 'all'}
          onValueChange={(val) =>
            updateTxFilters({ category: val as ProductCategory | 'all' })
          }
        >
          <SelectTrigger aria-label="Filter by product category">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {PRODUCT_CATEGORIES.map((cat) => (
              <SelectItem key={cat} value={cat}>
                {cat}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Input
          type="number"
          min={0}
          step="1"
          placeholder="Min amount ($)"
          value={txFilters.minAmount ?? ''}
          onChange={(e) =>
            updateTxFilters({
              minAmount:
                e.target.value === '' ? undefined : Number(e.target.value),
            })
          }
          aria-label="Minimum transaction amount"
        />

        <Input
          type="number"
          min={0}
          step="1"
          placeholder="Max amount ($)"
          value={txFilters.maxAmount ?? ''}
          onChange={(e) =>
            updateTxFilters({
              maxAmount:
                e.target.value === '' ? undefined : Number(e.target.value),
            })
          }
          aria-label="Maximum transaction amount"
        />

        <Select value={sortValue} onValueChange={handleSortChange}>
          <SelectTrigger aria-label="Sort transactions">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="date:desc">Newest first</SelectItem>
            <SelectItem value="date:asc">Oldest first</SelectItem>
            <SelectItem value="amount:desc">Highest amount</SelectItem>
            <SelectItem value="amount:asc">Lowest amount</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Active Filter Chips & Clear All */}
      {activeFilterCount > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8E1] pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-medium text-[#7B857D]">
              Active filters:
            </span>
            {datePreset !== 'last_30_days' && (
              <Badge variant="default">
                Date: {DATE_PRESET_LABELS[datePreset]}
              </Badge>
            )}
            {txFilters.status && txFilters.status !== 'all' && (
              <Badge variant="default">Status: {txFilters.status}</Badge>
            )}
            {txFilters.paymentMethod && txFilters.paymentMethod !== 'all' && (
              <Badge variant="default">Method: {txFilters.paymentMethod}</Badge>
            )}
            {txFilters.category && txFilters.category !== 'all' && (
              <Badge variant="default">Category: {txFilters.category}</Badge>
            )}
            {txFilters.minAmount !== undefined && (
              <Badge variant="default">Min: ${txFilters.minAmount}</Badge>
            )}
            {txFilters.maxAmount !== undefined && (
              <Badge variant="default">Max: ${txFilters.maxAmount}</Badge>
            )}
            {txFilters.search && (
              <Badge variant="default">Search: “{txFilters.search}”</Badge>
            )}
          </div>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSearchInput('')
              clearAllFilters()
            }}
            className="text-xs text-[#174D3A]"
          >
            <FilterX className="h-3.5 w-3.5" />
            Clear All
          </Button>
        </div>
      )}
    </div>
  )
}
