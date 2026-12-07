import {
  CreditCard,
  Globe,
  Hash,
  Mail,
  Package,
  Receipt,
  User,
} from 'lucide-react'
import { StatusBadge, formatPaymentMethod } from '@/components/shared/StatusBadge'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { formatCurrency, formatDateTime } from '@/lib/utils'
import type { Transaction } from '@/types/api'

interface TransactionDetailsSheetProps {
  transaction: Transaction | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function TransactionDetailsSheet({
  transaction,
  open,
  onOpenChange,
}: TransactionDetailsSheetProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Transaction Details</SheetTitle>
          <SheetDescription>
            Verified payment and order record metadata
          </SheetDescription>
        </SheetHeader>

        {transaction && (
          <div className="space-y-6 p-6">
            {/* Hero Amount & Status */}
            <div className="rounded-xl border border-[#E2E8E1] bg-[#F7F8F3] p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium uppercase tracking-wider text-[#7B857D]">
                  Amount
                </span>
                <StatusBadge status={transaction.status} />
              </div>
              <p className="mt-1.5 font-display text-3xl font-bold text-[#103B2D]">
                {formatCurrency(transaction.amount, transaction.currency)}
              </p>
              <p className="mt-1 text-xs text-[#7B857D]">
                {formatDateTime(transaction.date)}
              </p>
            </div>

            {/* Identifiers */}
            <div className="space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#7B857D]">
                Transaction Identifiers
              </h4>
              <div className="divide-y divide-[#E2E8E1] rounded-xl border border-[#E2E8E1] bg-white">
                <DetailRow
                  icon={Hash}
                  label="Transaction ID"
                  value={transaction.id}
                  mono
                />
                <DetailRow
                  icon={Receipt}
                  label="Order ID"
                  value={transaction.orderId}
                  mono
                />
                {transaction.gatewayReference && (
                  <DetailRow
                    icon={Hash}
                    label="Gateway Reference"
                    value={transaction.gatewayReference}
                    mono
                  />
                )}
              </div>
            </div>

            {/* Customer Info */}
            <div className="space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#7B857D]">
                Customer Information
              </h4>
              <div className="divide-y divide-[#E2E8E1] rounded-xl border border-[#E2E8E1] bg-white">
                <DetailRow
                  icon={User}
                  label="Customer Name"
                  value={transaction.customerName}
                />
                {transaction.customerEmail && (
                  <DetailRow
                    icon={Mail}
                    label="Email"
                    value={transaction.customerEmail}
                  />
                )}
                {transaction.billingCountry && (
                  <DetailRow
                    icon={Globe}
                    label="Billing Country"
                    value={transaction.billingCountry}
                  />
                )}
              </div>
            </div>

            {/* Order & Payment Method */}
            <div className="space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#7B857D]">
                Payment & Order Summary
              </h4>
              <div className="divide-y divide-[#E2E8E1] rounded-xl border border-[#E2E8E1] bg-white">
                <DetailRow
                  icon={Package}
                  label="Product Reference"
                  value={transaction.productReference}
                />
                <DetailRow
                  icon={CreditCard}
                  label="Payment Method"
                  value={formatPaymentMethod(transaction.paymentMethod)}
                />
                {transaction.paymentSummary && (
                  <DetailRow
                    icon={CreditCard}
                    label="Masked Instrument"
                    value={transaction.paymentSummary}
                  />
                )}
              </div>
            </div>

            {transaction.notes && (
              <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-amber-900">
                <p className="font-semibold">Gateway Note</p>
                <p className="mt-1">{transaction.notes}</p>
              </div>
            )}
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}

function DetailRow({
  icon: Icon,
  label,
  value,
  mono = false,
}: {
  icon: typeof Hash
  label: string
  value: string
  mono?: boolean
}) {
  return (
    <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs">
      <span className="flex items-center gap-2 text-[#7B857D]">
        <Icon className="h-3.5 w-3.5" />
        {label}
      </span>
      <span
        className={`text-right font-medium text-[#202923] ${
          mono ? 'font-mono' : ''
        }`}
      >
        {value}
      </span>
    </div>
  )
}
