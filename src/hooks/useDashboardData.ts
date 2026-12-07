import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { analyticsService } from '@/services/analyticsService'
import { customerService } from '@/services/customerService'
import { productService } from '@/services/productService'
import { transactionService } from '@/services/transactionService'
import type {
  CustomerFilters,
  DateFilterParams,
  ProductFilters,
  TimeGrouping,
  TransactionFilters,
} from '@/types/api'

export function useOverviewMetrics(filters: DateFilterParams) {
  return useQuery({
    queryKey: ['analytics', 'overview', filters],
    queryFn: ({ signal }) => analyticsService.getOverview(filters, signal),
  })
}

export function useRevenueSeries(
  filters: DateFilterParams & { grouping: TimeGrouping }
) {
  return useQuery({
    queryKey: ['analytics', 'revenue', filters],
    queryFn: ({ signal }) => analyticsService.getRevenueSeries(filters, signal),
  })
}

export function useOrdersSeries(
  filters: DateFilterParams & { grouping: TimeGrouping }
) {
  return useQuery({
    queryKey: ['analytics', 'orders', filters],
    queryFn: ({ signal }) => analyticsService.getOrdersSeries(filters, signal),
  })
}

export function usePaymentDistribution(filters: DateFilterParams) {
  return useQuery({
    queryKey: ['analytics', 'payment-distribution', filters],
    queryFn: ({ signal }) =>
      analyticsService.getPaymentDistribution(filters, signal),
  })
}

export function useSalesAnalytics(
  filters: DateFilterParams & { grouping: TimeGrouping }
) {
  return useQuery({
    queryKey: ['analytics', 'sales', filters],
    queryFn: ({ signal }) => analyticsService.getSalesAnalytics(filters, signal),
  })
}

export function useTransactions(filters: TransactionFilters) {
  return useQuery({
    queryKey: ['transactions', filters],
    queryFn: ({ signal }) => transactionService.list(filters, signal),
    placeholderData: keepPreviousData,
  })
}

export function useProductAnalytics(filters: ProductFilters) {
  return useQuery({
    queryKey: ['products', 'analytics', filters],
    queryFn: ({ signal }) => productService.getAnalytics(filters, signal),
  })
}

export function useCustomerSummary(filters: DateFilterParams) {
  return useQuery({
    queryKey: ['customers', 'summary', filters],
    queryFn: ({ signal }) => customerService.getSummary(filters, signal),
  })
}

export function useCustomersList(filters: CustomerFilters) {
  return useQuery({
    queryKey: ['customers', 'list', filters],
    queryFn: ({ signal }) => customerService.list(filters, signal),
    placeholderData: keepPreviousData,
  })
}
