import { useEffect } from 'react'
import { useFieldArray, useForm, useWatch, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Plus, Trash2, ReceiptText, Calendar, User } from 'lucide-react'
import {
  invoiceFormSchema,
  type InvoiceFormValues,
} from '../../schemas/invoiceSchema'
import { invoiceRepository } from '../../repositories/InvoiceRepository'
import {
  calculateInvoiceTotals,
  formatCurrency,
  generateId,
  generateInvoiceNumber,
} from '../../lib/invoiceCalculations'
import type { Customer, Invoice, InvoiceItem } from '../../types'
import { useAppStore } from '../../store/useAppStore'
import { FormField } from '../ui/FormField'
import { Input } from '../ui/Input'
import { CustomSelect } from '../ui/CustomSelect'
import { Button } from '../ui/Button'

function todayIso(): string {
  return new Date().toISOString().slice(0, 10)
}

function weekFromTodayIso(): string {
  const d = new Date()
  d.setDate(d.getDate() + 7)
  return d.toISOString().slice(0, 10)
}

const defaultItem = {
  description: '',
  quantity: 1,
  price: 0,
  taxRate: 10,
}

interface InvoiceFormProps {
  customers: Customer[]
  onCreated?: () => void
}

export function InvoiceForm({ customers, onCreated }: InvoiceFormProps) {
  const refreshAll = useAppStore((s) => s.refreshAll)

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<InvoiceFormValues>({
    resolver: zodResolver(invoiceFormSchema),
    defaultValues: {
      customerId: customers[0]?.id ?? '',
      invoiceDate: todayIso(),
      dueDate: weekFromTodayIso(),
      items: [defaultItem],
    },
  })

  const { fields, append, remove } = useFieldArray({ control, name: 'items' })
  const watchedItems = useWatch({ control, name: 'items' })
  const totals = calculateInvoiceTotals(watchedItems ?? [])

  useEffect(() => {
    if (customers.length > 0) {
      reset({
        customerId: customers[0].id,
        invoiceDate: todayIso(),
        dueDate: weekFromTodayIso(),
        items: [defaultItem],
      })
    }
  }, [customers, reset])

  const onSubmit = async (data: InvoiceFormValues) => {
    const items: InvoiceItem[] = data.items.map((item) => ({
      id: generateId(),
      description: item.description,
      quantity: item.quantity,
      price: item.price,
      taxRate: item.taxRate,
    }))

    const calculated = calculateInvoiceTotals(items)

    const invoice: Invoice = {
      id: generateId(),
      invoiceNumber: generateInvoiceNumber(),
      customerId: data.customerId,
      invoiceDate: data.invoiceDate,
      dueDate: data.dueDate,
      items,
      subtotal: calculated.subtotal,
      totalTax: calculated.totalTax,
      grandTotal: calculated.grandTotal,
      status: 'unpaid',
      createdAt: new Date().toISOString(),
    }

    await invoiceRepository.create(invoice)
    await refreshAll()
    reset({
      customerId: data.customerId,
      invoiceDate: todayIso(),
      dueDate: weekFromTodayIso(),
      items: [defaultItem],
    })
    onCreated?.()
  }

  const customerOptions = customers.map(c => ({
    id: c.id,
    label: c.name,
    sublabel: c.email
  }))

  if (customers.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
        <User size={40} className="text-slate-300 mb-3" />
        <p className="text-slate-600 font-medium">No customers yet</p>
        <p className="text-slate-400 text-sm mt-1">Please add a customer before creating invoices.</p>
      </div>
    )
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-6"
    >
      <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
        <ReceiptText size={20} className="text-slate-900" />
        <h2 className="text-lg font-bold text-slate-900">Create New Invoice</h2>
      </div>

      <div className="space-y-4">
        <FormField label="Select Customer" required error={errors.customerId?.message}>
          <Controller
            name="customerId"
            control={control}
            render={({ field }) => (
              <CustomSelect
                options={customerOptions}
                value={field.value}
                onChange={field.onChange}
                placeholder="Choose a customer"
                icon={<User size={16} />}
              />
            )}
          />
        </FormField>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Invoice Date" required error={errors.invoiceDate?.message}>
            <div className="relative">
              <Calendar size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <Input type="date" {...register('invoiceDate')} className="pl-10 bg-slate-50 border-slate-200 h-11" />
            </div>
          </FormField>
          <FormField label="Due Date" required error={errors.dueDate?.message}>
            <div className="relative">
              <Calendar size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <Input type="date" {...register('dueDate')} className="pl-10 bg-slate-50 border-slate-200 h-11" />
            </div>
          </FormField>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Line Items</h3>
          <Button
            type="button"
            variant="ghost"
            className="h-8 text-xs font-bold text-slate-500 hover:text-slate-900"
            onClick={() => append(defaultItem)}
          >
            <Plus size={14} className="mr-1" />
            Add Item
          </Button>
        </div>
        
        {errors.items?.message && (
          <p className="text-xs font-medium text-rose-500">{errors.items.message}</p>
        )}

        <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
          {fields.map((field, index) => (
            <div key={field.id} className="relative group">
              <div className="grid gap-4 rounded-2xl border border-slate-100 bg-white p-5 transition-all hover:border-slate-200 hover:shadow-md sm:grid-cols-[2fr_100px_130px_100px_44px] items-start">
                <div className="space-y-1.5">
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest ml-1">Description</p>
                  <Input
                    {...register(`items.${index}.description`)}
                    placeholder="e.g. Logo Design"
                    className="bg-slate-50 border-slate-100 focus:bg-white transition-colors"
                  />
                </div>
                
                <div className="space-y-1.5">
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest ml-1">Qty</p>
                  <Input 
                    type="number" 
                    min={1} 
                    {...register(`items.${index}.quantity`)} 
                    className="bg-slate-50 border-slate-100 text-center font-bold"
                  />
                </div>

                <div className="space-y-1.5">
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest ml-1">Price</p>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">$</span>
                    <Input
                      type="number"
                      min={0}
                      step="0.01"
                      {...register(`items.${index}.price`)}
                      className="bg-slate-50 border-slate-100 pl-7 font-bold"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest ml-1">Tax %</p>
                  <div className="relative">
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">%</span>
                    <Input
                      type="number"
                      min={0}
                      max={100}
                      {...register(`items.${index}.taxRate`)}
                      className="bg-slate-50 border-slate-100 pr-7 font-bold text-center"
                    />
                  </div>
                </div>

                <div className="pt-7">
                  {fields.length > 1 && (
                    <button
                      type="button"
                      className="flex h-11 w-11 items-center justify-center rounded-xl text-slate-300 transition-all hover:bg-rose-50 hover:text-rose-500"
                      onClick={() => remove(index)}
                      title="Remove item"
                    >
                      <Trash2 size={18} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-2 rounded-2xl bg-slate-900 p-5 text-white shadow-xl shadow-slate-200">
        <div className="flex justify-between text-slate-400 text-xs font-medium uppercase tracking-wider">
          <span>Subtotal</span>
          <span>{formatCurrency(totals.subtotal)}</span>
        </div>
        <div className="flex justify-between text-slate-400 text-xs font-medium uppercase tracking-wider">
          <span>Taxes</span>
          <span>{formatCurrency(totals.totalTax)}</span>
        </div>
        <div className="pt-2 mt-2 border-t border-slate-800 flex justify-between items-end">
          <span className="text-sm font-bold text-slate-400 uppercase tracking-widest">Grand Total</span>
          <span className="text-2xl font-black text-white">{formatCurrency(totals.grandTotal)}</span>
        </div>
      </div>

      <Button 
        type="submit" 
        className="w-full h-12 shadow-lg shadow-slate-200"
        disabled={isSubmitting}
      >
        <ReceiptText size={18} />
        {isSubmitting ? 'Creating...' : 'Finalize Invoice'}
      </Button>
    </form>
  )
}
