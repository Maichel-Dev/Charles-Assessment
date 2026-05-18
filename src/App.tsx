import { useEffect, useState } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { AppLayout } from './components/layout/AppLayout'
import { InvoicesPage } from './pages/InvoicesPage'
import { NewInvoicePage } from './pages/NewInvoicePage'
import { CustomersPage } from './pages/CustomersPage'
import { NewCustomerPage } from './pages/NewCustomerPage'
import { ensureDemoCustomers } from './lib/seedDemoData'
import { useAppStore } from './store/useAppStore'

export default function App() {
  const refreshAll = useAppStore((s) => s.refreshAll)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let cancelled = false

    void (async () => {
      await ensureDemoCustomers()
      await refreshAll()
      if (!cancelled) setReady(true)
    })()

    return () => {
      cancelled = true
    }
  }, [refreshAll])

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="text-slate-500 font-bold animate-pulse">Loading Billing.ai...</p>
      </div>
    )
  }

  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<InvoicesPage />} />
        <Route path="invoices/new" element={<NewInvoicePage />} />
        <Route path="customers" element={<CustomersPage />} />
        <Route path="customers/new" element={<NewCustomerPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
