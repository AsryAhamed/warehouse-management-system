/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Plus, Trash2, CheckCircle, XCircle } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/hooks/useAuth'
import { useAppToast } from '@/App'
import type { PurchaseOrder, PurchaseOrderItem, Supplier, Product } from '@/types'
import Badge from '@/components/ui/Badge'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import { formatCurrency, formatDate, generatePONumber } from '@/utils/formatters'

const statusVariant = { pending: 'warning', received: 'success', cancelled: 'danger' } as const

const PurchaseOrderDetails = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { canManage, user } = useAuth()
  const { addToast } = useAppToast()
  const isNew = id === 'new'

  const [order, setOrder] = useState<PurchaseOrder | null>(null)
  const [items, setItems] = useState<PurchaseOrderItem[]>([])
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(!isNew)
  const [saving, setSaving] = useState(false)
  const [confirmReceive, setConfirmReceive] = useState(false)
  const [confirmCancel, setConfirmCancel] = useState(false)

  // Form state for new PO
  const [form, setForm] = useState({
    supplier_id: '',
    order_date: new Date().toISOString().split('T')[0],
    expected_date: '',
    notes: '',
  })
  const [newItems, setNewItems] = useState<{ product_id: string; quantity: number; unit_price: number }[]>([
    { product_id: '', quantity: 1, unit_price: 0 }
  ])

  useEffect(() => {
    Promise.all([
      supabase.from('suppliers').select('id, name').order('name'),
      supabase.from('products').select('id, name, sku, unit_price').eq('status', 'active').order('name'),
    ]).then(([{ data: s }, { data: p }]) => {
      setSuppliers((s || []) as Supplier[])
      setProducts((p || []) as Product[])
    })

    if (!isNew && id) {
      Promise.all([
        supabase.from('purchase_orders').select('*, supplier:suppliers(name)').eq('id', id).single(),
        supabase.from('purchase_order_items').select('*, product:products(name, sku)').eq('purchase_order_id', id),
      ]).then(([{ data: o }, { data: i }]) => {
        setOrder(o as PurchaseOrder)
        setItems((i || []) as PurchaseOrderItem[])
        setLoading(false)
      })
    }
  }, [id, isNew])

  const addItem = () => setNewItems(prev => [...prev, { product_id: '', quantity: 1, unit_price: 0 }])
  const removeItem = (i: number) => setNewItems(prev => prev.filter((_, idx) => idx !== i))
  const updateItem = (i: number, field: string, value: string | number) => {
    setNewItems(prev => prev.map((item, idx) => {
      if (idx !== i) return item
      const updated = { ...item, [field]: value }
      if (field === 'product_id') {
        const p = products.find(p => p.id === value)
        if (p) updated.unit_price = p.unit_price
      }
      return updated
    }))
  }

  const totalAmount = newItems.reduce((s, i) => s + i.quantity * i.unit_price, 0)

  const handleCreatePO = async () => {
    if (!form.supplier_id || newItems.some(i => !i.product_id || i.quantity <= 0)) {
      addToast('error', 'Please fill all required fields')
      return
    }
    setSaving(true)
    const poNumber = generatePONumber()
    const { data: po, error } = await supabase.from('purchase_orders').insert({
      po_number: poNumber,
      supplier_id: form.supplier_id,
      order_date: form.order_date,
      expected_date: form.expected_date || null,
      notes: form.notes || null,
      total_amount: totalAmount,
      status: 'pending',
    }).select().single()

    if (error || !po) { addToast('error', 'Failed to create PO'); setSaving(false); return }

    const itemsPayload = newItems.map(i => ({
      purchase_order_id: po.id,
      product_id: i.product_id,
      quantity: i.quantity,
      unit_price: i.unit_price,
      subtotal: i.quantity * i.unit_price,
    }))

    await supabase.from('purchase_order_items').insert(itemsPayload)
    addToast('success', `Purchase Order ${poNumber} created`)
    navigate(`/purchase-orders/${po.id}`)
    setSaving(false)
  }

  const handleReceive = async () => {
    if (!order || !id) return
    setSaving(true)
    // Update PO status
    await supabase.from('purchase_orders').update({ status: 'received' }).eq('id', id)

    // Stock in for each item + create transactions
    for (const item of items) {
      const { data: product } = await supabase.from('products').select('quantity').eq('id', item.product_id).single()
      if (product) {
        await supabase.from('products').update({ quantity: product.quantity + item.quantity }).eq('id', item.product_id)
        await supabase.from('inventory_transactions').insert({
          product_id: item.product_id,
          type: 'stock_in',
          quantity: item.quantity,
          note: `Received from PO: ${order.po_number}`,
          created_by: user?.id,
        })
      }
    }

    addToast('success', 'Purchase order received & stock updated')
    setOrder(prev => prev ? { ...prev, status: 'received' } : null)
    setConfirmReceive(false)
    setSaving(false)
  }

  const handleCancel = async () => {
    if (!id) return
    await supabase.from('purchase_orders').update({ status: 'cancelled' }).eq('id', id)
    setOrder(prev => prev ? { ...prev, status: 'cancelled' } : null)
    addToast('success', 'Purchase order cancelled')
    setConfirmCancel(false)
  }

  const inputClass = "w-full px-3 py-2.5 text-sm bg-surface-800 border border-surface-700 rounded-lg text-white placeholder-surface-500 focus:outline-none focus:border-primary-500"
  const labelClass = "block text-xs font-medium text-surface-400 mb-1.5"

  if (loading) return <div className="flex justify-center items-center h-64"><LoadingSpinner /></div>

  // New PO form
  if (isNew) return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="p-2 rounded-lg text-surface-400 hover:text-white hover:bg-surface-800 transition-colors">
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 className="text-xl font-bold text-white">New Purchase Order</h1>
          <p className="text-sm text-surface-400 mt-0.5">Create a new purchase order</p>
        </div>
      </div>

      <div className="bg-surface-900 border border-surface-800 rounded-xl p-5 space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <label className={labelClass}>Supplier *</label>
            <select value={form.supplier_id} onChange={e => setForm(f => ({ ...f, supplier_id: e.target.value }))} className={inputClass}>
              <option value="">Select supplier</option>
              {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div>
            <label className={labelClass}>Order Date</label>
            <input type="date" value={form.order_date} onChange={e => setForm(f => ({ ...f, order_date: e.target.value }))} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Expected Date</label>
            <input type="date" value={form.expected_date} onChange={e => setForm(f => ({ ...f, expected_date: e.target.value }))} className={inputClass} />
          </div>
          <div className="col-span-2">
            <label className={labelClass}>Notes</label>
            <textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} rows={2} className={inputClass} />
          </div>
        </div>
      </div>

      {/* Items */}
      <div className="bg-surface-900 border border-surface-800 rounded-xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-surface-300">Order Items</h3>
          <button onClick={addItem} className="flex items-center gap-1.5 text-xs text-primary-400 hover:text-primary-300">
            <Plus size={14} /> Add Item
          </button>
        </div>
        {newItems.map((item, i) => (
          <div key={i} className="grid grid-cols-12 gap-2 items-end">
            <div className="col-span-5">
              {i === 0 && <label className={labelClass}>Product</label>}
              <select value={item.product_id} onChange={e => updateItem(i, 'product_id', e.target.value)} className={inputClass}>
                <option value="">Select product</option>
                {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div className="col-span-3">
              {i === 0 && <label className={labelClass}>Qty</label>}
              <input type="number" min="1" value={item.quantity} onChange={e => updateItem(i, 'quantity', parseInt(e.target.value) || 1)} className={inputClass} />
            </div>
            <div className="col-span-3">
              {i === 0 && <label className={labelClass}>Unit Price</label>}
              <input type="number" step="0.01" value={item.unit_price} onChange={e => updateItem(i, 'unit_price', parseFloat(e.target.value) || 0)} className={inputClass} />
            </div>
            <div className="col-span-1">
              {newItems.length > 1 && (
                <button onClick={() => removeItem(i)} className="p-2.5 rounded-lg text-surface-500 hover:text-red-400 hover:bg-red-500/10 transition-colors">
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          </div>
        ))}
        <div className="border-t border-surface-700 pt-3 flex justify-end">
          <p className="text-sm font-semibold text-white">Total: {formatCurrency(totalAmount)}</p>
        </div>
      </div>

      <div className="flex gap-3">
        <button onClick={() => navigate(-1)} className="px-4 py-2.5 text-sm font-medium rounded-lg border border-surface-600 text-surface-300 hover:text-white transition-colors">Cancel</button>
        <button onClick={handleCreatePO} disabled={saving} className="px-6 py-2.5 text-sm font-semibold rounded-lg bg-primary-600 hover:bg-primary-500 disabled:opacity-60 text-white transition-colors">
          {saving ? 'Creating...' : 'Create Purchase Order'}
        </button>
      </div>
    </div>
  )

  if (!order) return <div className="text-surface-400">Order not found</div>

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-2 rounded-lg text-surface-400 hover:text-white hover:bg-surface-800 transition-colors">
            <ArrowLeft size={18} />
          </button>
          <div>
            <h1 className="text-xl font-bold text-white font-mono">{order.po_number}</h1>
            <p className="text-sm text-surface-400 mt-0.5">{(order.supplier as any)?.name}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={statusVariant[order.status]} className="capitalize text-sm px-3 py-1">{order.status}</Badge>
          {canManage && order.status === 'pending' && (
            <>
              <button onClick={() => setConfirmReceive(true)} className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold rounded-lg transition-colors">
                <CheckCircle size={15} /> Receive
              </button>
              <button onClick={() => setConfirmCancel(true)} className="flex items-center gap-2 px-4 py-2 bg-red-600/20 hover:bg-red-600/30 text-red-400 text-sm font-semibold rounded-lg border border-red-500/30 transition-colors">
                <XCircle size={15} /> Cancel
              </button>
            </>
          )}
        </div>
      </div>

      {/* Order Info */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: 'Order Date', value: formatDate(order.order_date) },
          { label: 'Expected Date', value: order.expected_date ? formatDate(order.expected_date) : '—' },
          { label: 'Total Amount', value: formatCurrency(order.total_amount) },
          { label: 'Items', value: items.length.toString() },
        ].map(({ label, value }) => (
          <div key={label} className="bg-surface-900 border border-surface-800 rounded-xl p-4">
            <p className="text-xs text-surface-500 mb-1">{label}</p>
            <p className="text-sm font-semibold text-surface-200">{value}</p>
          </div>
        ))}
      </div>

      {/* Items table */}
      <div className="bg-surface-900 border border-surface-800 rounded-xl p-5">
        <h3 className="text-sm font-semibold text-surface-300 mb-4">Order Items</h3>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-surface-700">
              {['Product', 'SKU', 'Qty', 'Unit Price', 'Subtotal'].map(h => (
                <th key={h} className="text-left py-2 px-3 text-xs font-semibold text-surface-400 uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-800">
            {items.map(item => (
              <tr key={item.id}>
                <td className="py-2.5 px-3 font-medium text-surface-200">{(item.product as any)?.name || '—'}</td>
                <td className="py-2.5 px-3 font-mono text-xs text-surface-500">{(item.product as any)?.sku}</td>
                <td className="py-2.5 px-3 text-surface-300">{item.quantity}</td>
                <td className="py-2.5 px-3 text-surface-300">{formatCurrency(item.unit_price)}</td>
                <td className="py-2.5 px-3 font-semibold text-surface-200">{formatCurrency(item.subtotal)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t border-surface-700">
              <td colSpan={4} className="py-3 px-3 text-sm font-semibold text-surface-300 text-right">Total</td>
              <td className="py-3 px-3 text-base font-bold text-white">{formatCurrency(order.total_amount)}</td>
            </tr>
          </tfoot>
        </table>
        {order.notes && (
          <div className="mt-4 pt-4 border-t border-surface-700">
            <p className="text-xs text-surface-500 mb-1">Notes</p>
            <p className="text-sm text-surface-400">{order.notes}</p>
          </div>
        )}
      </div>

      <ConfirmDialog isOpen={confirmReceive} onConfirm={handleReceive} onCancel={() => setConfirmReceive(false)} title="Receive Purchase Order" message="This will update stock levels for all items and cannot be undone." confirmLabel="Receive & Update Stock" />
      <ConfirmDialog isOpen={confirmCancel} onConfirm={handleCancel} onCancel={() => setConfirmCancel(false)} title="Cancel Purchase Order" message="Are you sure you want to cancel this purchase order?" confirmLabel="Cancel PO" isDestructive />
    </div>
  )
}

export default PurchaseOrderDetails