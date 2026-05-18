import type { Customer } from '../types'
import { customerRepository } from '../repositories/CustomerRepository'
import { generateId } from './invoiceCalculations'

function buildCustomer(
  partial: Pick<Customer, 'name' | 'email' | 'phone'> & {
    street: string
    city: string
    state: string
    zip: string
  },
): Omit<Customer, 'id' | 'createdAt'> {
  const address = {
    street: partial.street,
    city: partial.city,
    state: partial.state,
    zip: partial.zip,
    country: 'USA',
  }
  return {
    name: partial.name,
    email: partial.email.toLowerCase(),
    phone: partial.phone,
    billingAddress: address,
    shippingAddress: address,
    sameAsBilling: true,
  }
}

/** Demo customers — rebuilt on each ensure call so IDs are always fresh when created */
export const DEMO_CUSTOMER_DEFS = [
  buildCustomer({
    name: 'Globex Inc',
    email: 'contact@globex.com',
    phone: '+1 555 0199',
    street: '742 Evergreen Terrace',
    city: 'Springfield',
    state: 'IL',
    zip: '62704',
  }),
  buildCustomer({
    name: 'Acme Corporation',
    email: 'billing@acme.com',
    phone: '+1 555 0101',
    street: '100 Industrial Way',
    city: 'Detroit',
    state: 'MI',
    zip: '48201',
  }),
  buildCustomer({
    name: 'Initech',
    email: 'accounts@initech.com',
    phone: '+1 555 0142',
    street: '4120 Freidrich Lane',
    city: 'Austin',
    state: 'TX',
    zip: '78744',
  }),
  buildCustomer({
    name: 'Umbrella Labs',
    email: 'finance@umbrella.com',
    phone: '+1 555 0177',
    street: '1 Raccoon City Plaza',
    city: 'Boston',
    state: 'MA',
    zip: '02108',
  }),
  buildCustomer({
    name: 'Stark Industries',
    email: 'ap@starkindustries.com',
    phone: '+1 555 0130',
    street: '200 Park Avenue',
    city: 'New York',
    state: 'NY',
    zip: '10166',
  }),
  buildCustomer({
    name: 'Wayne Enterprises',
    email: 'invoices@wayneent.com',
    phone: '+1 555 0166',
    street: '1938 Kane Street',
    city: 'Gotham',
    state: 'NJ',
    zip: '07001',
  }),
] as const

/** Always syncs demo customers into IndexedDB (idempotent — skips existing emails). */
export async function ensureDemoCustomers(): Promise<void> {
  for (const def of DEMO_CUSTOMER_DEFS) {
    const exists = await customerRepository.findByEmail(def.email)
    if (!exists) {
      const customer: Customer = {
        ...def,
        id: generateId(),
        createdAt: new Date().toISOString(),
      }
      await customerRepository.create(customer)
    }
  }
}

/** @deprecated Use ensureDemoCustomers */
export const seedDemoData = ensureDemoCustomers
