# Growth Ecommerce Store Global — Admin Dashboard

Production-quality, responsive SaaS administrative dashboard for **Growth Ecommerce Store Global** (organic cosmetics, skincare, hair care, and wellness).

---

## Dashboard Preview

### Overview Dashboard
![Overview Dashboard](docs/screenshots/overview.jpg)

### Sales Analytics
![Sales Analytics](docs/screenshots/sales-analytics.png)

### Transactions Management
![Transactions Management](docs/screenshots/transactions.jpg)

### Product Analytics
![Product Analytics](docs/screenshots/products.png)

### Customer Analytics
![Customer Analytics](docs/screenshots/customers.png)

### Reports & Exports
![Reports and Exports](docs/screenshots/reports.png)

---

## UI & Core Dependencies

| Package | Version | Purpose |
| --- | --- | --- |
| `react` / `react-dom` | `^19.3.1` | Core UI runtime |
| `typescript` | `~7.0.2` | Strict static typing |
| `vite` | `^8.4.0` | Build tool & dev server |
| `tailwindcss` / `@tailwindcss/vite` | `^4.3.5` | Utility-first styling & organic wellness theme |
| `@radix-ui/react-*` (`dialog`, `dropdown-menu`, `select`, `tabs`, `tooltip`, `slot`, `checkbox`, `popover`) | `^1.x`–`^2.x` | Accessible shadcn/ui headless primitives |
| `lucide-react` | `^1.88.0` | Iconography |
| `recharts` | `^3.11.3` | Responsive revenue, orders, product, and payment charts |
| `@tanstack/react-query` | `^5.108.6` | Server state caching, cancellation, and refetching |
| `@tanstack/react-table` | `^8.21.2` | Headless table engine with server-side pagination & sorting |
| `react-hook-form` + `zod` + `@hookform/resolvers` | `^7.93.0` / `^4.6.7` | Form handling and schema validation |
| `date-fns` | `^4.4.0` | Date range presets and formatting |
| `react-router-dom` | `^7.18.7` | Client-side routing & protected routes |
| `class-variance-authority` / `clsx` / `tailwind-merge` | `^0.7.1` / `^2.1.1` / `^3.7.3` | Component variant & class composition |

---

## Setup & Development

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure environment variables in `.env.local` (see `.env.example`):
   ```env
   VITE_API_BASE_URL=http://localhost:8000/api/v1
   VITE_USE_DEMO_DATA=true
   VITE_API_TIMEOUT_MS=15000
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Build for production:
   ```bash
   npm run build
   ```
5. Preview production build / run linter:
   ```bash
   npm run preview
   npm run lint
   ```

---

## Switching from Demo Mode to Live Backend

- Set `VITE_USE_DEMO_DATA=false` and `VITE_API_BASE_URL=<your-backend-base-url>` in `.env.local`.
- Update provisional route paths in `src/config/env.ts` (`API_ENDPOINTS`) if your backend uses different paths.
- Update response types/adapters in `src/types/api.ts` and `src/services/*` if your backend uses different field names.

---

## Required Backend API Contracts (Provisional)

All authenticated requests include `Authorization: Bearer <token>`.

### 1. Authentication
| Endpoint | Method | Request / Params | Response |
| --- | --- | --- | --- |
| `/auth/login` | `POST` | `{ email, password }` | `{ token, user: { id, name, email, role, avatarInitials } }` |
| `/auth/me` | `GET` | — | `{ id, name, email, role, avatarInitials }` |
| `/auth/logout` | `POST` | — | `204 No Content` |

### 2. Analytics
Query params for all analytics endpoints: `preset` (`today \| yesterday \| last_7_days \| last_30_days \| last_90_days \| this_month \| previous_month \| custom`), `startDate` (`YYYY-MM-DD`), `endDate` (`YYYY-MM-DD`).

| Endpoint | Method | Extra Params | Response Fields |
| --- | --- | --- | --- |
| `/analytics/overview` | `GET` | — | `{ totalRevenue, totalOrders, averageOrderValue, totalTransactions, successfulPayments, pendingPayments, currency }` where each metric is `{ value, previousValue?, changePercent? }` |
| `/analytics/revenue` | `GET` | `grouping` (`daily \| weekly \| monthly`) | `Array<{ date, label, revenue, orders }>` |
| `/analytics/orders` | `GET` | `grouping` (`daily \| weekly \| monthly`) | `Array<{ date, label, total, successful, pending, cancelled }>` |
| `/analytics/payment-distribution` | `GET` | — | `Array<{ status, count, amount, percentage }>` |
| `/analytics/sales` | `GET` | `grouping` (`daily \| weekly \| monthly`) | `{ grossRevenue, netRevenue, totalOrders, averageOrderValue, refundAmount, successfulTransactions, currency, revenueSeries, ordersSeries }` |

### 3. Transactions
| Endpoint | Method | Query Params | Response |
| --- | --- | --- | --- |
| `/transactions` | `GET` | `datePreset`, `startDate`, `endDate`, `status`, `paymentMethod`, `category`, `minAmount`, `maxAmount`, `search`, `sortBy` (`date \| amount`), `sortOrder` (`asc \| desc`), `page`, `pageSize` | `{ items: Transaction[], total, page, pageSize, totalPages }` |
| `/transactions/:id` | `GET` | — | `Transaction` (`id, orderId, customerName, customerEmail?, productReference, productCategory, date, amount, currency, paymentMethod, status, paymentSummary?, gatewayReference?, billingCountry?, notes?`) |

### 4. Products & Customers
| Endpoint | Method | Query Params | Response |
| --- | --- | --- | --- |
| `/products/analytics` | `GET` | `datePreset`, `startDate`, `endDate`, `category`, `search` | `Array<{ id, sku, name, category, imageUrl, unitsSold, revenue, orderCount, stockQuantity?, trendPercent? }>` |
| `/customers/analytics` | `GET` | `preset`, `startDate`, `endDate` | `{ totalCustomers, newCustomers, returningCustomers, averageCustomerSpend }` |
| `/customers` | `GET` | `datePreset`, `startDate`, `endDate`, `search`, `segment` (`new \| returning \| vip`), `page`, `pageSize` | `{ items: CustomerRecord[], total, page, pageSize, totalPages }` |

### 5. Reports Export
| Endpoint | Method | Query Params | Response |
| --- | --- | --- | --- |
| `/reports/export` | `GET` | `reportType` (`sales \| transactions \| payment_status \| products \| customers`), `format` (`csv`), `datePreset`, `startDate`, `endDate`, `status`, `paymentMethod`, `category` | `text/csv` file stream |
