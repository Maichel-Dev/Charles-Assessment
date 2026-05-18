import { z } from 'zod'

export const addressSchema = z.object({
  street: z.string().min(1, 'Street is required'),
  city: z.string().min(1, 'City is required'),
  state: z.string().min(1, 'State is required'),
  zip: z
    .string()
    .min(1, 'ZIP code is required')
    .regex(/^(\d{5}(-\d{4})?|\d{6})$/, 'Enter a valid ZIP or PIN code'),
  country: z.string().min(1, 'Country is required'),
})

export type AddressFormValues = z.infer<typeof addressSchema>
