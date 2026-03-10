/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState, useCallback } from 'react'
import { Plus } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/hooks/useAuth'
import { useAppToast } from '@/App'
import type { InventoryTransaction, Product } from '@/types'
import SearchBar from '@/components/ui/SearchBar'
import Badge from '@/components/ui/Badge'
import Modal from '@/components/ui/Modal'
import Pagination from '@/components/ui/Pagination'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import EmptyState from '@/components/ui/EmptyState'
import { formatDateTime } from '@/utils/formatters'
import { ITEMS_PER_PAGE } from '@/utils/constants'

const Transactions = () => {
  const [transactions, setTransactions] = useState<InventoryTransaction[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('')
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [form, setForm] = useState({ product_id: '', type: 'stock_in', quantity: '', note: '' })
  const [saving, setSaving] = useState(false)
  const { user } = useAuth()
  const { addToast } = useAppToast()

  const fetchProducts = useCallback(async () => {
    const { data } = await supabase.from('products').select('id, name, sku, quantity').eq('status', 'active').order('name')
    setProducts((data || []) as Product[])
  }, [])

  const fetchTransactions = useCallback(async () => {
    setLoading(true)
    let query = supabase
      .from('inventory_transactions')
      .select('*, product:products(name, sku)', { count: 'exact' })
      .order('created_at', { ascending: false })

    if (typeFilter) query = query.eq('type', typeFilter)

    const from = (page - 1) * ITEMS_PER_PAGE
    query = query.range(from, from + ITEMS_PER_PAGE - 1)

    const { data, count } = await query
    let result = (data || []) as InventoryTransaction[]

    if (search) {
      result = result.filter(t =>
        (t.product as any)?.name?.toLowerCase().includes(search.toLowerCase()) ||
        (t.product as any)?.sku?.toLowerCase().includes(search.toLowerCase())
      )
    }

    setTransactions(result)
    setTotal(count || 0)
    setLoading(false)
  }, [search, typeFilter, page])

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { fetchProducts() }, [fetchProducts])
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { fetchTransactions() }, [fetchTransactions])

  const handleSubmit = async () => {
    if (!form.product_id || !form.quantity) return
    const qty = parseInt(form.quantity)
    if (isNaN(qty) || qty <= 0) { addToast('error', 'Quantity must be positive'); return }

    const product = products.find(p => p.id === form.product_id)
    if (!product) return

    if (form.type === 'stock_out' && product.quantity < qty) {
      addToast('error', `Insufficient stock. Available: ${product.quantity}`)
      return
    }

    setSaving(true)

    // Update quantity
    const delta = form.type === 'stock_in' ? qty : form.type === 'stock_out' ? -qty : qty
    const newQty = product.quantity + delta

    const [txResult] = await Promise.all([
      supabase.from('inventory_transactions').insert({
        product_id: form.product_id,
        type: form.type,
        quantity: qty,
        note: form.note || null,
        created_by: user?.id,
      }),
    ])

    await supabase.from('products').update({ quantity: Math.max(0, newQty) }).eq('id', form.product_id)

    if (txResult.error) addToast('error', txResult.error.message)
    else {
      addToast('success', 'Transaction recorded')
      fetchTransactions()
      fetchProducts()
      setIsModalOpen(false)
      setForm({ product_id: '', type: 'stock_in', quantity: '', note: '' })
    }
    setSaving(false)
  }

  const typeConfig = {
    stock_in: { label: 'Stock In', variant: 'success' as const },
    stock_out: { label: 'Stock Out', variant: 'danger' as const },
    adjustment: { label: 'Adjustment', variant: 'info' as const },
  }

  const inputClass = "w-full px-3 py-2.5 text-sm bg-surface-800 border border-surface-700 rounded-lg text-white placeholder-surface-500 focus:outline-none focus:border-primary-500"

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Transactions</h1>
          <p className="text-sm text-surface-400 mt-0.5">Stock movements log</p>
        </div>
        <button onClick={() => setIsModalOpen(true)} className="flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-500 text-white text-sm font-semibold rounded-lg transition-colors">
          <Plus size={16} /> New Transaction
        </button>
      </div>

      <div className="bg-surface-900 border border-surface-800 rounded-xl p-4 flex gap-3">
        <div className="flex-1">
          <SearchBar value={search} onChange={setSearch} placeholder="Search by product..." />
        </div>
        <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)}
          className="px-3 py-2 text-sm bg-surface-800 border border-surface-600 rounded-lg text-surface-300 focus:outline-none focus:border-primary-500">
          <option value="">All Types</option>
          <option value="stock_in">Stock In</option>
          <option value="stock_out">Stock Out</option>
          <option value="adjustment">Adjustment</option>
        </select>
      </div>

      <div className="bg-surface-900 border border-surface-800 rounded-xl overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-12"><LoadingSpinner /></div>
        ) : transactions.length === 0 ? (
          <EmptyState title="No transactions found" />
        ) : (
          <>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-surface-700">
                  {['Product', 'Type', 'Quantity', 'Note', 'Date'].map(h => (
                    <th key={h} className="text-left py-3 px-4 text-xs font-semibold text-surface-400 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-800">
                {transactions.map(t => {
                  const cfg = typeConfig[t.type]
                  return (
                    <tr key={t.id} className="hover:bg-surface-800/50 transition-colors">
                      <td className="py-3 px-4">
                        <p className="font-medium text-surface-200">{(t.product as any)?.name || '—'}</p>
                        <p className="text-xs font-mono text-surface-500">{(t.product as any)?.sku}</p>
                      </td>
                      <td className="py-3 px-4"><Badge variant={cfg.variant}>{cfg.label}</Badge></td>
                      <td className={`py-3 px-4 font-semibold ${t.type === 'stock_in' ? 'text-emerald-400' : t.type === 'stock_out' ? 'text-red-400' : 'text-sky-400'}`}>
                        {t.type === 'stock_out' ? '-' : '+'}{t.quantity}
                      </td>
                      <td className="py-3 px-4 text-surface-400">{t.note || '—'}</td>
                      <td className="py-3 px-4 text-surface-500 text-xs">{formatDateTime(t.created_at)}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            <div className="px-4 pb-4">
              <Pagination page={page} totalPages={Math.ceil(total / ITEMS_PER_PAGE)} onPageChange={setPage} totalItems={total} itemsPerPage={ITEMS_PER_PAGE} />
            </div>
          </>
        )}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="New Transaction">
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-surface-400 mb-1.5">Product *</label>
            <select value={form.product_id} onChange={e => setForm(f => ({ ...f, product_id: e.target.value }))} className={inputClass}>
              <option value="">Select product</option>
              {products.map(p => <option key={p.id} value={p.id}>{p.name} (Stock: {p.quantity})</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-surface-400 mb-1.5">Transaction Type *</label>
            <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))} className={inputClass}>
              <option value="stock_in">Stock In</option>
              <option value="stock_out">Stock Out</option>
              <option value="adjustment">Adjustment</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-surface-400 mb-1.5">Quantity *</label>
            <input type="number" min="1" value={form.quantity} onChange={e => setForm(f => ({ ...f, quantity: e.target.value }))} placeholder="0" className={inputClass} />
          </div>
          <div>
            <label className="block text-xs font-medium text-surface-400 mb-1.5">Note</label>
            <textarea value={form.note} onChange={e => setForm(f => ({ ...f, note: e.target.value }))} rows={2} placeholder="Optional note..." className={inputClass} />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm font-medium rounded-lg border border-surface-600 text-surface-300 hover:text-white transition-colors">Cancel</button>
            <button onClick={handleSubmit} disabled={saving} className="px-5 py-2 text-sm font-semibold rounded-lg bg-primary-600 hover:bg-primary-500 disabled:opacity-60 text-white transition-colors">
              {saving ? 'Saving...' : 'Record Transaction'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

export default Transactions