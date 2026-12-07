import type { LucideIcon } from 'lucide-react'
import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

interface KpiCardProps {
  title: string
  value: string
  changePercent?: number | null
  icon: LucideIcon
  subtitle?: string
  loading?: boolean
}

export function KpiCard({
  title,
  value,
  changePercent,
  icon: Icon,
  subtitle = 'vs previous period',
  loading = false,
}: KpiCardProps) {
  if (loading) {
    return (
      <Card>
        <CardContent className="p-5">
          <div className="flex items-start justify-between">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-9 w-9 rounded-lg" />
          </div>
          <Skeleton className="mt-3 h-7 w-32" />
          <Skeleton className="mt-2 h-3.5 w-24" />
        </CardContent>
      </Card>
    )
  }

  const hasChange = changePercent !== undefined && changePercent !== null
  const isPositive = hasChange && changePercent > 0
  const isNegative = hasChange && changePercent < 0

  return (
    <Card className="transition-shadow hover:shadow-sm">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <p className="text-xs font-medium uppercase tracking-wider text-[#7B857D]">
            {title}
          </p>
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#E8F1E9] text-[#174D3A]">
            <Icon className="h-4 w-4" />
          </div>
        </div>

        <div className="mt-2.5 font-display text-2xl font-bold tracking-tight text-[#202923]">
          {value}
        </div>

        {hasChange ? (
          <div className="mt-2 flex items-center gap-1.5 text-xs">
            <span
              className={cn(
                'inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-semibold',
                isPositive && 'bg-emerald-50 text-emerald-700',
                isNegative && 'bg-red-50 text-red-700',
                !isPositive && !isNegative && 'bg-[#F7F8F3] text-[#7B857D]'
              )}
            >
              {isPositive ? (
                <ArrowUpRight className="h-3 w-3" />
              ) : isNegative ? (
                <ArrowDownRight className="h-3 w-3" />
              ) : (
                <Minus className="h-3 w-3" />
              )}
              {Math.abs(changePercent)}%
            </span>
            <span className="text-[#7B857D]">{subtitle}</span>
          </div>
        ) : (
          <p className="mt-2 text-xs text-[#7B857D]">
            Current period metric
          </p>
        )}
      </CardContent>
    </Card>
  )
}
