import { useFormContext } from 'react-hook-form'
import { MapPin, Home, Globe, Navigation } from 'lucide-react'
import { FormField } from '../ui/FormField'
import { Input } from '../ui/Input'
import type { CustomerFormValues } from '../../schemas/customerSchema'

interface AddressFieldsProps {
  prefix: 'address.billingAddress' | 'address.shippingAddress'
  title: string
}

export function AddressFields({ prefix, title }: AddressFieldsProps) {
  const {
    register,
    formState: { errors },
  } = useFormContext<CustomerFormValues>()

  // Extract nested errors
  const addressErrors = errors.address
  const fieldErrors = prefix === 'address.billingAddress' ? addressErrors?.billingAddress : addressErrors?.shippingAddress

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Home size={16} className="text-slate-400" />
        <h4 className="text-sm font-bold text-slate-700 uppercase tracking-wider">{title}</h4>
      </div>

      <div className="grid gap-8">
        <FormField label="Street Address" required error={fieldErrors?.street?.message}>
          <div className="relative">
             <MapPin size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
             <Input {...register(`${prefix}.street`)} placeholder="123 Business Way" className="pl-10 h-11 bg-slate-50 border-slate-200" />
          </div>
        </FormField>
        
        <div className="grid gap-8 sm:grid-cols-2">
          <FormField label="City" required error={fieldErrors?.city?.message}>
            <div className="relative">
               <Navigation size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
               <Input {...register(`${prefix}.city`)} placeholder="New York" className="pl-10 h-11 bg-slate-50 border-slate-200" />
            </div>
          </FormField>
          <FormField label="State / Province" required error={fieldErrors?.state?.message}>
            <Input {...register(`${prefix}.state`)} placeholder="NY" className="h-11 bg-slate-50 border-slate-200" />
          </FormField>
        </div>

        <div className="grid gap-8 sm:grid-cols-2">
          <FormField label="ZIP / PIN Code" required error={fieldErrors?.zip?.message}>
            <Input {...register(`${prefix}.zip`)} placeholder="100001" className="h-11 bg-slate-50 border-slate-200" />
          </FormField>
          <FormField label="Country" required error={fieldErrors?.country?.message}>
            <div className="relative">
              <Globe size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <Input {...register(`${prefix}.country`)} defaultValue="USA" className="pl-10 h-11 bg-slate-50 border-slate-200" />
            </div>
          </FormField>
        </div>
      </div>
    </div>
  )
}
