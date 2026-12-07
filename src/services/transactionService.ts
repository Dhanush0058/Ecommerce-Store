import { API_ENDPOINTS, ENV } from '@/config/env'
import { DEMO_TRANSACTIONS, queryDemoTransactions } from '@/services/demoData'
import { apiRequest } from '@/services/httpClient'
import type {
  PaginatedResponse,
  Transaction,
  TransactionFilters,
} from '@/types/api'

export const transactionService = {
  async list(
    filters: TransactionFilters,
    signal?: AbortSignal
  ): Promise<PaginatedResponse<Transaction>> {
    if (ENV.USE_DEMO_DATA) {
      await new Promise((r) => setTimeout(r, 180))
      if (signal?.aborted) {
        throw new DOMException('Aborted', 'AbortError')
      }
      return queryDemoTransactions(filters)
    }

    return apiRequest<PaginatedResponse<Transaction>>(
      API_ENDPOINTS.transactions.list,
      {
        params: {
          datePreset: filters.datePreset,
          startDate: filters.startDate,
          endDate: filters.endDate,
          status: filters.status,
          paymentMethod: filters.paymentMethod,
          minAmount: filters.minAmount,
          maxAmount: filters.maxAmount,
          search: filters.search,
          category: filters.category,
          sortBy: filters.sortBy,
          sortOrder: filters.sortOrder,
          page: filters.page,
          pageSize: filters.pageSize,
        },
        signal,
      }
    )
  },

  async getById(id: string, signal?: AbortSignal): Promise<Transaction> {
    if (ENV.USE_DEMO_DATA) {
      await new Promise((r) => setTimeout(r, 120))
      const found = DEMO_TRANSACTIONS.find((t) => t.id === id)
      if (!found) {
        throw new Error(`Transaction ${id} not found`)
      }
      return found
    }

    return apiRequest<Transaction>(API_ENDPOINTS.transactions.detail(id), {
      signal,
    })
  },
}
