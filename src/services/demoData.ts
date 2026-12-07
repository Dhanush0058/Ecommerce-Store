import {
  endOfDay,
  endOfMonth,
  format,
  isWithinInterval,
  parseISO,
  startOfDay,
  startOfMonth,
  startOfWeek,
  subDays,
  subMonths,
} from 'date-fns'
import type {
  AdminUser,
  CustomerFilters,
  CustomerRecord,
  CustomerSummary,
  DateRangePreset,
  OrdersSeriesPoint,
  OverviewMetrics,
  PaginatedResponse,
  PaymentDistributionItem,
  PaymentMethod,
  PaymentStatus,
  ProductCategory,
  ProductFilters,
  ProductPerformance,
  RevenueSeriesPoint,
  SalesAnalyticsMetrics,
  TimeGrouping,
  Transaction,
  TransactionFilters,
} from '@/types/api'

export const DEMO_ADMIN_USER: AdminUser = {
  id: 'adm-01',
  name: 'Elena Vance',
  email: 'elena.vance@growthecomglobal.com',
  role: 'Super Admin',
  avatarInitials: 'EV',
}

interface DemoCatalogItem {
  id: string
  sku: string
  name: string
  category: ProductCategory
  unitPrice: number
  stockQuantity: number
  imageUrl: string
}

const DEMO_CATALOG: DemoCatalogItem[] = [
  {
    id: 'prod-101',
    sku: 'GES-SKN-001',
    name: 'Botanical Rosehip Facial Oil',
    category: 'Organic skincare',
    unitPrice: 64.0,
    stockQuantity: 142,
    imageUrl:
      'https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?auto=format&fit=crop&w=160&q=80',
  },
  {
    id: 'prod-102',
    sku: 'GES-SKN-002',
    name: 'Matcha & Ceramide Barrier Cream',
    category: 'Organic skincare',
    unitPrice: 52.0,
    stockQuantity: 88,
    imageUrl:
      'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=160&q=80',
  },
  {
    id: 'prod-103',
    sku: 'GES-SKN-003',
    name: 'Bakuchiol Night Renewal Serum',
    category: 'Organic skincare',
    unitPrice: 78.0,
    stockQuantity: 31,
    imageUrl:
      'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=160&q=80',
  },
  {
    id: 'prod-104',
    sku: 'GES-COS-004',
    name: 'Mineral Dew Cheek & Lip Tint',
    category: 'Cosmetics',
    unitPrice: 38.0,
    stockQuantity: 215,
    imageUrl:
      'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=160&q=80',
  },
  {
    id: 'prod-105',
    sku: 'GES-WEL-005',
    name: 'Hemp & Lavender Sleep Balm',
    category: 'Wellness',
    unitPrice: 44.0,
    stockQuantity: 64,
    imageUrl:
      'https://images.unsplash.com/photo-1600857062241-98e5dba7f214?auto=format&fit=crop&w=160&q=80',
  },
  {
    id: 'prod-106',
    sku: 'GES-HAR-006',
    name: 'Rosemary & Argan Scalp Elixir',
    category: 'Hair care',
    unitPrice: 46.0,
    stockQuantity: 119,
    imageUrl:
      'https://images.unsplash.com/photo-1526947425960-945c6e72858f?auto=format&fit=crop&w=160&q=80',
  },
  {
    id: 'prod-107',
    sku: 'GES-PER-007',
    name: 'Sea Kelp Mineral Body Cleanser',
    category: 'Personal care',
    unitPrice: 32.0,
    stockQuantity: 174,
    imageUrl:
      'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=160&q=80',
  },
  {
    id: 'prod-108',
    sku: 'GES-WEL-008',
    name: 'Adaptogenic Ashwagandha Tonic',
    category: 'Wellness',
    unitPrice: 58.0,
    stockQuantity: 47,
    imageUrl:
      'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=160&q=80',
  },
]

const DEMO_CUSTOMERS_POOL = [
  { name: 'Clara Lindqvist', email: 'clara.lindqvist@nordicmail.se', country: 'Sweden' },
  { name: 'Maya Patel', email: 'maya.patel@greenleaf.co.uk', country: 'United Kingdom' },
  { name: 'Julian Mercer', email: 'j.mercer@pacificwell.us', country: 'United States' },
  { name: 'Sofia Rossi', email: 'sofia.rossi@botanica.it', country: 'Italy' },
  { name: 'Liam O’Connor', email: 'liam.oconnor@dublin.ie', country: 'Ireland' },
  { name: 'Hana Takahashi', email: 'hana.t@kyotocare.jp', country: 'Japan' },
  { name: 'Amélie Laurent', email: 'amelie.laurent@atelierbio.fr', country: 'France' },
  { name: 'Noah Zimmermann', email: 'noah.z@alpenhaus.de', country: 'Germany' },
  { name: 'Chloe Tremblay', email: 'chloe.tremblay@montreal.ca', country: 'Canada' },
  { name: 'Ava Kensington', email: 'ava.k@sydneypure.au', country: 'Australia' },
  { name: 'Mateo Silva', email: 'mateo.silva@solaris.es', country: 'Spain' },
  { name: 'Freja Nielsen', email: 'freja.n@cphstudio.dk', country: 'Denmark' },
]

const PAYMENT_METHODS: PaymentMethod[] = [
  'card',
  'paypal',
  'apple_pay',
  'klarna',
  'bank_transfer',
]

const PAYMENT_SUMMARIES: Record<PaymentMethod, string[]> = {
  card: ['Visa •••• 4242', 'Mastercard •••• 8819', 'Amex •••• 1004'],
  paypal: ['PayPal Express'],
  apple_pay: ['Apple Pay (Device Token)'],
  klarna: ['Klarna Pay in 3'],
  bank_transfer: ['SEPA Instant •••• 9120'],
}

// Deterministic pseudo-random generator for reproducible demo data
function seeded(index: number): number {
  const x = Math.sin(index * 9301 + 49297) * 233280
  return x - Math.floor(x)
}

function buildDemoTransactions(): Transaction[] {
  const now = new Date()
  const list: Transaction[] = []

  // Generate 135 realistic transactions over the last 90 days
  for (let i = 0; i < 135; i++) {
    const r1 = seeded(i + 1)
    const r2 = seeded(i + 101)
    const r3 = seeded(i + 202)
    const r4 = seeded(i + 303)

    // Bias slightly toward recent days so Today / Last 7 Days have good activity
    const daysAgo = i < 6 ? 0 : i < 14 ? 1 : Math.floor(Math.pow(r1, 1.35) * 89)
    const hoursAgo = Math.floor(r2 * 18)
    const minsAgo = Math.floor(r3 * 59)

    const txDate = new Date(subDays(now, daysAgo))
    txDate.setHours(Math.max(8, 22 - hoursAgo), minsAgo, 0, 0)

    const product = DEMO_CATALOG[i % DEMO_CATALOG.length]
    const customer = DEMO_CUSTOMERS_POOL[i % DEMO_CUSTOMERS_POOL.length]
    const quantity = 1 + Math.floor(r4 * 3)
    const amount = Number((product.unitPrice * quantity + (r2 > 0.7 ? 12 : 0)).toFixed(2))

    const method = PAYMENT_METHODS[Math.floor(r3 * PAYMENT_METHODS.length)]
    const summaryOptions = PAYMENT_SUMMARIES[method]
    const paymentSummary =
      summaryOptions[Math.floor(r4 * summaryOptions.length)]

    let status: PaymentStatus = 'success'
    if (r2 > 0.93) status = 'refunded'
    else if (r2 > 0.87) status = 'failed'
    else if (r2 > 0.78) status = 'pending'

    const txNum = 90450 + i
    const ordNum = 48120 + i

    list.push({
      id: `TXN-${txNum}`,
      orderId: `ORD-${ordNum}`,
      customerName: customer.name,
      customerEmail: customer.email,
      productReference: `${product.name}${quantity > 1 ? ` ×${quantity}` : ''}`,
      productCategory: product.category,
      date: txDate.toISOString(),
      amount,
      currency: 'USD',
      paymentMethod: method,
      status,
      paymentSummary,
      gatewayReference: `gw_${(100000 + i * 73).toString(36)}`,
      billingCountry: customer.country,
      notes:
        status === 'refunded'
          ? 'Customer requested partial/full return within 14-day botanical guarantee.'
          : status === 'failed'
            ? '3DS authentication expired before completion.'
            : undefined,
    })
  }

  return list.sort((a, b) => b.date.localeCompare(a.date))
}

export const DEMO_TRANSACTIONS: Transaction[] = buildDemoTransactions()

export function resolveDateBounds(
  preset: DateRangePreset,
  startDate?: string,
  endDate?: string
): { start: Date; end: Date } {
  const now = new Date()
  switch (preset) {
    case 'today':
      return { start: startOfDay(now), end: endOfDay(now) }
    case 'yesterday': {
      const y = subDays(now, 1)
      return { start: startOfDay(y), end: endOfDay(y) }
    }
    case 'last_7_days':
      return { start: startOfDay(subDays(now, 6)), end: endOfDay(now) }
    case 'last_30_days':
      return { start: startOfDay(subDays(now, 29)), end: endOfDay(now) }
    case 'last_90_days':
      return { start: startOfDay(subDays(now, 89)), end: endOfDay(now) }
    case 'this_month':
      return { start: startOfMonth(now), end: endOfDay(now) }
    case 'previous_month': {
      const prev = subMonths(now, 1)
      return { start: startOfMonth(prev), end: endOfMonth(prev) }
    }
    case 'custom': {
      const s = startDate ? startOfDay(parseISO(startDate)) : startOfDay(subDays(now, 29))
      const e = endDate ? endOfDay(parseISO(endDate)) : endOfDay(now)
      return s <= e ? { start: s, end: e } : { start: e, end: s }
    }
  }
}

function filterTransactionsInPeriod(
  preset: DateRangePreset,
  startDate?: string,
  endDate?: string
): Transaction[] {
  const { start, end } = resolveDateBounds(preset, startDate, endDate)
  return DEMO_TRANSACTIONS.filter((t) =>
    isWithinInterval(parseISO(t.date), { start, end })
  )
}

function computePreviousPeriodComparison(
  preset: DateRangePreset,
  startDate?: string,
  endDate?: string
): Transaction[] {
  const { start, end } = resolveDateBounds(preset, startDate, endDate)
  const durationMs = end.getTime() - start.getTime()
  const prevEnd = new Date(start.getTime() - 1)
  const prevStart = new Date(prevEnd.getTime() - durationMs)
  return DEMO_TRANSACTIONS.filter((t) =>
    isWithinInterval(parseISO(t.date), { start: prevStart, end: prevEnd })
  )
}

function pctChange(current: number, previous: number): number | null {
  if (previous === 0) return null
  return Number((((current - previous) / previous) * 100).toFixed(1))
}

export function getDemoOverviewMetrics(
  preset: DateRangePreset,
  startDate?: string,
  endDate?: string
): OverviewMetrics {
  const current = filterTransactionsInPeriod(preset, startDate, endDate)
  const previous = computePreviousPeriodComparison(preset, startDate, endDate)

  const sumSuccess = (txs: Transaction[]) =>
    txs
      .filter((t) => t.status === 'success')
      .reduce((acc, t) => acc + t.amount, 0)

  const rev = sumSuccess(current)
  const prevRev = sumSuccess(previous)

  const orders = current.filter((t) => t.status !== 'failed').length
  const prevOrders = previous.filter((t) => t.status !== 'failed').length

  const aov = orders > 0 ? rev / orders : 0
  const prevAov = prevOrders > 0 ? prevRev / prevOrders : 0

  const totalTx = current.length
  const prevTotalTx = previous.length

  const successCount = current.filter((t) => t.status === 'success').length
  const prevSuccessCount = previous.filter((t) => t.status === 'success').length

  const pendingCount = current.filter((t) => t.status === 'pending').length
  const prevPendingCount = previous.filter((t) => t.status === 'pending').length

  return {
    totalRevenue: {
      value: Number(rev.toFixed(2)),
      previousValue: Number(prevRev.toFixed(2)),
      changePercent: pctChange(rev, prevRev),
    },
    totalOrders: {
      value: orders,
      previousValue: prevOrders,
      changePercent: pctChange(orders, prevOrders),
    },
    averageOrderValue: {
      value: Number(aov.toFixed(2)),
      previousValue: Number(prevAov.toFixed(2)),
      changePercent: pctChange(aov, prevAov),
    },
    totalTransactions: {
      value: totalTx,
      previousValue: prevTotalTx,
      changePercent: pctChange(totalTx, prevTotalTx),
    },
    successfulPayments: {
      value: successCount,
      previousValue: prevSuccessCount,
      changePercent: pctChange(successCount, prevSuccessCount),
    },
    pendingPayments: {
      value: pendingCount,
      previousValue: prevPendingCount,
      changePercent: pctChange(pendingCount, prevPendingCount),
    },
    currency: 'USD',
  }
}

function bucketKey(dateIso: string, grouping: TimeGrouping): { key: string; label: string } {
  const d = parseISO(dateIso)
  if (grouping === 'monthly') {
    return { key: format(d, 'yyyy-MM'), label: format(d, 'MMM yyyy') }
  }
  if (grouping === 'weekly') {
    const w = startOfWeek(d, { weekStartsOn: 1 })
    return { key: format(w, 'yyyy-MM-dd'), label: `Wk ${format(w, 'MMM d')}` }
  }
  return { key: format(d, 'yyyy-MM-dd'), label: format(d, 'MMM d') }
}

export function getDemoRevenueSeries(
  preset: DateRangePreset,
  grouping: TimeGrouping,
  startDate?: string,
  endDate?: string
): RevenueSeriesPoint[] {
  const txs = filterTransactionsInPeriod(preset, startDate, endDate)
  const map = new Map<string, RevenueSeriesPoint>()

  txs.forEach((t) => {
    const { key, label } = bucketKey(t.date, grouping)
    const existing = map.get(key) ?? {
      date: key,
      label,
      revenue: 0,
      orders: 0,
    }
    if (t.status === 'success') {
      existing.revenue = Number((existing.revenue + t.amount).toFixed(2))
    }
    if (t.status !== 'failed') {
      existing.orders += 1
    }
    map.set(key, existing)
  })

  return Array.from(map.values()).sort((a, b) => a.date.localeCompare(b.date))
}

export function getDemoOrdersSeries(
  preset: DateRangePreset,
  grouping: TimeGrouping,
  startDate?: string,
  endDate?: string
): OrdersSeriesPoint[] {
  const txs = filterTransactionsInPeriod(preset, startDate, endDate)
  const map = new Map<string, OrdersSeriesPoint>()

  txs.forEach((t) => {
    const { key, label } = bucketKey(t.date, grouping)
    const existing = map.get(key) ?? {
      date: key,
      label,
      total: 0,
      successful: 0,
      pending: 0,
      cancelled: 0,
    }
    existing.total += 1
    if (t.status === 'success') existing.successful += 1
    else if (t.status === 'pending') existing.pending += 1
    else existing.cancelled += 1
    map.set(key, existing)
  })

  return Array.from(map.values()).sort((a, b) => a.date.localeCompare(b.date))
}

export function getDemoPaymentDistribution(
  preset: DateRangePreset,
  startDate?: string,
  endDate?: string
): PaymentDistributionItem[] {
  const txs = filterTransactionsInPeriod(preset, startDate, endDate)
  const total = txs.length || 1
  const statuses: PaymentStatus[] = ['success', 'pending', 'failed', 'refunded']

  return statuses.map((status) => {
    const matching = txs.filter((t) => t.status === status)
    const amount = matching.reduce((acc, t) => acc + t.amount, 0)
    return {
      status,
      count: matching.length,
      amount: Number(amount.toFixed(2)),
      percentage: Number(((matching.length / total) * 100).toFixed(1)),
    }
  })
}

export function getDemoSalesAnalytics(
  preset: DateRangePreset,
  grouping: TimeGrouping,
  startDate?: string,
  endDate?: string
): SalesAnalyticsMetrics {
  const current = filterTransactionsInPeriod(preset, startDate, endDate)
  const previous = computePreviousPeriodComparison(preset, startDate, endDate)

  const gross = current
    .filter((t) => t.status === 'success' || t.status === 'refunded')
    .reduce((acc, t) => acc + t.amount, 0)
  const prevGross = previous
    .filter((t) => t.status === 'success' || t.status === 'refunded')
    .reduce((acc, t) => acc + t.amount, 0)

  const refunds = current
    .filter((t) => t.status === 'refunded')
    .reduce((acc, t) => acc + t.amount, 0)
  const prevRefunds = previous
    .filter((t) => t.status === 'refunded')
    .reduce((acc, t) => acc + t.amount, 0)

  const net = gross - refunds
  const prevNet = prevGross - prevRefunds

  const orders = current.filter((t) => t.status !== 'failed').length
  const prevOrders = previous.filter((t) => t.status !== 'failed').length

  const aov = orders > 0 ? net / orders : 0
  const prevAov = prevOrders > 0 ? prevNet / prevOrders : 0

  const successTx = current.filter((t) => t.status === 'success').length
  const prevSuccessTx = previous.filter((t) => t.status === 'success').length

  return {
    grossRevenue: {
      value: Number(gross.toFixed(2)),
      changePercent: pctChange(gross, prevGross),
    },
    netRevenue: {
      value: Number(net.toFixed(2)),
      changePercent: pctChange(net, prevNet),
    },
    totalOrders: {
      value: orders,
      changePercent: pctChange(orders, prevOrders),
    },
    averageOrderValue: {
      value: Number(aov.toFixed(2)),
      changePercent: pctChange(aov, prevAov),
    },
    refundAmount: {
      value: Number(refunds.toFixed(2)),
      changePercent: pctChange(refunds, prevRefunds),
    },
    successfulTransactions: {
      value: successTx,
      changePercent: pctChange(successTx, prevSuccessTx),
    },
    currency: 'USD',
    revenueSeries: getDemoRevenueSeries(preset, grouping, startDate, endDate),
    ordersSeries: getDemoOrdersSeries(preset, grouping, startDate, endDate),
  }
}

export function queryDemoTransactions(
  filters: TransactionFilters
): PaginatedResponse<Transaction> {
  let result = filterTransactionsInPeriod(
    filters.datePreset,
    filters.startDate,
    filters.endDate
  )

  if (filters.status && filters.status !== 'all') {
    result = result.filter((t) => t.status === filters.status)
  }

  if (filters.paymentMethod && filters.paymentMethod !== 'all') {
    result = result.filter((t) => t.paymentMethod === filters.paymentMethod)
  }

  if (filters.category && filters.category !== 'all') {
    result = result.filter((t) => t.productCategory === filters.category)
  }

  if (filters.minAmount !== undefined && !Number.isNaN(filters.minAmount)) {
    result = result.filter((t) => t.amount >= filters.minAmount!)
  }

  if (filters.maxAmount !== undefined && !Number.isNaN(filters.maxAmount)) {
    result = result.filter((t) => t.amount <= filters.maxAmount!)
  }

  if (filters.search && filters.search.trim()) {
    const q = filters.search.trim().toLowerCase()
    result = result.filter(
      (t) =>
        t.id.toLowerCase().includes(q) ||
        t.orderId.toLowerCase().includes(q) ||
        t.customerName.toLowerCase().includes(q) ||
        (t.customerEmail?.toLowerCase().includes(q) ?? false) ||
        t.productReference.toLowerCase().includes(q)
    )
  }

  result = [...result].sort((a, b) => {
    const dir = filters.sortOrder === 'asc' ? 1 : -1
    if (filters.sortBy === 'amount') {
      return (a.amount - b.amount) * dir
    }
    return a.date.localeCompare(b.date) * dir
  })

  const total = result.length
  const totalPages = Math.max(1, Math.ceil(total / filters.pageSize))
  const safePage = Math.min(Math.max(1, filters.page), totalPages)
  const startIdx = (safePage - 1) * filters.pageSize
  const items = result.slice(startIdx, startIdx + filters.pageSize)

  return {
    items,
    total,
    page: safePage,
    pageSize: filters.pageSize,
    totalPages,
  }
}

export function getDemoProductAnalytics(
  filters: ProductFilters
): ProductPerformance[] {
  const txs = filterTransactionsInPeriod(
    filters.datePreset,
    filters.startDate,
    filters.endDate
  )

  const products = DEMO_CATALOG.map((item) => {
    const matching = txs.filter(
      (t) =>
        t.productReference.startsWith(item.name) && t.status !== 'failed'
    )
    const unitsSold = matching.reduce((acc, t) => {
      const match = t.productReference.match(/×(\d+)$/)
      return acc + (match ? Number(match[1]) : 1)
    }, 0)
    const revenue = matching
      .filter((t) => t.status === 'success')
      .reduce((acc, t) => acc + t.amount, 0)

    return {
      id: item.id,
      sku: item.sku,
      name: item.name,
      category: item.category,
      imageUrl: item.imageUrl,
      unitsSold,
      revenue: Number(revenue.toFixed(2)),
      orderCount: matching.length,
      stockQuantity: item.stockQuantity,
      trendPercent: unitsSold > 0 ? Number((6 + seeded(unitsSold) * 14).toFixed(1)) : 0,
    }
  })

  let filtered = products
  if (filters.category && filters.category !== 'all') {
    filtered = filtered.filter((p) => p.category === filters.category)
  }
  if (filters.search && filters.search.trim()) {
    const q = filters.search.trim().toLowerCase()
    filtered = filtered.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    )
  }

  return filtered.sort((a, b) => b.revenue - a.revenue)
}

export function getDemoCustomerSummary(
  preset: DateRangePreset,
  startDate?: string,
  endDate?: string
): CustomerSummary {
  const txs = filterTransactionsInPeriod(preset, startDate, endDate)
  const uniqueEmails = new Set(txs.map((t) => t.customerEmail))
  const totalSpend = txs
    .filter((t) => t.status === 'success')
    .reduce((acc, t) => acc + t.amount, 0)

  const totalCount = uniqueEmails.size
  const newCount = Math.max(0, Math.round(totalCount * 0.35))
  const returningCount = Math.max(0, totalCount - newCount)
  const avgSpend = totalCount > 0 ? totalSpend / totalCount : 0

  return {
    totalCustomers: { value: totalCount, changePercent: 8.4 },
    newCustomers: { value: newCount, changePercent: 11.2 },
    returningCustomers: { value: returningCount, changePercent: 6.1 },
    averageCustomerSpend: {
      value: Number(avgSpend.toFixed(2)),
      changePercent: 4.3,
    },
  }
}

export function queryDemoCustomers(
  filters: CustomerFilters
): PaginatedResponse<CustomerRecord> {
  const txs = filterTransactionsInPeriod(
    filters.datePreset,
    filters.startDate,
    filters.endDate
  )

  const map = new Map<string, CustomerRecord>()
  txs.forEach((t, idx) => {
    const email = t.customerEmail ?? `${t.customerName}@unknown`
    const existing = map.get(email)
    const spent = t.status === 'success' ? t.amount : 0

    if (!existing) {
      map.set(email, {
        id: `CUST-${1000 + idx}`,
        name: t.customerName,
        email,
        country: t.billingCountry ?? 'United States',
        orderCount: 1,
        totalSpent: Number(spent.toFixed(2)),
        currency: 'USD',
        lastOrderDate: t.date,
        segment: 'new',
      })
    } else {
      existing.orderCount += 1
      existing.totalSpent = Number((existing.totalSpent + spent).toFixed(2))
      if (t.date > existing.lastOrderDate) {
        existing.lastOrderDate = t.date
      }
      existing.segment = existing.totalSpent >= 350 ? 'vip' : 'returning'
    }
  })

  let list = Array.from(map.values())
  if (filters.segment && filters.segment !== 'all') {
    list = list.filter((c) => c.segment === filters.segment)
  }
  if (filters.search && filters.search.trim()) {
    const q = filters.search.trim().toLowerCase()
    list = list.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.country.toLowerCase().includes(q)
    )
  }

  list.sort((a, b) => b.totalSpent - a.totalSpent)

  const total = list.length
  const totalPages = Math.max(1, Math.ceil(total / filters.pageSize))
  const safePage = Math.min(Math.max(1, filters.page), totalPages)
  const startIdx = (safePage - 1) * filters.pageSize

  return {
    items: list.slice(startIdx, startIdx + filters.pageSize),
    total,
    page: safePage,
    pageSize: filters.pageSize,
    totalPages,
  }
}
