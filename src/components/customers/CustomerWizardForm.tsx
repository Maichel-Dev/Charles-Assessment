import { useState } from 'react'
import { FormProvider, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from 'react-router-dom'
import { User, Mail, Phone, MapPin, CheckCircle2, ArrowLeft, ArrowRight, Save } from 'lucide-react'
import {
  customerFormSchema,
  validateEmailUnique,
  type CustomerFormValues,
} from '../../schemas/customerSchema'
import { customerRepository } from '../../repositories/CustomerRepository'
import { generateId } from '../../lib/invoiceCalculations'
import type { Customer } from '../../types'
import { useAppStore } from '../../store/useAppStore'
import { StepIndicator } from './StepIndicator'
import { AddressFields } from './AddressFields'
import { FormField } from '../ui/FormField'
import { Input } from '../ui/Input'
import { Button } from '../ui/Button'

const defaultValues: CustomerFormValues = {
  personal: { name: '', email: '', phone: '', emailExistsInDb: false },
  address: {
    sameAsBilling: true,
    billingAddress: {
      street: '',
      city: '',
      state: '',
      zip: '',
      country: 'USA',
    },
    shippingAddress: {
      street: '',
      city: '',
      state: '',
      zip: '',
      country: 'USA',
    },
  },
}

export function CustomerWizardForm() {
  const navigate = useNavigate()
  const refreshAll = useAppStore((s) => s.refreshAll)
  const [step, setStep] = useState(1)
  const [emailCheckMessage, setEmailCheckMessage] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const methods = useForm<CustomerFormValues>({
    defaultValues,
    resolver: zodResolver(customerFormSchema),
    mode: 'onBlur',
  })

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    setError,
    clearErrors,
    getValues,
    trigger,
    formState: { errors },
  } = methods

  const sameAsBilling = watch('address.sameAsBilling')
  const personal = watch('personal')

  const copyBillingToShipping = () => {
    const billing = getValues('address.billingAddress')
    setValue('address.shippingAddress', { ...billing })
  }

  const handleSameAsBillingChange = (checked: boolean) => {
    setValue('address.sameAsBilling', checked)
    if (checked) copyBillingToShipping()
  }

  const checkEmailAsync = async () => {
    const email = getValues('personal.email')
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return
    const result = await validateEmailUnique(email)
    setValue('personal.emailExistsInDb', result.emailExistsInDb)
    setEmailCheckMessage(result.message ?? null)
    if (!result.valid) {
      setError('personal.email', { message: result.message })
    } else {
      clearErrors('personal.email')
    }
    if (result.emailExistsInDb) {
      await trigger('personal.phone')
    }
  }

  const validateStep = async (current: number): Promise<boolean> => {
    if (current === 1) {
      const valid = await trigger('personal')
      if (!valid) return false
      const email = getValues('personal.email')
      const result = await validateEmailUnique(email)
      setValue('personal.emailExistsInDb', result.emailExistsInDb)
      setEmailCheckMessage(result.message ?? null)
      if (!result.valid) {
        setError('personal.email', { message: result.message })
        return false
      }
      clearErrors('personal.email')
      return trigger('personal')
    }
    if (current === 2) {
      if (getValues('address.sameAsBilling')) copyBillingToShipping()
      return trigger('address')
    }
    return true
  }

  const goNext = async () => {
    const ok = await validateStep(step)
    if (ok) setStep((s) => Math.min(s + 1, 3))
  }

  const goBack = () => setStep((s) => Math.max(s - 1, 1))

  const onSubmit = async (data: CustomerFormValues) => {
    setSubmitting(true)
    const shipping = data.address.sameAsBilling
      ? data.address.billingAddress
      : data.address.shippingAddress

    const customer: Customer = {
      id: generateId(),
      name: data.personal.name.trim(),
      email: data.personal.email.trim().toLowerCase(),
      phone: data.personal.phone?.trim() || undefined,
      billingAddress: data.address.billingAddress,
      shippingAddress: shipping,
      sameAsBilling: data.address.sameAsBilling,
      createdAt: new Date().toISOString(),
    }

    await customerRepository.create(customer)
    await refreshAll()
    setSubmitting(false)
    navigate('/customers')
  }

  return (
    <FormProvider {...methods}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-10 animate-in fade-in duration-700">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">New Customer</h2>
            <p className="text-slate-500 mt-1">Register a new client to start billing them.</p>
          </div>
          <StepIndicator currentStep={step} />
        </div>

        <div className="mx-auto max-w-4xl rounded-3xl border border-slate-200 bg-white p-10 shadow-sm transition-all">
          {step === 1 && (
            <section className="space-y-6">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                <User size={20} className="text-slate-900" />
                <h3 className="text-lg font-bold text-slate-900">Personal Information</h3>
              </div>
              
              <div className="grid gap-6">
                <FormField label="Full Name" required error={errors.personal?.name?.message}>
                   <div className="relative">
                      <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <Input {...register('personal.name')} placeholder="Jane Doe" className="pl-10 h-11 bg-slate-50 border-slate-200" />
                   </div>
                </FormField>
                
                <FormField label="Email Address" required error={errors.personal?.email?.message}>
                  <div className="relative">
                    <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <Input
                      type="email"
                      {...register('personal.email')}
                      onBlur={checkEmailAsync}
                      placeholder="jane@example.com"
                      className="pl-10 h-11 bg-slate-50 border-slate-200"
                    />
                  </div>
                </FormField>
                
                {emailCheckMessage && (
                  <div className="rounded-xl bg-amber-50 p-3 text-sm font-medium text-amber-700 border border-amber-100">
                    {emailCheckMessage}
                  </div>
                )}
                
                <FormField
                  label="Phone Number"
                  required={!personal.email?.trim()}
                  error={errors.personal?.phone?.message}
                >
                  <div className="relative">
                    <Phone size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <Input
                      {...register('personal.phone')}
                      className="pl-10 h-11 bg-slate-50 border-slate-200"
                      placeholder={
                        personal.email?.trim() ? 'Optional' : '+1 555 0100'
                      }
                    />
                  </div>
                </FormField>
              </div>
            </section>
          )}

          {step === 2 && (
            <section className="space-y-6">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                <MapPin size={20} className="text-slate-900" />
                <h3 className="text-lg font-bold text-slate-900">Address Information</h3>
              </div>
              
              <AddressFields prefix="address.billingAddress" title="Billing Address" />
              
              <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 p-4 transition-colors hover:bg-slate-100/50">
                <input
                  type="checkbox"
                  checked={sameAsBilling}
                  onChange={(e) => handleSameAsBillingChange(e.target.checked)}
                  className="h-5 w-5 rounded-md border-slate-300 text-slate-900 focus:ring-slate-900"
                />
                <span className="text-sm font-bold text-slate-700">Shipping address is the same as billing</span>
              </label>
              
              {!sameAsBilling && (
                <div className="pt-4 border-t border-slate-100 animate-in slide-in-from-top-4 duration-300">
                   <AddressFields prefix="address.shippingAddress" title="Shipping Address" />
                </div>
              )}
            </section>
          )}

          {step === 3 && (
            <section className="space-y-8">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                <CheckCircle2 size={20} className="text-slate-900" />
                <h3 className="text-lg font-bold text-slate-900">Review Details</h3>
              </div>
              
              <div className="grid gap-6 sm:grid-cols-2">
                <div className="space-y-1">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Full Name</p>
                  <p className="text-base font-bold text-slate-900">{personal.name}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Email Address</p>
                  <p className="text-base font-bold text-slate-900">{personal.email}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Phone</p>
                  <p className="text-base font-bold text-slate-900">{personal.phone || '—'}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Billing City</p>
                  <p className="text-base font-bold text-slate-900">{getValues('address.billingAddress.city')}</p>
                </div>
              </div>

              <div className="rounded-2xl bg-slate-900 p-6 text-white">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400 mb-4">Quick Summary</p>
                <div className="flex items-center gap-4">
                   <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 text-white backdrop-blur-sm">
                      <Save size={24} />
                   </div>
                   <div>
                      <p className="text-sm font-medium text-slate-300">Ready to save customer</p>
                      <p className="text-lg font-bold">{personal.name}</p>
                   </div>
                </div>
              </div>
            </section>
          )}

          <div className="mt-10 flex justify-between gap-4 border-t border-slate-100 pt-8">
            <Button
              type="button"
              variant="ghost"
              onClick={step === 1 ? () => navigate('/customers') : goBack}
              className="text-slate-500 hover:text-slate-900"
            >
              <ArrowLeft size={18} className="mr-2" />
              {step === 1 ? 'Cancel' : 'Back'}
            </Button>
            
            {step < 3 ? (
              <Button type="button" onClick={goNext} className="min-w-[120px] shadow-lg shadow-slate-200">
                Continue
                <ArrowRight size={18} className="ml-2" />
              </Button>
            ) : (
              <Button type="submit" disabled={submitting} className="min-w-[160px] shadow-lg shadow-slate-200">
                {submitting ? 'Saving...' : 'Create Customer'}
                <Save size={18} className="ml-2" />
              </Button>
            )}
          </div>
        </div>
      </form>
    </FormProvider>
  )
}
