import { useState, useMemo } from 'react'
import { Plus, Receipt, Clock, CheckCircle2, TrendingUp, Search } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { InvoiceTable } from '../components/invoices/InvoiceTable'
import { useAppStore } from '../store/useAppStore'
import { StatsCard } from '../components/ui/StatsCard'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { formatCurrency } from '../lib/invoiceCalculations'

export function InvoicesPage() {
  const { customers, invoices } = useAppStore()
  const [searchQuery, setSearchQuery] = useState('')
  const navigate = useNavigate()

  const stats = useMemo(() => {
    const totalRevenue = invoices.reduce((sum, inv) => sum + inv.grandTotal, 0)
    const pendingAmount = invoices
      .filter((inv) => inv.status === 'unpaid')
      .reduce((sum, inv) => sum + inv.grandTotal, 0)
    const paidCount = invoices.filter((inv) => inv.status === 'paid').length
    const unpaidCount = invoices.filter((inv) => inv.status === 'unpaid').length

    return {
      totalRevenue,
      pendingAmount,
      paidCount,
      unpaidCount,
    }
  }, [invoices])

  const filteredInvoices = useMemo(() => {
    const q = searchQuery.toLowerCase().trim()
    if (!q) return invoices
    return invoices.filter(inv => 
      inv.invoiceNumber.toLowerCase().includes(q)
    )
  }, [invoices, searchQuery])

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      {/* Header Section */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Invoices</h1>
          <p className="text-slate-500 mt-1">Manage and track your customer billings effortlessly.</p>
        </div>
        <Button onClick={() => navigate('/invoices/new')} className="shadow-lg shadow-slate-200">
          <Plus size={18} />
          New Invoice
        </Button>
      </div>

      {/* Stats Section */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total Revenue"
          value={formatCurrency(stats.totalRevenue)}
          icon={TrendingUp}
          description="Total billed amount"
        />
        <StatsCard
          title="Pending Amount"
          value={formatCurrency(stats.pendingAmount)}
          icon={Clock}
        />
        <StatsCard
          title="Paid Invoices"
          value={stats.paidCount.toString()}
          icon={CheckCircle2}
        />
        <StatsCard
          title="Outstanding"
          value={stats.unpaidCount.toString()}
          icon={Receipt}
        />
      </div>

      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <Input 
              placeholder="Search by invoice number..." 
              className="pl-10 h-11 bg-white border-slate-200"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white overflow-visible shadow-sm transition-all">
          <InvoiceTable 
            invoices={filteredInvoices} 
            customers={customers} 
            title="All Invoices"
          />
        </div>
      </div>
    </div>
  )
}
