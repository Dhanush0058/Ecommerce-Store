import * as React from 'react'
import { format, subDays } from 'date-fns'
import type {
  DateRangePreset,
  PaymentMethod,
  PaymentStatus,
  ProductCategory,
  SortOrder,
  TimeGrouping,
  TransactionFilters,
  TransactionSortField,
} from '@/types/api'

interface FilterContextValue {
  datePreset: DateRangePreset
  startDate: string
  endDate: string
  dateValidationError: string | null
  grouping: TimeGrouping
  txFilters: TransactionFilters
  activeFilterCount: number
  setDatePreset: (preset: DateRangePreset) => void
  setCustomDateRange: (start: string, end: string) => void
  setGrouping: (grouping: TimeGrouping) => void
  updateTxFilters: (patch: Partial<TransactionFilters>) => void
  setSorting: (sortBy: TransactionSortField, sortOrder: SortOrder) => void
  clearAllFilters: () => void
}

const DEFAULT_END = format(new Date(), 'yyyy-MM-dd')
const DEFAULT_START = format(subDays(new Date(), 29), 'yyyy-MM-dd')

const DEFAULT_TX_FILTERS: TransactionFilters = {
  datePreset: 'last_30_days',
  startDate: DEFAULT_START,
  endDate: DEFAULT_END,
  status: 'all',
  paymentMethod: 'all',
  category: 'all',
  minAmount: undefined,
  maxAmount: undefined,
  search: '',
  sortBy: 'date',
  sortOrder: 'desc',
  page: 1,
  pageSize: 10,
}

const FilterContext = React.createContext<FilterContextValue | undefined>(
  undefined
)

export function FilterProvider({ children }: { children: React.ReactNode }) {
  const [datePreset, setDatePresetState] =
    React.useState<DateRangePreset>('last_30_days')
  const [startDate, setStartDate] = React.useState(DEFAULT_START)
  const [endDate, setEndDate] = React.useState(DEFAULT_END)
  const [dateValidationError, setDateValidationError] = React.useState<
    string | null
  >(null)
  const [grouping, setGrouping] = React.useState<TimeGrouping>('daily')

  const [txState, setTxState] = React.useState<
    Omit<TransactionFilters, 'datePreset' | 'startDate' | 'endDate'>
  >({
    status: 'all',
    paymentMethod: 'all',
    category: 'all',
    minAmount: undefined,
    maxAmount: undefined,
    search: '',
    sortBy: 'date',
    sortOrder: 'desc',
    page: 1,
    pageSize: 10,
  })

  const setDatePreset = React.useCallback((preset: DateRangePreset) => {
    setDatePresetState(preset)
    setDateValidationError(null)
    setTxState((prev) => ({ ...prev, page: 1 }))
  }, [])

  const setCustomDateRange = React.useCallback((start: string, end: string) => {
    setStartDate(start)
    setEndDate(end)
    if (start && end && start > end) {
      setDateValidationError('Start date cannot be after end date.')
      return
    }
    setDateValidationError(null)
    setDatePresetState('custom')
    setTxState((prev) => ({ ...prev, page: 1 }))
  }, [])

  const updateTxFilters = React.useCallback(
    (patch: Partial<TransactionFilters>) => {
      if (patch.datePreset !== undefined) {
        setDatePresetState(patch.datePreset)
      }
      if (patch.startDate !== undefined || patch.endDate !== undefined) {
        const nextStart = patch.startDate ?? startDate
        const nextEnd = patch.endDate ?? endDate
        setStartDate(nextStart)
        setEndDate(nextEnd)
        if (nextStart && nextEnd && nextStart > nextEnd) {
          setDateValidationError('Start date cannot be after end date.')
        } else {
          setDateValidationError(null)
        }
      }

      setTxState((prev) => ({
        ...prev,
        ...patch,
        // Reset to page 1 when any non-pagination filter changes
        page: patch.page !== undefined ? patch.page : 1,
      }))
    },
    [endDate, startDate]
  )

  const setSorting = React.useCallback(
    (sortBy: TransactionSortField, sortOrder: SortOrder) => {
      setTxState((prev) => ({ ...prev, sortBy, sortOrder, page: 1 }))
    },
    []
  )

  const clearAllFilters = React.useCallback(() => {
    setDatePresetState('last_30_days')
    setStartDate(DEFAULT_START)
    setEndDate(DEFAULT_END)
    setDateValidationError(null)
    setTxState({
      status: 'all',
      paymentMethod: 'all',
      category: 'all',
      minAmount: undefined,
      maxAmount: undefined,
      search: '',
      sortBy: 'date',
      sortOrder: 'desc',
      page: 1,
      pageSize: 10,
    })
  }, [])

  const txFilters: TransactionFilters = React.useMemo(
    () => ({
      ...DEFAULT_TX_FILTERS,
      ...txState,
      datePreset,
      startDate: datePreset === 'custom' ? startDate : undefined,
      endDate: datePreset === 'custom' ? endDate : undefined,
    }),
    [datePreset, endDate, startDate, txState]
  )

  const activeFilterCount = React.useMemo(() => {
    let count = 0
    if (datePreset !== 'last_30_days') count += 1
    if (txState.status && txState.status !== 'all') count += 1
    if (txState.paymentMethod && txState.paymentMethod !== 'all') count += 1
    if (txState.category && txState.category !== 'all') count += 1
    if (txState.minAmount !== undefined) count += 1
    if (txState.maxAmount !== undefined) count += 1
    if (txState.search && txState.search.trim() !== '') count += 1
    return count
  }, [datePreset, txState])

  return (
    <FilterContext.Provider
      value={{
        datePreset,
        startDate,
        endDate,
        dateValidationError,
        grouping,
        txFilters,
        activeFilterCount,
        setDatePreset,
        setCustomDateRange,
        setGrouping,
        updateTxFilters,
        setSorting,
        clearAllFilters,
      }}
    >
      {children}
    </FilterContext.Provider>
  )
}

export function useFilters(): FilterContextValue {
  const ctx = React.useContext(FilterContext)
  if (!ctx) {
    throw new Error('useFilters must be used within FilterProvider')
  }
  return ctx
}

export type { PaymentMethod, PaymentStatus, ProductCategory }
