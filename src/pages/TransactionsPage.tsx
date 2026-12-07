import * as React from 'react'
import { TransactionDetailsSheet } from '@/components/transactions/TransactionDetailsSheet'
import { TransactionFiltersBar } from '@/components/transactions/TransactionFiltersBar'
import { TransactionsTable } from '@/components/transactions/TransactionsTable'
import { useFilters } from '@/context/FilterContext'
import { useTransactions } from '@/hooks/useDashboardData'
import type { Transaction } from '@/types/api'

export default function TransactionsPage() {
  const { txFilters, updateTxFilters, clearAllFilters } = useFilters()
  const [selectedTx, setSelectedTx] = React.useState<Transaction | null>(null)

  const query = useTransactions(txFilters)

  return (
    <div className="space-y-5">
      <TransactionFiltersBar />

      <TransactionsTable
        data={query.data}
        isLoading={query.isLoading}
        isFetching={query.isFetching}
        error={query.error}
        onRetry={() => void query.refetch()}
        page={txFilters.page}
        pageSize={txFilters.pageSize}
        onPageChange={(page) => updateTxFilters({ page })}
        onPageSizeChange={(pageSize) =>
          updateTxFilters({ pageSize, page: 1 })
        }
        onSelectTransaction={setSelectedTx}
        onClearFilters={clearAllFilters}
      />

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
