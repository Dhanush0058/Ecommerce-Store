import { format } from 'date-fns'
import { API_ENDPOINTS, ENV } from '@/config/env'
import { downloadCsvFile } from '@/lib/utils'
import {
  getDemoPaymentDistribution,
  getDemoProductAnalytics,
  getDemoSalesAnalytics,
  queryDemoCustomers,
  queryDemoTransactions,
} from '@/services/demoData'
import { buildQueryString, getAuthToken } from '@/services/httpClient'
import type { ReportExportParams } from '@/types/api'

export const reportService = {
  async exportReport(params: ReportExportParams): Promise<{ rowCount: number }> {
    const stamp = format(new Date(), 'yyyy-MM-dd-HHmm')
    const filename = `growth-ecom-${params.reportType}-${stamp}.csv`

    if (ENV.USE_DEMO_DATA) {
      if (params.reportType === 'transactions') {
        const res = queryDemoTransactions({
          datePreset: params.datePreset,
          startDate: params.startDate,
          endDate: params.endDate,
          status: params.status ?? 'all',
          paymentMethod: params.paymentMethod ?? 'all',
          category: params.category ?? 'all',
          sortBy: 'date',
          sortOrder: 'desc',
          page: 1,
          pageSize: 1000,
        })
        downloadCsvFile(
          filename,
          [
            'Transaction ID',
            'Order ID',
            'Customer Name',
            'Customer Email',
            'Product Reference',
            'Category',
            'Date (ISO)',
            'Amount',
            'Currency',
            'Payment Method',
            'Status',
            'Country',
          ],
          res.items.map((t) => [
            t.id,
            t.orderId,
            t.customerName,
            t.customerEmail ?? '',
            t.productReference,
            t.productCategory,
            t.date,
            t.amount.toFixed(2),
            t.currency,
            t.paymentMethod,
            t.status,
            t.billingCountry ?? '',
          ])
        )
        return { rowCount: res.items.length }
      }

      if (params.reportType === 'sales') {
        const sales = getDemoSalesAnalytics(
          params.datePreset,
          'daily',
          params.startDate,
          params.endDate
        )
        downloadCsvFile(
          filename,
          ['Date', 'Label', 'Revenue (USD)', 'Orders'],
          sales.revenueSeries.map((r) => [
            r.date,
            r.label,
            r.revenue.toFixed(2),
            r.orders,
          ])
        )
        return { rowCount: sales.revenueSeries.length }
      }

      if (params.reportType === 'payment_status') {
        const dist = getDemoPaymentDistribution(
          params.datePreset,
          params.startDate,
          params.endDate
        )
        downloadCsvFile(
          filename,
          ['Payment Status', 'Transaction Count', 'Total Amount (USD)', 'Share (%)'],
          dist.map((d) => [d.status, d.count, d.amount.toFixed(2), d.percentage])
        )
        return { rowCount: dist.length }
      }

      if (params.reportType === 'products') {
        const products = getDemoProductAnalytics({
          datePreset: params.datePreset,
          startDate: params.startDate,
          endDate: params.endDate,
          category: params.category ?? 'all',
        })
        downloadCsvFile(
          filename,
          ['SKU', 'Product Name', 'Category', 'Units Sold', 'Orders', 'Revenue (USD)', 'Stock'],
          products.map((p) => [
            p.sku,
            p.name,
            p.category,
            p.unitsSold,
            p.orderCount,
            p.revenue.toFixed(2),
            p.stockQuantity ?? '',
          ])
        )
        return { rowCount: products.length }
      }

      const customers = queryDemoCustomers({
        datePreset: params.datePreset,
        startDate: params.startDate,
        endDate: params.endDate,
        page: 1,
        pageSize: 1000,
      })
      downloadCsvFile(
        filename,
        ['Customer ID', 'Name', 'Email', 'Country', 'Segment', 'Orders', 'Total Spent (USD)', 'Last Order'],
        customers.items.map((c) => [
          c.id,
          c.name,
          c.email,
          c.country,
          c.segment,
          c.orderCount,
          c.totalSpent.toFixed(2),
          c.lastOrderDate,
        ])
      )
      return { rowCount: customers.items.length }
    }

    const qs = buildQueryString({
      reportType: params.reportType,
      format: params.format,
      datePreset: params.datePreset,
      startDate: params.startDate,
      endDate: params.endDate,
      status: params.status,
      paymentMethod: params.paymentMethod,
      category: params.category,
    })

    const token = getAuthToken()
    const response = await fetch(
      `${ENV.API_BASE_URL}${API_ENDPOINTS.reports.export}${qs}`,
      {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      }
    )

    if (!response.ok) {
      throw new Error(`Export failed with status ${response.status}`)
    }

    const blob = await response.blob()
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', filename)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
    return { rowCount: -1 }
  },
}
