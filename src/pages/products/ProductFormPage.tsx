import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useForm, type SubmitHandler } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { supabase } from '@/lib/supabase'
import { useAppToast } from '@/App'
import { ArrowLeft } from 'lucide-react'

const schema = z.object({
  sku: z.string().min(1, 'SKU is required'),
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional(),
  category_id: z.string().optional(),
  supplier_id: z.string().optional(),
  unit_price: z.coerce.number().min(0),
  quantity: z.coerce.number().int().min(0),
  reorder_level: z.coerce.number().int().min(0),
  location_in_warehouse: z.string().optional(),
  unit_type: z.string().optional(),
  status: z.enum(['active', 'inactive']),
})

type FormData = z.infer<typeof schema>

// Minimal types for dropdown lists only
interface CategoryOption {
  id: string
  name: string
  description: string | null
  created_at: string
}

interface SupplierOption {
  id: string
  name: string
  email: string | null
  phone: string | null
  address: string | null
  contact_person: string | null
  notes: string | null
  created_at: string
}

const inputClass =
  'w-full px-3 py-2.5 text-sm bg-surface-800 border border-surface-700 rounded-lg text-white placeholder-surface-500 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500/50 transition-colors'
const labelClass = 'block text-xs font-medium text-surface-400 mb-1.5'
const errorClass = 'text-xs text-red-400 mt-1'

const ProductFormPage = () => {
  const { id } = useParams()
  const isEdit = !!id
  const navigate = useNavigate()
  const { addToast } = useAppToast()
  const [categories, setCategories] = useState<CategoryOption[]>([])
  const [suppliers, setSuppliers] = useState<SupplierOption[]>([])
  const [loading, setLoading] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormData>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(schema) as any,
    defaultValues: { status: 'active', unit_type: 'pcs' },
  })

  useEffect(() => {
    Promise.all([
      supabase.from('categories').select('id, name, description, created_at').order('name'),
      supabase.from('suppliers').select('id, name, email, phone, address, contact_person, notes, created_at').order('name'),
    ]).then(([{ data: cats }, { data: sups }]) => {
      setCategories((cats ?? []) as CategoryOption[])
      setSuppliers((sups ?? []) as SupplierOption[])
    })

    if (isEdit && id) {
      supabase
        .from('products')
        .select('*')
        .eq('id', id)
        .single()
        .then(({ data }) => {
          if (data) {
            reset({
              sku: data.sku ?? '',
              name: data.name ?? '',
              description: data.description ?? '',
              category_id: data.category_id ?? '',
              supplier_id: data.supplier_id ?? '',
              unit_price: data.unit_price ?? 0,
              quantity: data.quantity ?? 0,
              reorder_level: data.reorder_level ?? 0,
              location_in_warehouse: data.location_in_warehouse ?? '',
              unit_type: data.unit_type ?? 'pcs',
              status: data.status === 'inactive' ? 'inactive' : 'active',
            })
          }
        })
    }
  }, [id, isEdit, reset])

  const onSubmit: SubmitHandler<FormData> = async (data) => {
    setLoading(true)
    const payload = {
      ...data,
      category_id: data.category_id || null,
      supplier_id: data.supplier_id || null,
      description: data.description || null,
      location_in_warehouse: data.location_in_warehouse || null,
      unit_type: data.unit_type || 'pcs',
    }

    const { error } = isEdit
      ? await supabase.from('products').update(payload).eq('id', id!)
      : await supabase.from('products').insert(payload)

    if (error) {
      addToast('error', error.message || 'Failed to save product')
    } else {
      addToast('success', isEdit ? 'Product updated' : 'Product created')
      navigate('/products')
    }
    setLoading(false)
  }

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate(-1)}
          className="p-2 rounded-lg text-surface-400 hover:text-white hover:bg-surface-800 transition-colors"
        >
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 className="text-xl font-bold text-white">
            {isEdit ? 'Edit Product' : 'Add Product'}
          </h1>
          <p className="text-sm text-surface-400 mt-0.5">
            {isEdit ? 'Update product details' : 'Create a new product'}
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="bg-surface-900 border border-surface-800 rounded-xl p-6 space-y-5"
      >
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>SKU *</label>
            <input {...register('sku')} placeholder="e.g. ELEC-001" className={inputClass} />
            {errors.sku && <p className={errorClass}>{errors.sku.message}</p>}
          </div>
          <div>
            <label className={labelClass}>Product Name *</label>
            <input {...register('name')} placeholder="Product name" className={inputClass} />
            {errors.name && <p className={errorClass}>{errors.name.message}</p>}
          </div>
        </div>

        <div>
          <label className={labelClass}>Description</label>
          <textarea
            {...register('description')}
            rows={3}
            placeholder="Product description..."
            className={inputClass}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Category</label>
            <select {...register('category_id')} className={inputClass}>
              <option value="">Select category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>Supplier</label>
            <select {...register('supplier_id')} className={inputClass}>
              <option value="">Select supplier</option>
              {suppliers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className={labelClass}>Unit Price *</label>
            <input
              {...register('unit_price')}
              type="number"
              step="0.01"
              placeholder="0.00"
              className={inputClass}
            />
            {errors.unit_price && <p className={errorClass}>{errors.unit_price.message}</p>}
          </div>
          <div>
            <label className={labelClass}>Quantity *</label>
            <input
              {...register('quantity')}
              type="number"
              placeholder="0"
              className={inputClass}
            />
            {errors.quantity && <p className={errorClass}>{errors.quantity.message}</p>}
          </div>
          <div>
            <label className={labelClass}>Reorder Level *</label>
            <input
              {...register('reorder_level')}
              type="number"
              placeholder="0"
              className={inputClass}
            />
            {errors.reorder_level && <p className={errorClass}>{errors.reorder_level.message}</p>}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className={labelClass}>Warehouse Location</label>
            <input
              {...register('location_in_warehouse')}
              placeholder="e.g. A-01-01"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Unit Type</label>
            <input
              {...register('unit_type')}
              placeholder="pcs, box, kg..."
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Status</label>
            <select {...register('status')} className={inputClass}>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="px-4 py-2.5 text-sm font-medium rounded-lg border border-surface-600 text-surface-300 hover:text-white hover:border-surface-500 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 text-sm font-semibold rounded-lg bg-primary-600 hover:bg-primary-500 disabled:opacity-60 text-white transition-colors"
          >
            {loading ? 'Saving...' : isEdit ? 'Update Product' : 'Create Product'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default ProductFormPage