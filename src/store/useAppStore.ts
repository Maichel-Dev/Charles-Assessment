import { create } from 'zustand'
import type { Customer, Invoice } from '../types'
import { customerRepository } from '../repositories/CustomerRepository'
import { invoiceRepository } from '../repositories/InvoiceRepository'

interface AppState {
  customers: Customer[]
  invoices: Invoice[]
  selectedCustomerId: string | null
  loading: boolean
  loadCustomers: () => Promise<void>
  loadInvoices: () => Promise<void>
  setSelectedCustomerId: (id: string | null) => void
  refreshAll: () => Promise<void>
}

export const useAppStore = create<AppState>((set) => ({
  customers: [],
  invoices: [],
  selectedCustomerId: null,
  loading: false,

  loadCustomers: async () => {
    set({ loading: true })
    const customers = await customerRepository.getAll()
    set({ customers, loading: false })
  },

  loadInvoices: async () => {
    const invoices = await invoiceRepository.getRecent()
    set({ invoices })
  },

  setSelectedCustomerId: (id) => set({ selectedCustomerId: id }),

  refreshAll: async () => {
    set({ loading: true })
    const [customers, invoices] = await Promise.all([
      customerRepository.getAll(),
      invoiceRepository.getRecent(),
    ])
    set({ customers, invoices, loading: false })
  },
}))
