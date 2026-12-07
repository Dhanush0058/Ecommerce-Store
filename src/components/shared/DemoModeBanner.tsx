import { FlaskConical } from 'lucide-react'
import { ENV } from '@/config/env'

export function DemoModeBanner() {
  if (!ENV.USE_DEMO_DATA) return null

  return (
    <div className="flex items-center justify-between gap-3 border-b border-[#D5DFD4] bg-[#E8F1E9]/70 px-4 py-1.5 text-xs text-[#103B2D] sm:px-6">
      <div className="flex items-center gap-2">
        <FlaskConical className="h-3.5 w-3.5 shrink-0 text-[#174D3A]" />
        <span>
          <strong>Demo Mode Active:</strong> Displaying provisional organic
          ecommerce data. Set <code className="rounded bg-white/80 px-1 py-0.5 font-mono text-[11px]">VITE_USE_DEMO_DATA=false</code>{' '}
          and <code className="rounded bg-white/80 px-1 py-0.5 font-mono text-[11px]">VITE_API_BASE_URL</code> to connect your live backend.
        </span>
      </div>
    </div>
  )
}
