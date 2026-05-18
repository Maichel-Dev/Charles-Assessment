import { useMemo, useState } from 'react'
import { MoreHorizontal, ArrowRight, User } from 'lucide-react'
import type { Customer, Invoice } from '../../types'
import { formatCurrency, formatDisplayDate } from '../../lib/invoiceCalculations'
import { invoiceRepository } from '../../repositories/InvoiceRepository'
import { useAppStore } from '../../store/useAppStore'
import { StatusBadge } from '../ui/StatusBadge'
import { CustomSelect } from '../ui/CustomSelect'
import { Button } from '../ui/Button'

interface InvoiceTableProps {
  invoices: Invoice[]
  customers: Customer[]
  title?: string
  filterByCustomerId?: string | null
}

export function InvoiceTable({
  invoices,
  customers,
  title = 'Recent Invoices',
  filterByCustomerId = null,
}: InvoiceTableProps) {
  const refreshAll = useAppStore((s) => s.refreshAll)
  const [customerFilter, setCustomerFilter] = useState<string>(filterByCustomerId ?? 'all')

  const customerMap = useMemo(
    () => new Map(customers.map((c) => [c.id, c])),
    [customers],
  )

  const displayed = useMemo(() => {
    const filterId = filterByCustomerId ?? (customerFilter === 'all' ? null : customerFilter)
    if (!filterId) return invoices
    return invoices.filter((inv) => inv.customerId === filterId)
  }, [invoices, customerFilter, filterByCustomerId])

  const toggleStatus = async (invoice: Invoice) => {
    const next = invoice.status === 'paid' ? 'unpaid' : 'paid'
    await invoiceRepository.update(invoice.id, { status: next })
    await refreshAll()
  }

  const filterOptions = [
    { id: 'all', label: 'All Customers' },
    ...customers.map(c => ({ id: c.id, label: c.name, sublabel: c.email }))
  ]

  return (
    <div className="flex flex-col">
      <div className="flex flex-col gap-3 border-b border-slate-100 p-6 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-xl font-semibold text-slate-900">{title}</h2>
        {!filterByCustomerId && customers.length > 0 && (
          <div className="flex items-center gap-3">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Filter</span>
            <CustomSelect
              options={filterOptions}
              value={customerFilter}
              onChange={setCustomerFilter}
              className="sm:w-64"
              icon={<User size={14} />}
            />
          </div>
        )}
      </div>

      {displayed.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-16 text-center">
          <div className="rounded-full bg-slate-50 p-4 text-slate-300 mb-4">
            <MoreHorizontal size={32} />
          </div>
          <p className="text-slate-500 font-medium">No invoices found</p>
          <p className="text-slate-400 text-sm mt-1">Try adjusting your filters or create a new invoice.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50 text-[11px] font-bold uppercase tracking-widest text-slate-500">
                <th className="px-6 py-4">Invoice #</th>
                <th className="px-6 py-4">Customer</th>
                <th className="px-6 py-4">Issue Date</th>
                <th className="px-6 py-4">Amount</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {displayed.map((invoice) => {
                const customer = customerMap.get(invoice.customerId)
                return (
                  <tr key={invoice.id} className="group transition-colors hover:bg-slate-50/50">
                    <td className="px-6 py-5">
                      <span className="font-mono text-xs font-bold text-slate-400">#</span>
                      <span className="font-mono text-sm font-semibold text-slate-900 ml-0.5">
                        {invoice.invoiceNumber}
                      </span>
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex flex-col">
                        <span className="text-sm font-semibold text-slate-900">
                          {customer?.name ?? 'Unknown'}
                        </span>
                        <span className="text-xs text-slate-500">
                          {customer?.email}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <span className="text-sm text-slate-600 font-medium">
                        {formatDisplayDate(invoice.invoiceDate)}
                      </span>
                    </td>
                    <td className="px-6 py-5">
                      <span className="text-sm font-bold text-slate-900">
                        {formatCurrency(invoice.grandTotal)}
                      </span>
                    </td>
                    <td className="px-6 py-5">
                      <StatusBadge status={invoice.status} />
                    </td>
                    <td className="px-6 py-5 text-right">
                      <Button
                        variant="ghost"
                        className="h-8 px-2 py-1 text-xs font-bold opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => toggleStatus(invoice)}
                      >
                        Mark {invoice.status === 'paid' ? 'Unpaid' : 'Paid'}
                        <ArrowRight size={14} className="ml-1" />
                      </Button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
