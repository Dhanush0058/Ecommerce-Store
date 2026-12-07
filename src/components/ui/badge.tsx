import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors',
  {
    variants: {
      variant: {
        default: 'border-[#E2E8E1] bg-[#E8F1E9] text-[#174D3A]',
        secondary: 'border-[#E2E8E1] bg-[#F7F8F3] text-[#7B857D]',
        success: 'border-emerald-200 bg-emerald-50 text-emerald-700',
        pending: 'border-amber-200 bg-amber-50 text-amber-700',
        failed: 'border-red-200 bg-red-50 text-red-700',
        refunded: 'border-violet-200 bg-violet-50 text-violet-700',
        outline: 'border-[#D5DFD4] bg-white text-[#202923]',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  )
}
