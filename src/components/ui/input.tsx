import * as React from 'react'
import { cn } from '@/lib/utils'

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          'flex h-9 w-full rounded-lg border border-[#D5DFD4] bg-white px-3 py-1.5 text-sm text-[#202923] shadow-2xs transition-colors placeholder:text-[#7B857D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174D3A]/30 focus-visible:border-[#174D3A] disabled:cursor-not-allowed disabled:opacity-50',
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Input.displayName = 'Input'
