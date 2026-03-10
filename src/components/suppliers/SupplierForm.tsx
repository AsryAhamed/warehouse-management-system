/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect } from 'react'
import { useForm, type SubmitHandler } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { supabase } from '@/lib/supabase'
import { useAppToast } from '@/App'
import type { Supplier } from '@/types'

const schema = z.object({
  name: z.string().min(1, 'Supplier name is required'),
  email: z.string().email('Invalid email').optional().or(z.literal('')),
  phone: z.string().optional(),
  address: z.string().optional(),
  contact_person: z.string().optional(),
  notes: z.string().optional(),
})

type FormData = z.infer<typeof schema>

interface Props {
  supplier?: Supplier | null
  onSuccess: () => void
  onCancel: () => void
}

const inputClass =
  'w-full px-3 py-2.5 text-sm bg-surface-800 border border-surface-700 rounded-lg text-white placeholder-surface-500 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500/50 transition-colors'
const labelClass = 'block text-xs font-medium text-surface-400 mb-1.5'
const errorClass = 'text-xs text-red-400 mt-1'

const SupplierForm = ({ supplier, onSuccess, onCancel }: Props) => {
  const { addToast } = useAppToast()
  const isEdit = !!supplier

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema) as any,
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      address: '',
      contact_person: '',
      notes: '',
    },
  })

  useEffect(() => {
    if (supplier) {
      reset({
        name: supplier.name ?? '',
        email: supplier.email ?? '',
        phone: supplier.phone ?? '',
        address: supplier.address ?? '',
        contact_person: supplier.contact_person ?? '',
        notes: supplier.notes ?? '',
      })
    } else {
      reset({
        name: '',
        email: '',
        phone: '',
        address: '',
        contact_person: '',
        notes: '',
      })
    }
  }, [supplier, reset])

  const onSubmit: SubmitHandler<FormData> = async (data) => {
    const payload = {
      name: data.name,
      email: data.email || null,
      phone: data.phone || null,
      address: data.address || null,
      contact_person: data.contact_person || null,
      notes: data.notes || null,
    }

    const { error } = isEdit
      ? await supabase.from('suppliers').update(payload).eq('id', supplier!.id)
      : await supabase.from('suppliers').insert(payload)

    if (error) {
      addToast('error', error.message || 'Failed to save supplier')
    } else {
      addToast('success', isEdit ? 'Supplier updated' : 'Supplier created')
      onSuccess()
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className={labelClass}>Supplier Name *</label>
        <input
          {...register('name')}
          placeholder="e.g. TechSource Ltd"
          className={inputClass}
        />
        {errors.name && <p className={errorClass}>{errors.name.message}</p>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>Email</label>
          <input
            {...register('email')}
            type="email"
            placeholder="orders@supplier.com"
            className={inputClass}
          />
          {errors.email && <p className={errorClass}>{errors.email.message}</p>}
        </div>
        <div>
          <label className={labelClass}>Phone</label>
          <input
            {...register('phone')}
            placeholder="+1-555-0100"
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>Contact Person</label>
          <input
            {...register('contact_person')}
            placeholder="Full name"
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Address</label>
          <input
            {...register('address')}
            placeholder="Street, City, State"
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label className={labelClass}>Notes</label>
        <textarea
          {...register('notes')}
          rows={2}
          placeholder="Any additional notes..."
          className={inputClass}
        />
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-sm font-medium rounded-lg border border-surface-600 text-surface-300 hover:text-white hover:border-surface-500 transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="px-6 py-2 text-sm font-semibold rounded-lg bg-primary-600 hover:bg-primary-500 disabled:opacity-60 text-white transition-colors"
        >
          {isSubmitting ? 'Saving...' : isEdit ? 'Update Supplier' : 'Create Supplier'}
        </button>
      </div>
    </form>
  )
}

export default SupplierForm