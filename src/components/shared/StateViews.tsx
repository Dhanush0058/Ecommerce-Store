import { AlertTriangle, Inbox, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'

export function LoadingState({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-3 py-4" aria-busy="true" aria-label="Loading">
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} className="h-10 w-full rounded-lg" />
      ))}
    </div>
  )
}

interface ErrorStateProps {
  title?: string
  message?: string
  onRetry?: () => void
}

export function ErrorState({
  title = 'Unable to load data',
  message = 'An error occurred while communicating with the server.',
  onRetry,
}: ErrorStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-red-200 bg-red-50/50 px-6 py-10 text-center">
      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-red-100 text-red-700">
        <AlertTriangle className="h-5 w-5" />
      </div>
      <h4 className="mt-3 font-display text-sm font-semibold text-[#202923]">
        {title}
      </h4>
      <p className="mt-1 max-w-md text-xs text-[#7B857D]">{message}</p>
      {onRetry && (
        <Button
          variant="outline"
          size="sm"
          className="mt-4"
          onClick={onRetry}
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Try Again
        </Button>
      )}
    </div>
  )
}

interface EmptyStateProps {
  title?: string
  description?: string
  action?: React.ReactNode
}

export function EmptyState({
  title = 'No matching records',
  description = 'Try adjusting your date range or clearing active filters.',
  action,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#D5DFD4] bg-[#F7F8F3]/60 px-6 py-10 text-center">
      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#E8F1E9] text-[#174D3A]">
        <Inbox className="h-5 w-5" />
      </div>
      <h4 className="mt-3 font-display text-sm font-semibold text-[#202923]">
        {title}
      </h4>
      <p className="mt-1 max-w-md text-xs text-[#7B857D]">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}
