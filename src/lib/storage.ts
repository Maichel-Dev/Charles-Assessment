import localforage from 'localforage'

localforage.config({
  name: 'charles-billing',
  storeName: 'billing_store',
})

export const storage = localforage

export const STORAGE_KEYS = {
  customers: 'customers',
  invoices: 'invoices',
} as const
