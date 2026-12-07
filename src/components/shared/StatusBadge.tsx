import { CheckCircle2, Clock, RotateCcw, XCircle } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import type { PaymentMethod, PaymentStatus } from '@/types/api'

const STATUS_CONFIG: Record<
  PaymentStatus,
  { label: string; variant: 'success' | 'pending' | 'failed' | 'refunded'; Icon: typeof CheckCircle2 }
> = {
  success: { label: 'Success', variant: 'success', Icon: CheckCircle2 },
  pending: { label: 'Pending', variant: 'pending', Icon: Clock },
  failed: { label: 'Failed', variant: 'failed', Icon: XCircle },
  refunded: { label: 'Refunded', variant: 'refunded', Icon: RotateCcw },
}

export function StatusBadge({ status }: { status: PaymentStatus }) {
  const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG.pending
  const Icon = cfg.Icon
  return (
    <Badge variant={cfg.variant}>
      <Icon className="h-3 w-3" />
      <span>{cfg.label}</span>
    </Badge>
  )
}

const METHOD_LABELS: Record<PaymentMethod, string> = {
  card: 'Credit / Debit Card',
  paypal: 'PayPal',
  apple_pay: 'Apple Pay',
  bank_transfer: 'Bank Transfer',
  klarna: 'Klarna',
}

export function formatPaymentMethod(method: PaymentMethod): string {
  return METHOD_LABELS[method] ?? method
}
