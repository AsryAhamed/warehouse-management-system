/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from 'react'
import { useForm, useFieldArray, type SubmitHandler } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useNavigate } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import { useAppToast } from '@/App'
import type { Supplier, Product } from '@/types'
import { Plus, Trash2 } from 'lucide-react'
import { formatCurrency, generatePONumber } from '@/utils/formatters'

const itemSchema = z.object({
  product_id: z.string().min(1, 'Product required'),
  quantity: z.coerce.number().int().min(1, 'Min 1'),
  unit_price: z.coerce.number().min(0, 'Min 0'),
})

const schema = z.object({
  supplier_id: z.string().min(1, 'Supplier is required'),
  order_date: z.string().min(1, 'Order date is required'),
  expected_date: z.string().optional(),
  notes: z.string().optional(),
  items: z.array(itemSchema).min(1, 'At least one item required'),
})

type FormData = z.infer<typeof schema>

interface Props {
  onSuccess?: () => void
  onCancel?: () => void
  /** If true, navigates to the new PO detail page after creation */
  navigateOnSuccess?: boolean
}

const inputClass =
  'w-full px-3 py-2.5 text-sm bg-surface-800 border border-surface-700 rounded-lg text-white placeholder-surface-500 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500/50 transition-colors'
const labelClass = 'block text-xs font-medium text-surface-400 mb-1.5'
const errorClass = 'text-xs text-red-400 mt-1'

const PurchaseOrderForm = ({ onSuccess, onCancel, navigateOnSuccess = true }: Props) => {
  const { addToast } = useAppToast()
  const navigate = useNavigate()
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [products, setProducts] = useState<Product[]>([])

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema) as any,
    defaultValues: {
      supplier_id: '',
      order_date: new Date().toISOString().split('T')[0],
      expected_date: '',
      notes: '',
      items: [{ product_id: '', quantity: 1, unit_price: 0 }],
    },
  })

  const { fields, append, remove } = useFieldArray({ control, name: 'items' })
  // eslint-disable-next-line react-hooks/incompatible-library
  const watchedItems = watch('items')

  useEffect(() => {
    Promise.all([
      supabase.from('suppliers').select('id, name, email, phone, address, contact_person, notes, created_at').order('name'),
      supabase.from('products')
        .select('id, name, sku, unit_price, quantity, reorder_level, unit_type, status, description, category_id, supplier_id, location_in_warehouse, image_url, created_at')
        .eq('status', 'active')
        .order('name'),
    ]).then(([{ data: s }, { data: p }]) => {
      setSuppliers((s ?? []) as Supplier[])
      setProducts((p ?? []) as Product[])
    })
  }, [])

  // Auto-fill unit price when product is selected
  const handleProductChange = (index: number, productId: string) => {
    const product = products.find((p) => p.id === productId)
    if (product) {
      setValue(`items.${index}.unit_price`, product.unit_price)
    }
  }

  const totalAmount = (watchedItems ?? []).reduce(
    (sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.unit_price) || 0),
    0
  )

  const onSubmit: SubmitHandler<FormData> = async (data) => {
    const poNumber = generatePONumber()

    const { data: po, error: poError } = await supabase
      .from('purchase_orders')
      .insert({
        po_number: poNumber,
        supplier_id: data.supplier_id,
        order_date: data.order_date,
        expected_date: data.expected_date || null,
        notes: data.notes || null,
        total_amount: totalAmount,
        status: 'pending',
      })
      .select()
      .single()

    if (poError || !po) {
      addToast('error', poError?.message || 'Failed to create purchase order')
      return
    }

    const itemsPayload = data.items.map((item) => ({
      purchase_order_id: po.id,
      product_id: item.product_id,
      quantity: Number(item.quantity),
      unit_price: Number(item.unit_price),
      subtotal: Number(item.quantity) * Number(item.unit_price),
    }))

    const { error: itemsError } = await supabase
      .from('purchase_order_items')
      .insert(itemsPayload)

    if (itemsError) {
      addToast('error', 'PO created but failed to save items')
      return
    }

    addToast('success', `Purchase Order ${poNumber} created`)

    if (navigateOnSuccess) {
      navigate(`/purchase-orders/${po.id}`)
    } else {
      onSuccess?.()
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {/* Header fields */}
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <label className={labelClass}>Supplier *</label>
          <select {...register('supplier_id')} className={inputClass}>
            <option value="">Select supplier</option>
            {suppliers.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
          {errors.supplier_id && <p className={errorClass}>{errors.supplier_id.message}</p>}
        </div>
        <div>
          <label className={labelClass}>Order Date *</label>
          <input {...register('order_date')} type="date" className={inputClass} />
          {errors.order_date && <p className={errorClass}>{errors.order_date.message}</p>}
        </div>
        <div>
          <label className={labelClass}>Expected Delivery Date</label>
          <input {...register('expected_date')} type="date" className={inputClass} />
        </div>
        <div className="col-span-2">
          <label className={labelClass}>Notes</label>
          <textarea
            {...register('notes')}
            rows={2}
            placeholder="Optional notes..."
            className={inputClass}
          />
        </div>
      </div>

      {/* Items */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-surface-300">Order Items</h3>
          <button
            type="button"
            onClick={() => append({ product_id: '', quantity: 1, unit_price: 0 })}
            className="flex items-center gap-1.5 text-xs text-primary-400 hover:text-primary-300 transition-colors"
          >
            <Plus size={14} /> Add Item
          </button>
        </div>

        {/* Column headers */}
        <div className="grid grid-cols-12 gap-2 px-1">
          <p className="col-span-5 text-xs text-surface-500">Product</p>
          <p className="col-span-3 text-xs text-surface-500">Qty</p>
          <p className="col-span-3 text-xs text-surface-500">Unit Price</p>
          <p className="col-span-1" />
        </div>

        {fields.map((field, index) => (
          <div key={field.id} className="grid grid-cols-12 gap-2 items-start">
            <div className="col-span-5">
              <select
                {...register(`items.${index}.product_id`)}
                onChange={(e) => {
                  register(`items.${index}.product_id`).onChange(e)
                  handleProductChange(index, e.target.value)
                }}
                className={inputClass}
              >
                <option value="">Select product</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
              {errors.items?.[index]?.product_id && (
                <p className={errorClass}>{errors.items[index]?.product_id?.message}</p>
              )}
            </div>

            <div className="col-span-3">
              <input
                {...register(`items.${index}.quantity`)}
                type="number"
                min="1"
                placeholder="1"
                className={inputClass}
              />
              {errors.items?.[index]?.quantity && (
                <p className={errorClass}>{errors.items[index]?.quantity?.message}</p>
              )}
            </div>

            <div className="col-span-3">
              <input
                {...register(`items.${index}.unit_price`)}
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                className={inputClass}
              />
              {errors.items?.[index]?.unit_price && (
                <p className={errorClass}>{errors.items[index]?.unit_price?.message}</p>
              )}
            </div>

            <div className="col-span-1 pt-1">
              {fields.length > 1 && (
                <button
                  type="button"
                  onClick={() => remove(index)}
                  className="p-2 rounded-lg text-surface-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                >
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          </div>
        ))}

        {errors.items?.root && (
          <p className={errorClass}>{errors.items.root.message}</p>
        )}

        {/* Subtotals per row + grand total */}
        <div className="border-t border-surface-700 pt-3 space-y-1">
          {(watchedItems ?? []).map((item, i) => {
            const sub = (Number(item.quantity) || 0) * (Number(item.unit_price) || 0)
            const product = products.find((p) => p.id === item.product_id)
            if (!product || sub === 0) return null
            return (
              <div key={i} className="flex justify-between text-xs text-surface-500">
                <span>{product.name} × {item.quantity}</span>
                <span>{formatCurrency(sub)}</span>
              </div>
            )
          })}
          <div className="flex justify-between pt-2 border-t border-surface-700">
            <span className="text-sm font-semibold text-surface-300">Total</span>
            <span className="text-sm font-bold text-white">{formatCurrency(totalAmount)}</span>
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-sm font-medium rounded-lg border border-surface-600 text-surface-300 hover:text-white hover:border-surface-500 transition-colors"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={isSubmitting}
          className="px-6 py-2 text-sm font-semibold rounded-lg bg-primary-600 hover:bg-primary-500 disabled:opacity-60 text-white transition-colors"
        >
          {isSubmitting ? 'Creating...' : 'Create Purchase Order'}
        </button>
      </div>
    </form>
  )
}

export default PurchaseOrderForm