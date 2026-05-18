import { useEffect } from 'react'
import { Plus } from 'lucide-react'
import { CustomerList } from '../components/customers/CustomerList'
import { useAppStore } from '../store/useAppStore'
import { Button } from '../components/ui/Button'
import { useNavigate } from 'react-router-dom'

export function CustomersPage() {
  const { customers, loadCustomers, loading } = useAppStore()
  const navigate = useNavigate()

  useEffect(() => {
    void loadCustomers()
  }, [loadCustomers])

  if (loading && customers.length === 0) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <p className="animate-pulse text-sm font-medium text-slate-400 uppercase tracking-widest">Loading Customers...</p>
      </div>
    )
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Customers</h1>
          <p className="text-slate-500 mt-1">Manage your customer database and their billing history.</p>
        </div>
        <Button onClick={() => navigate('/customers/new')} className="shadow-lg shadow-slate-200">
          <Plus size={18} />
          Add Customer
        </Button>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white overflow-visible shadow-sm">
        <CustomerList customers={customers} />
      </div>
    </div>
  )
}
