import { cn } from '../../lib/utils'
import type { InvoiceStatus } from '../../types'

const styles: Record<InvoiceStatus, string> = {
  paid: 'bg-slate-900 text-white ring-slate-900',
  unpaid: 'bg-white text-slate-600 ring-slate-200',
}

export function StatusBadge({ status }: { status: InvoiceStatus }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ring-1 ring-inset transition-all',
        styles[status]
      )}
    >
      <span className={cn(
        'h-1 w-1 rounded-full',
        status === 'paid' ? 'bg-white' : 'bg-slate-400'
      )} />
      {status}
    </span>
  )
}
