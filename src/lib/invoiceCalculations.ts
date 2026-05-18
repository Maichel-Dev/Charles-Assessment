import type { InvoiceItem } from '../types'

export interface InvoiceTotals {
  subtotal: number
  totalTax: number
  grandTotal: number
}

export function calculateItemLineTotal(item: Pick<InvoiceItem, 'quantity' | 'price' | 'taxRate'>): {
  lineSubtotal: number
  lineTax: number
  lineTotal: number
} {
  const lineSubtotal = item.quantity * item.price
  const lineTax = lineSubtotal * (item.taxRate / 100)
  return {
    lineSubtotal,
    lineTax,
    lineTotal: lineSubtotal + lineTax,
  }
}

export function calculateInvoiceTotals(
  items: Pick<InvoiceItem, 'quantity' | 'price' | 'taxRate'>[],
): InvoiceTotals {
  return items.reduce(
    (acc, item) => {
      const { lineSubtotal, lineTax } = calculateItemLineTotal(item)
      return {
        subtotal: acc.subtotal + lineSubtotal,
        totalTax: acc.totalTax + lineTax,
        grandTotal: acc.grandTotal + lineSubtotal + lineTax,
      }
    },
    { subtotal: 0, totalTax: 0, grandTotal: 0 },
  )
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount)
}

export function formatDisplayDate(isoDate: string): string {
  const d = new Date(isoDate)
  if (Number.isNaN(d.getTime())) return isoDate
  return d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

export function generateId(): string {
  return `${Date.now()}${Math.random().toString(36).slice(2, 9)}`
}

export function generateInvoiceNumber(): string {
  return String(Date.now()).slice(-8)
}
