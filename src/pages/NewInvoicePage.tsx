import { InvoiceForm } from '../components/invoices/InvoiceForm'
import { useAppStore } from '../store/useAppStore'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { Button } from '../components/ui/Button'

export function NewInvoicePage() {
  const { customers } = useAppStore()
  const navigate = useNavigate()

  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Create Invoice</h1>
          <p className="text-slate-500 mt-1">Generate a new billing document for your customer.</p>
        </div>
        <Button 
          variant="ghost" 
          onClick={() => navigate('/')}
          className="text-slate-500 hover:text-slate-900"
        >
          <ArrowLeft size={18} className="mr-2" />
          Back to Invoices
        </Button>
      </div>

      <div className="mx-auto max-w-4xl rounded-3xl border border-slate-200 bg-white p-10 shadow-sm transition-all">
        <InvoiceForm 
          customers={customers} 
          onCreated={() => navigate('/')} 
        />
      </div>
    </div>
  )
}
