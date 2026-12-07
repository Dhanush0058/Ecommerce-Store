import { Calendar } from 'lucide-react'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useFilters } from '@/context/FilterContext'
import type { DateRangePreset } from '@/types/api'

export const DATE_PRESET_LABELS: Record<DateRangePreset, string> = {
  today: 'Today',
  yesterday: 'Yesterday',
  last_7_days: 'Last 7 days',
  last_30_days: 'Last 30 days',
  last_90_days: 'Last 90 days',
  this_month: 'This month',
  previous_month: 'Previous month',
  custom: 'Custom range',
}

interface DateRangeFilterProps {
  compact?: boolean
}

export function DateRangeFilter({ compact = false }: DateRangeFilterProps) {
  const {
    datePreset,
    startDate,
    endDate,
    dateValidationError,
    setDatePreset,
    setCustomDateRange,
  } = useFilters()

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Select
        value={datePreset}
        onValueChange={(val) => setDatePreset(val as DateRangePreset)}
      >
        <SelectTrigger
          className={compact ? 'w-[155px]' : 'w-[175px]'}
          aria-label="Select date range"
        >
          <span className="flex items-center gap-2 truncate">
            <Calendar className="h-3.5 w-3.5 shrink-0 text-[#174D3A]" />
            <SelectValue />
          </span>
        </SelectTrigger>
        <SelectContent>
          {(Object.keys(DATE_PRESET_LABELS) as DateRangePreset[]).map(
            (key) => (
              <SelectItem key={key} value={key}>
                {DATE_PRESET_LABELS[key]}
              </SelectItem>
            )
          )}
        </SelectContent>
      </Select>

      {datePreset === 'custom' && (
        <div className="flex flex-wrap items-center gap-2">
          <Input
            type="date"
            value={startDate}
            onChange={(e) => setCustomDateRange(e.target.value, endDate)}
            className="h-9 w-[140px] text-xs"
            aria-label="Start date"
          />
          <span className="text-xs text-[#7B857D]">to</span>
          <Input
            type="date"
            value={endDate}
            onChange={(e) => setCustomDateRange(startDate, e.target.value)}
            className="h-9 w-[140px] text-xs"
            aria-label="End date"
          />
        </div>
      )}

      {dateValidationError && (
        <span className="text-xs font-medium text-red-600">
          {dateValidationError}
        </span>
      )}
    </div>
  )
}
