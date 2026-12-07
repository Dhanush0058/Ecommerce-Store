import { API_ENDPOINTS, ENV } from '@/config/env'
import {
  getDemoCustomerSummary,
  queryDemoCustomers,
} from '@/services/demoData'
import { apiRequest } from '@/services/httpClient'
import type {
  CustomerFilters,
  CustomerRecord,
  CustomerSummary,
  DateFilterParams,
  PaginatedResponse,
} from '@/types/api'

export const customerService = {
  async getSummary(
    filters: DateFilterParams,
    signal?: AbortSignal
  ): Promise<CustomerSummary> {
    if (ENV.USE_DEMO_DATA) {
      await new Promise((r) => setTimeout(r, 160))
      return getDemoCustomerSummary(
        filters.preset,
        filters.startDate,
        filters.endDate
      )
    }

    return apiRequest<CustomerSummary>(API_ENDPOINTS.customers.summary, {
      params: {
        preset: filters.preset,
        startDate: filters.startDate,
        endDate: filters.endDate,
      },
      signal,
    })
  },

  async list(
    filters: CustomerFilters,
    signal?: AbortSignal
  ): Promise<PaginatedResponse<CustomerRecord>> {
    if (ENV.USE_DEMO_DATA) {
      await new Promise((r) => setTimeout(r, 180))
      return queryDemoCustomers(filters)
    }

    return apiRequest<PaginatedResponse<CustomerRecord>>(
      API_ENDPOINTS.customers.list,
      {
        params: {
          datePreset: filters.datePreset,
          startDate: filters.startDate,
          endDate: filters.endDate,
          search: filters.search,
          segment: filters.segment,
          page: filters.page,
          pageSize: filters.pageSize,
        },
        signal,
      }
    )
  },
}
