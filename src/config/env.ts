/**
 * Centralized environment and provisional API endpoint configuration.
 * Replace provisional paths with your actual backend routes when integrating.
 */

export const ENV = {
  API_BASE_URL:
    (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(
      /\/$/,
      ''
    ) || 'http://localhost:8000/api/v1',
  USE_DEMO_DATA:
    (import.meta.env.VITE_USE_DEMO_DATA as string | undefined) !== 'false',
  API_TIMEOUT_MS: Number(import.meta.env.VITE_API_TIMEOUT_MS ?? 15000),
} as const

/**
 * Provisional endpoint registry.
 * Every service reads its endpoint path from here so live API integration
 * requires updating only this map (and matching response adapters if needed).
 */
export const API_ENDPOINTS = {
  auth: {
    login: '/auth/login',
    me: '/auth/me',
    logout: '/auth/logout',
  },
  analytics: {
    overview: '/analytics/overview',
    revenue: '/analytics/revenue',
    orders: '/analytics/orders',
    paymentDistribution: '/analytics/payment-distribution',
    sales: '/analytics/sales',
  },
  transactions: {
    list: '/transactions',
    detail: (id: string) => `/transactions/${encodeURIComponent(id)}`,
  },
  products: {
    list: '/products/analytics',
  },
  customers: {
    summary: '/customers/analytics',
    list: '/customers',
  },
  reports: {
    export: '/reports/export',
  },
} as const
