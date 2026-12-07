/**
 * Provisional TypeScript contracts for Growth Ecommerce Store Global Admin Dashboard.
 * Designed to map cleanly to REST/JSON backend endpoints.
 */

export type DateRangePreset =
  | 'today'
  | 'yesterday'
  | 'last_7_days'
  | 'last_30_days'
  | 'last_90_days'
  | 'this_month'
  | 'previous_month'
  | 'custom'

export type TimeGrouping = 'daily' | 'weekly' | 'monthly'

export type PaymentStatus = 'success' | 'pending' | 'failed' | 'refunded'

export type PaymentMethod =
  | 'card'
  | 'paypal'
  | 'apple_pay'
  | 'bank_transfer'
  | 'klarna'

export type ProductCategory =
  | 'Organic skincare'
  | 'Cosmetics'
  | 'Hair care'
  | 'Wellness'
  | 'Personal care'

export type TransactionSortField = 'date' | 'amount'
export type SortOrder = 'asc' | 'desc'

export interface DateFilterParams {
  preset: DateRangePreset
  startDate?: string // YYYY-MM-DD
  endDate?: string // YYYY-MM-DD
}

export interface ApiErrorPayload {
  message: string
  code?: string
  status?: number
  details?: Record<string, string[]>
}

export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

export interface MetricWithChange {
  value: number
  previousValue?: number
  changePercent?: number | null
}

export interface OverviewMetrics {
  totalRevenue: MetricWithChange
  totalOrders: MetricWithChange
  averageOrderValue: MetricWithChange
  totalTransactions: MetricWithChange
  successfulPayments: MetricWithChange
  pendingPayments: MetricWithChange
  currency: string
}

export interface RevenueSeriesPoint {
  date: string
  label: string
  revenue: number
  orders: number
}

export interface OrdersSeriesPoint {
  date: string
  label: string
  total: number
  successful: number
  pending: number
  cancelled: number
}

export interface PaymentDistributionItem {
  status: PaymentStatus
  count: number
  amount: number
  percentage: number
}

export interface SalesAnalyticsMetrics {
  grossRevenue: MetricWithChange
  netRevenue: MetricWithChange
  totalOrders: MetricWithChange
  averageOrderValue: MetricWithChange
  refundAmount: MetricWithChange
  successfulTransactions: MetricWithChange
  currency: string
  revenueSeries: RevenueSeriesPoint[]
  ordersSeries: OrdersSeriesPoint[]
}

export interface Transaction {
  id: string
  orderId: string
  customerName: string
  customerEmail?: string
  productReference: string
  productCategory: ProductCategory
  date: string // ISO 8601
  amount: number
  currency: string
  paymentMethod: PaymentMethod
  status: PaymentStatus
  /** Non-sensitive masked summary (e.g., "Visa •••• 4242"), never full PAN/CVV */
  paymentSummary?: string
  gatewayReference?: string
  billingCountry?: string
  notes?: string
}

export interface TransactionFilters {
  datePreset: DateRangePreset
  startDate?: string
  endDate?: string
  status?: PaymentStatus | 'all'
  paymentMethod?: PaymentMethod | 'all'
  minAmount?: number
  maxAmount?: number
  search?: string // matches transactionId, customer, or orderId
  category?: ProductCategory | 'all'
  sortBy: TransactionSortField
  sortOrder: SortOrder
  page: number
  pageSize: number
}

export interface ProductPerformance {
  id: string
  sku: string
  name: string
  category: ProductCategory
  imageUrl: string
  unitsSold: number
  revenue: number
  orderCount: number
  stockQuantity?: number
  trendPercent?: number | null
}

export interface ProductFilters {
  datePreset: DateRangePreset
  startDate?: string
  endDate?: string
  category?: ProductCategory | 'all'
  search?: string
}

export interface CustomerSummary {
  totalCustomers: MetricWithChange
  newCustomers: MetricWithChange
  returningCustomers: MetricWithChange
  averageCustomerSpend: MetricWithChange
}

export interface CustomerRecord {
  id: string
  name: string
  email: string
  country: string
  orderCount: number
  totalSpent: number
  currency: string
  lastOrderDate: string
  segment: 'new' | 'returning' | 'vip'
}

export interface CustomerFilters {
  datePreset: DateRangePreset
  startDate?: string
  endDate?: string
  search?: string
  segment?: 'all' | 'new' | 'returning' | 'vip'
  page: number
  pageSize: number
}

export type ReportType =
  | 'sales'
  | 'transactions'
  | 'payment_status'
  | 'products'
  | 'customers'

export type ReportExportFormat = 'csv'

export interface ReportExportParams {
  reportType: ReportType
  format: ReportExportFormat
  datePreset: DateRangePreset
  startDate?: string
  endDate?: string
  status?: PaymentStatus | 'all'
  paymentMethod?: PaymentMethod | 'all'
  category?: ProductCategory | 'all'
}

export interface AdminUser {
  id: string
  name: string
  email: string
  role: 'Super Admin' | 'Finance Admin' | 'Operations Manager'
  avatarInitials: string
}

export interface AuthSession {
  user: AdminUser
  token: string
}

export interface AuthLoginPayload {
  email: string
  password: string
}
