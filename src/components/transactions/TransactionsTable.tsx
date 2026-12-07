import * as React from 'react'
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
} from '@tanstack/react-table'
import { ChevronLeft, ChevronRight, Eye } from 'lucide-react'
import { EmptyState, ErrorState, LoadingState } from '@/components/shared/StateViews'
import { StatusBadge, formatPaymentMethod } from '@/components/shared/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { formatCurrency, formatDateTime, formatNumber } from '@/lib/utils'
import type { PaginatedResponse, Transaction } from '@/types/api'

interface TransactionsTableProps {
  data?: PaginatedResponse<Transaction>
  isLoading: boolean
  isFetching: boolean
  error: Error | null
  onRetry: () => void
  page: number
  pageSize: number
  onPageChange: (page: number) => void
  onPageSizeChange: (pageSize: number) => void
  onSelectTransaction: (tx: Transaction) => void
  onClearFilters?: () => void
}

export function TransactionsTable({
  data,
  isLoading,
  isFetching,
  error,
  onRetry,
  page,
  pageSize,
  onPageChange,
  onPageSizeChange,
  onSelectTransaction,
  onClearFilters,
}: TransactionsTableProps) {
  const columns = React.useMemo<ColumnDef<Transaction>[]>(
    () => [
      {
        accessorKey: 'id',
        header: 'Transaction ID',
        cell: ({ row }) => (
          <span className="font-mono font-semibold text-[#174D3A]">
            {row.original.id}
          </span>
        ),
      },
      {
        accessorKey: 'orderId',
        header: 'Order ID',
        cell: ({ row }) => (
          <span className="font-mono text-[#202923]">
            {row.original.orderId}
          </span>
        ),
      },
      {
        accessorKey: 'customerName',
        header: 'Customer',
        cell: ({ row }) => (
          <div>
            <p className="font-medium text-[#202923]">
              {row.original.customerName}
            </p>
            {row.original.customerEmail && (
              <p className="text-[11px] text-[#7B857D]">
                {row.original.customerEmail}
              </p>
            )}
          </div>
        ),
      },
      {
        accessorKey: 'date',
        header: 'Date',
        cell: ({ row }) => (
          <span className="whitespace-nowrap text-[#7B857D]">
            {formatDateTime(row.original.date)}
          </span>
        ),
      },
      {
        accessorKey: 'paymentMethod',
        header: 'Method',
        cell: ({ row }) => (
          <span className="whitespace-nowrap text-[#202923]">
            {formatPaymentMethod(row.original.paymentMethod)}
          </span>
        ),
      },
      {
        accessorKey: 'amount',
        header: 'Amount',
        cell: ({ row }) => (
          <span className="font-semibold text-[#202923]">
            {formatCurrency(row.original.amount, row.original.currency)}
          </span>
        ),
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => <StatusBadge status={row.original.status} />,
      },
      {
        id: 'actions',
        header: () => <span className="block text-right">Action</span>,
        cell: ({ row }) => (
          <div className="text-right">
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation()
                onSelectTransaction(row.original)
              }}
            >
              <Eye className="h-3.5 w-3.5" />
              View
            </Button>
          </div>
        ),
      },
    ],
    [onSelectTransaction]
  )

  const table = useReactTable({
    data: data?.items ?? [],
    columns,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    pageCount: data?.totalPages ?? 1,
  })

  return (
    <Card>
      <CardContent className="p-0">
        {isLoading ? (
          <div className="p-5">
            <LoadingState rows={8} />
          </div>
        ) : error ? (
          <div className="p-5">
            <ErrorState
              title="Unable to load transactions"
              message={error.message}
              onRetry={onRetry}
            />
          </div>
        ) : !data || data.items.length === 0 ? (
          <div className="p-5">
            <EmptyState
              title="No transactions found"
              description="No transactions matched your current search or filter criteria."
              action={
                onClearFilters && (
                  <Button variant="outline" size="sm" onClick={onClearFilters}>
                    Reset Filters
                  </Button>
                )
              }
            />
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[860px] text-left text-xs">
                <thead className="border-b border-[#E2E8E1] bg-[#F7F8F3]">
                  {table.getHeaderGroups().map((headerGroup) => (
                    <tr key={headerGroup.id}>
                      {headerGroup.headers.map((header) => (
                        <th
                          key={header.id}
                          className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-[#7B857D]"
                        >
                          {header.isPlaceholder
                            ? null
                            : flexRender(
                                header.column.columnDef.header,
                                header.getContext()
                              )}
                        </th>
                      ))}
                    </tr>
                  ))}
                </thead>
                <tbody
                  className={`divide-y divide-[#E2E8E1] transition-opacity ${
                    isFetching ? 'opacity-60' : 'opacity-100'
                  }`}
                >
                  {table.getRowModel().rows.map((row) => (
                    <tr
                      key={row.id}
                      onClick={() => onSelectTransaction(row.original)}
                      className="cursor-pointer transition-colors hover:bg-[#F7F8F3]"
                    >
                      {row.getVisibleCells().map((cell) => (
                        <td key={cell.id} className="px-4 py-3.5">
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext()
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8E1] px-4 py-3 text-xs text-[#7B857D]">
              <div className="flex items-center gap-2">
                <span>
                  Showing{' '}
                  <strong className="text-[#202923]">
                    {(page - 1) * pageSize + 1}
                  </strong>
                  –
                  <strong className="text-[#202923]">
                    {Math.min(page * pageSize, data.total)}
                  </strong>{' '}
                  of{' '}
                  <strong className="text-[#202923]">
                    {formatNumber(data.total)}
                  </strong>{' '}
                  transactions
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2">
                  <span>Rows:</span>
                  <Select
                    value={String(pageSize)}
                    onValueChange={(val) => onPageSizeChange(Number(val))}
                  >
                    <SelectTrigger
                      className="h-8 w-[72px] text-xs"
                      aria-label="Rows per page"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="10">10</SelectItem>
                      <SelectItem value="20">20</SelectItem>
                      <SelectItem value="50">50</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center gap-1.5">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onPageChange(page - 1)}
                    disabled={page <= 1}
                    aria-label="Previous page"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Prev
                  </Button>
                  <span className="px-2 font-medium text-[#202923]">
                    Page {page} of {data.totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onPageChange(page + 1)}
                    disabled={page >= data.totalPages}
                    aria-label="Next page"
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}
