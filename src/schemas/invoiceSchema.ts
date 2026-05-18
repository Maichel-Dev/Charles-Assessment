import { z } from 'zod'

export const TAX_RATE_OPTIONS = [0, 5, 10, 15, 20] as const

export const invoiceItemSchema = z.object({
  description: z.string().min(1, 'Item name is required'),
  quantity: z.coerce.number().min(1, 'Quantity must be at least 1'),
  // price: z.coerce.number().min(0, 'Price must be 0 or greater'),
  price: z.coerce.number().positive('Price must be greater than 0'),
  taxRate: z.coerce.number().min(0, 'Tax rate cannot be negative').max(100, 'Tax rate cannot exceed 100%'),
})

export const invoiceFormSchema = z
  .object({
    customerId: z.string().min(1, 'Select a customer'),
    invoiceDate: z.string().min(1, 'Invoice date is required'),
    dueDate: z.string().min(1, 'Due date is required'),
    items: z.array(invoiceItemSchema).min(1, 'Add at least one item'),
  })
  .refine(
    (data) => new Date(data.dueDate) >= new Date(data.invoiceDate),
    {
      message: 'Due date must be on or after invoice date',
      path: ['dueDate'],
    },
  )

export type InvoiceFormValues = z.infer<typeof invoiceFormSchema>
export type InvoiceItemFormValues = z.infer<typeof invoiceItemSchema>
