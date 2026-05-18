import { z } from 'zod'
import { addressSchema } from './addressSchema'
import { customerRepository } from '../repositories/CustomerRepository'

export const personalInfoSchema = z
  .object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Enter a valid email address'),
    phone: z.string().optional(),
    /** Set when async check finds email in IndexedDB — phone becomes optional */
    emailExistsInDb: z.boolean().optional(),
  })
  .superRefine((data, ctx) => {
    const phone = data.phone?.trim() ?? ''
    const hasEmail = Boolean(data.email?.trim())

    // Cross-field: if email is provided, phone is optional
    if (!hasEmail && !phone) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Provide email or phone',
        path: ['phone'],
      })
    }

    if (phone && !/^\+?[\d\s()-]{7,}$/.test(phone)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Enter a valid phone number',
        path: ['phone'],
      })
    }
  })

export const addressInfoSchema = z
  .object({
    sameAsBilling: z.boolean(),
    billingAddress: addressSchema,
    shippingAddress: addressSchema,
  })
  .superRefine((data, ctx) => {
    if (data.sameAsBilling) return
    const required = ['street', 'city', 'state', 'zip', 'country'] as const
    for (const field of required) {
      if (!data.shippingAddress[field]?.trim()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Required when shipping differs from billing',
          path: ['shippingAddress', field],
        })
      }
    }
  })

export const customerFormSchema = z.object({
  personal: personalInfoSchema,
  address: addressInfoSchema,
})

export type PersonalInfoValues = z.infer<typeof personalInfoSchema>
export type AddressInfoValues = z.infer<typeof addressInfoSchema>
export type CustomerFormValues = z.infer<typeof customerFormSchema>

export async function validateEmailUnique(
  email: string,
  excludeId?: string,
): Promise<{ valid: boolean; message?: string; emailExistsInDb: boolean }> {
  const exists = await customerRepository.emailExists(email, excludeId)
  if (exists) {
    return {
      valid: false,
      message: 'A customer with this email already exists',
      emailExistsInDb: true,
    }
  }
  return { valid: true, emailExistsInDb: false }
}
