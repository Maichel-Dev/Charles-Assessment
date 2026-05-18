import type { Invoice } from '../types'
import { STORAGE_KEYS } from '../lib/storage'
import { BaseRepository } from './BaseRepository'

class InvoiceRepository extends BaseRepository<Invoice> {
  constructor() {
    super(STORAGE_KEYS.invoices)
  }

  async getByCustomerId(customerId: string): Promise<Invoice[]> {
    const invoices = await this.getAll()
    return invoices
      .filter((inv) => inv.customerId === customerId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  }

  async getRecent(limit = 50): Promise<Invoice[]> {
    const invoices = await this.getAll()
    return invoices
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, limit)
  }
}

export const invoiceRepository = new InvoiceRepository()
