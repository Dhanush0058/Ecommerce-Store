import * as React from 'react'
import {
  ArrowLeftRight,
  BarChart3,
  CheckCircle2,
  CreditCard,
  Download,
  Package,
  Users,
} from 'lucide-react'
import { DateRangeFilter } from '@/components/shared/DateRangeFilter'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { useFilters } from '@/context/FilterContext'
import { reportService } from '@/services/reportService'
import type { ReportType } from '@/types/api'

const REPORT_CARDS: {
  type: ReportType
  title: string
  description: string
  icon: typeof BarChart3
}[] = [
  {
    type: 'sales',
    title: 'Sales Performance Report',
    description:
      'Daily revenue totals and order counts for the selected date range.',
    icon: BarChart3,
  },
  {
    type: 'transactions',
    title: 'Transactions Ledger Report',
    description:
      'Detailed transaction log respecting your active status, method, and category filters.',
    icon: ArrowLeftRight,
  },
  {
    type: 'payment_status',
    title: 'Payment Status Breakdown',
    description:
      'Aggregated counts, total amounts, and percentages across payment statuses.',
    icon: CreditCard,
  },
  {
    type: 'products',
    title: 'Product Performance Report',
    description:
      'SKU-level units sold, order counts, revenue generated, and stock levels.',
    icon: Package,
  },
  {
    type: 'customers',
    title: 'Customer Activity Report',
    description:
      'Customer segments, order counts, and total spend within the active period.',
    icon: Users,
  },
]

export default function ReportsPage() {
  const { txFilters } = useFilters()
  const [busyType, setBusyType] = React.useState<ReportType | null>(null)
  const [lastExport, setLastExport] = React.useState<{
    type: ReportType
    rows: number
  } | null>(null)

  const handleExport = async (reportType: ReportType) => {
    setBusyType(reportType)
    try {
      const res = await reportService.exportReport({
        reportType,
        format: 'csv',
        datePreset: txFilters.datePreset,
        startDate: txFilters.startDate,
        endDate: txFilters.endDate,
        status: txFilters.status,
        paymentMethod: txFilters.paymentMethod,
        category: txFilters.category,
      })
      setLastExport({ type: reportType, rows: res.rowCount })
    } finally {
      setBusyType(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2E8E1] bg-white p-4">
        <div>
          <h2 className="font-display text-sm font-semibold text-[#202923]">
            Export Scope & Date Range
          </h2>
          <p className="text-xs text-[#7B857D]">
            All CSV exports automatically respect your active date range and
            transaction filters.
          </p>
        </div>
        <DateRangeFilter />
      </div>

      {lastExport && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>
            Exported <strong>{lastExport.type.replace('_', ' ')}</strong> CSV
            {lastExport.rows >= 0 ? ` (${lastExport.rows} rows)` : ''}.
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {REPORT_CARDS.map((card) => {
          const Icon = card.icon
          const isBusy = busyType === card.type
          return (
            <Card key={card.type} className="flex flex-col justify-between">
              <CardHeader>
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#E8F1E9] text-[#174D3A]">
                  <Icon className="h-5 w-5" />
                </div>
                <CardTitle className="pt-2">{card.title}</CardTitle>
                <CardDescription>{card.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  className="w-full"
                  variant="outline"
                  disabled={busyType !== null}
                  onClick={() => void handleExport(card.type)}
                >
                  <Download className="h-4 w-4 text-[#174D3A]" />
                  {isBusy ? 'Generating CSV...' : 'Export CSV'}
                </Button>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
