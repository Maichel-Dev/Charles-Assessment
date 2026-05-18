export interface Address {
  street: string
  city: string
  state: string
  zip: string
  country: string
}

export interface Customer {
  id: string
  name: string
  email: string
  phone?: string
  billingAddress: Address
  shippingAddress: Address
  sameAsBilling: boolean
  createdAt: string
}

export interface InvoiceItem {
  id: string
  description: string
  quantity: number
  price: number
  taxRate: number
}

export type InvoiceStatus = 'paid' | 'unpaid'

export interface Invoice {
  id: string
  invoiceNumber: string
  customerId: string
  invoiceDate: string
  dueDate: string
  items: InvoiceItem[]
  subtotal: number
  totalTax: number
  grandTotal: number
  status: InvoiceStatus
  createdAt: string
}
