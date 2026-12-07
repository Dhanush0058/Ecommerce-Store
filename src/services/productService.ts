import { API_ENDPOINTS, ENV } from '@/config/env'
import { getDemoProductAnalytics } from '@/services/demoData'
import { apiRequest } from '@/services/httpClient'
import type { ProductFilters, ProductPerformance } from '@/types/api'

export const productService = {
  async getAnalytics(
    filters: ProductFilters,
    signal?: AbortSignal
  ): Promise<ProductPerformance[]> {
    if (ENV.USE_DEMO_DATA) {
      await new Promise((r) => setTimeout(r, 180))
      if (signal?.aborted) {
        throw new DOMException('Aborted', 'AbortError')
      }
      return getDemoProductAnalytics(filters)
    }

    return apiRequest<ProductPerformance[]>(API_ENDPOINTS.products.list, {
      params: {
        datePreset: filters.datePreset,
        startDate: filters.startDate,
        endDate: filters.endDate,
        category: filters.category,
        search: filters.search,
      },
      signal,
    })
  },
}
