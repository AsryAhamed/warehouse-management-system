/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from 'react'
import { useForm, type SubmitHandler } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/hooks/useAuth'
import { useAppToast } from '@/App'
import type { Product } from '@/types'
import { AlertTriangle } from 'lucide-react'

const schema = z.object({
  product_id: z.string().min(1, 'Product is required'),
  type: z.enum(['stock_in', 'stock_out', 'adjustment']),
  quantity: z.coerce.number().int().min(1, 'Quantity must be at least 1'),
  note: z.string().optional(),
})

type FormData = z.infer<typeof schema>

interface Props {
  onSuccess: () => void
  onCancel: () => void
  defaultProductId?: string
}

const inputClass =
  'w-full px-3 py-2.5 text-sm bg-surface-800 border border-surface-700 rounded-lg text-white placeholder-surface-500 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500/50 transition-colors'
const labelClass = 'block text-xs font-medium text-surface-400 mb-1.5'
const errorClass = 'text-xs text-red-400 mt-1'

const TransactionForm = ({ onSuccess, onCancel, defaultProductId }: Props) => {
  const { user } = useAuth()
  const { addToast } = useAppToast()
  const [products, setProducts] = useState<Product[]>([])
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [stockWarning, setStockWarning] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema) as any,
    defaultValues: {
      product_id: defaultProductId ?? '',
      type: 'stock_in',
      quantity: 1,
      note: '',
    },
  })

  // eslint-disable-next-line react-hooks/incompatible-library
  const watchedProductId = watch('product_id')
  const watchedType = watch('type')
  const watchedQty = watch('quantity')

  useEffect(() => {
    supabase
      .from('products')
      .select('id, name, sku, quantity, unit_type, reorder_level, status, description, category_id, supplier_id, unit_price, location_in_warehouse, image_url, created_at')
      .eq('status', 'active')
      .order('name')
      .then(({ data }) => {
        setProducts((data ?? []) as Product[])
        if (defaultProductId) {
          const found = (data ?? []).find((p) => p.id === defaultProductId)
          if (found) setSelectedProduct(found as Product)
        }
      })
  }, [defaultProductId])

  useEffect(() => {
    const found = products.find((p) => p.id === watchedProductId)
    setSelectedProduct(found ?? null)
    setStockWarning(null)
  }, [watchedProductId, products])

  useEffect(() => {
    if (!selectedProduct) { setStockWarning(null); return }
    if (watchedType === 'stock_out') {
      const qty = Number(watchedQty)
      if (qty > selectedProduct.quantity) {
        setStockWarning(`Insufficient stock. Available: ${selectedProduct.quantity} ${selectedProduct.unit_type ?? ''}`)
      } else {
        setStockWarning(null)
      }
    } else {
      setStockWarning(null)
    }
  }, [watchedType, watchedQty, selectedProduct])

  const onSubmit: SubmitHandler<FormData> = async (data) => {
    if (!selectedProduct) return

    const qty = Number(data.quantity)

    if (data.type === 'stock_out' && qty > selectedProduct.quantity) {
      addToast('error', `Insufficient stock. Available: ${selectedProduct.quantity}`)
      return
    }

    // Calculate new quantity
    const delta =
      data.type === 'stock_in' ? qty
      : data.type === 'stock_out' ? -qty
      : qty // adjustment treated as add; negative not supported in UI

    const newQty = Math.max(0, selectedProduct.quantity + delta)

    // Insert transaction
    const { error: txError } = await supabase.from('inventory_transactions').insert({
      product_id: data.product_id,
      type: data.type,
      quantity: qty,
      note: data.note || null,
      created_by: user?.id ?? null,
    })

    if (txError) {
      addToast('error', txError.message || 'Failed to record transaction')
      return
    }

    // Update product quantity
    const { error: prodError } = await supabase
      .from('products')
      .update({ quantity: newQty })
      .eq('id', data.product_id)

    if (prodError) {
      addToast('error', 'Transaction recorded but stock update failed')
      return
    }

    addToast('success', 'Transaction recorded successfully')
    onSuccess()
  }

  const typeColors = {
    stock_in: 'text-emerald-400',
    stock_out: 'text-red-400',
    adjustment: 'text-sky-400',
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {/* Product selector */}
      <div>
        <label className={labelClass}>Product *</label>
        <select {...register('product_id')} className={inputClass}>
          <option value="">Select a product</option>
          {products.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} — Stock: {p.quantity} {p.unit_type ?? ''}
            </option>
          ))}
        </select>
        {errors.product_id && <p className={errorClass}>{errors.product_id.message}</p>}
      </div>

      {/* Selected product info */}
      {selectedProduct && (
        <div className="flex items-center gap-4 p-3 rounded-lg bg-surface-800 border border-surface-700 text-xs text-surface-400">
          <span className="font-mono text-surface-500">{selectedProduct.sku}</span>
          <span>
            Current Stock:{' '}
            <span className={`font-semibold ${
              selectedProduct.quantity === 0 ? 'text-red-400'
              : selectedProduct.quantity <= selectedProduct.reorder_level ? 'text-amber-400'
              : 'text-emerald-400'
            }`}>
              {selectedProduct.quantity} {selectedProduct.unit_type}
            </span>
          </span>
          <span>Reorder at: {selectedProduct.reorder_level}</span>
        </div>
      )}

      {/* Type */}
      <div>
        <label className={labelClass}>Transaction Type *</label>
        <div className="grid grid-cols-3 gap-2">
          {(['stock_in', 'stock_out', 'adjustment'] as const).map((t) => (
            <label
              key={t}
              className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border cursor-pointer transition-all text-sm font-medium ${
                watchedType === t
                  ? 'border-primary-500 bg-primary-500/10 text-primary-300'
                  : 'border-surface-600 bg-surface-800 text-surface-400 hover:border-surface-500'
              }`}
            >
              <input {...register('type')} type="radio" value={t} className="sr-only" />
              <span className={watchedType === t ? typeColors[t] : ''}>
                {t === 'stock_in' ? '↓ Stock In' : t === 'stock_out' ? '↑ Stock Out' : '⟳ Adjust'}
              </span>
            </label>
          ))}
        </div>
        {errors.type && <p className={errorClass}>{errors.type.message}</p>}
      </div>

      {/* Quantity */}
      <div>
        <label className={labelClass}>Quantity *</label>
        <input
          {...register('quantity')}
          type="number"
          min="1"
          placeholder="0"
          className={inputClass}
        />
        {errors.quantity && <p className={errorClass}>{errors.quantity.message}</p>}

        {/* Stock warning */}
        {stockWarning && (
          <div className="flex items-center gap-2 mt-2 p-2.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs">
            <AlertTriangle size={13} className="flex-shrink-0" />
            {stockWarning}
          </div>
        )}
      </div>

      {/* Note */}
      <div>
        <label className={labelClass}>Note</label>
        <textarea
          {...register('note')}
          rows={2}
          placeholder="Optional note about this transaction..."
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
          disabled={isSubmitting || !!stockWarning}
          className="px-6 py-2 text-sm font-semibold rounded-lg bg-primary-600 hover:bg-primary-500 disabled:opacity-60 text-white transition-colors"
        >
          {isSubmitting ? 'Saving...' : 'Record Transaction'}
        </button>
      </div>
    </form>
  )
}

export default TransactionForm