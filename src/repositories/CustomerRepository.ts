import type { Customer } from '../types'
import { STORAGE_KEYS } from '../lib/storage'
import { BaseRepository } from './BaseRepository'

class CustomerRepository extends BaseRepository<Customer> {
  constructor() {
    super(STORAGE_KEYS.customers)
  }

  async findByEmail(email: string, excludeId?: string): Promise<Customer | null> {
    const normalized = email.trim().toLowerCase()
    const customers = await this.getAll()
    return (
      customers.find(
        (c) =>
          c.email.toLowerCase() === normalized && (!excludeId || c.id !== excludeId),
      ) ?? null
    )
  }

  async emailExists(email: string, excludeId?: string): Promise<boolean> {
    const existing = await this.findByEmail(email, excludeId)
    return existing !== null
  }
}

export const customerRepository = new CustomerRepository()
