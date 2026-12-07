import { API_ENDPOINTS, ENV } from '@/config/env'
import {
  getDemoOrdersSeries,
  getDemoOverviewMetrics,
  getDemoPaymentDistribution,
  getDemoRevenueSeries,
  getDemoSalesAnalytics,
} from '@/services/demoData'
import { apiRequest } from '@/services/httpClient'
import type {
  DateFilterParams,
  OrdersSeriesPoint,
  OverviewMetrics,
  PaymentDistributionItem,
  RevenueSeriesPoint,
  SalesAnalyticsMetrics,
  TimeGrouping,
} from '@/types/api'

function delay(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('Aborted', 'AbortError'))
      return
    }
    const timer = setTimeout(resolve, ms)
    signal?.addEventListener(
      'abort',
      () => {
        clearTimeout(timer)
        reject(new DOMException('Aborted', 'AbortError'))
      },
      { once: true }
    )
  })
}

export const analyticsService = {
  async getOverview(
    filters: DateFilterParams,
    signal?: AbortSignal
  ): Promise<OverviewMetrics> {
    if (ENV.USE_DEMO_DATA) {
      await delay(180, signal)
      return getDemoOverviewMetrics(
        filters.preset,
        filters.startDate,
        filters.endDate
      )
    }

    return apiRequest<OverviewMetrics>(API_ENDPOINTS.analytics.overview, {
      params: {
        preset: filters.preset,
        startDate: filters.startDate,
        endDate: filters.endDate,
      },
      signal,
    })
  },

  async getRevenueSeries(
    filters: DateFilterParams & { grouping: TimeGrouping },
    signal?: AbortSignal
  ): Promise<RevenueSeriesPoint[]> {
    if (ENV.USE_DEMO_DATA) {
      await delay(180, signal)
      return getDemoRevenueSeries(
        filters.preset,
        filters.grouping,
        filters.startDate,
        filters.endDate
      )
    }

    return apiRequest<RevenueSeriesPoint[]>(API_ENDPOINTS.analytics.revenue, {
      params: {
        preset: filters.preset,
        grouping: filters.grouping,
        startDate: filters.startDate,
        endDate: filters.endDate,
      },
      signal,
    })
  },

  async getOrdersSeries(
    filters: DateFilterParams & { grouping: TimeGrouping },
    signal?: AbortSignal
  ): Promise<OrdersSeriesPoint[]> {
    if (ENV.USE_DEMO_DATA) {
      await delay(180, signal)
      return getDemoOrdersSeries(
        filters.preset,
        filters.grouping,
        filters.startDate,
        filters.endDate
      )
    }

    return apiRequest<OrdersSeriesPoint[]>(API_ENDPOINTS.analytics.orders, {
      params: {
        preset: filters.preset,
        grouping: filters.grouping,
        startDate: filters.startDate,
        endDate: filters.endDate,
      },
      signal,
    })
  },

  async getPaymentDistribution(
    filters: DateFilterParams,
    signal?: AbortSignal
  ): Promise<PaymentDistributionItem[]> {
    if (ENV.USE_DEMO_DATA) {
      await delay(160, signal)
      return getDemoPaymentDistribution(
        filters.preset,
        filters.startDate,
        filters.endDate
      )
    }

    return apiRequest<PaymentDistributionItem[]>(
      API_ENDPOINTS.analytics.paymentDistribution,
      {
        params: {
          preset: filters.preset,
          startDate: filters.startDate,
          endDate: filters.endDate,
        },
        signal,
      }
    )
  },

  async getSalesAnalytics(
    filters: DateFilterParams & { grouping: TimeGrouping },
    signal?: AbortSignal
  ): Promise<SalesAnalyticsMetrics> {
    if (ENV.USE_DEMO_DATA) {
      await delay(200, signal)
      return getDemoSalesAnalytics(
        filters.preset,
        filters.grouping,
        filters.startDate,
        filters.endDate
      )
    }

    return apiRequest<SalesAnalyticsMetrics>(API_ENDPOINTS.analytics.sales, {
      params: {
        preset: filters.preset,
        grouping: filters.grouping,
        startDate: filters.startDate,
        endDate: filters.endDate,
      },
      signal,
    })
  },
}
