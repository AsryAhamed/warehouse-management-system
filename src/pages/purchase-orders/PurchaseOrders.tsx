/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Eye } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/hooks/useAuth'
import type { PurchaseOrder } from '@/types'
import SearchBar from '@/components/ui/SearchBar'
import Badge from '@/components/ui/Badge'
import Pagination from '@/components/ui/Pagination'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import EmptyState from '@/components/ui/EmptyState'
import { formatCurrency, formatDate } from '@/utils/formatters'
import { ITEMS_PER_PAGE } from '@/utils/constants'

const statusVariant = { pending: 'warning', received: 'success', cancelled: 'danger' } as const

const PurchaseOrders = () => {
  const [orders, setOrders] = useState<PurchaseOrder[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const { canManage } = useAuth()

  const fetchOrders = useCallback(async () => {
    setLoading(true)
    let query = supabase
      .from('purchase_orders')
      .select('*, supplier:suppliers(name)', { count: 'exact' })
      .order('created_at', { ascending: false })

    if (statusFilter) query = query.eq('status', statusFilter)
    if (search) query = query.ilike('po_number', `%${search}%`)

    const from = (page - 1) * ITEMS_PER_PAGE
    query = query.range(from, from + ITEMS_PER_PAGE - 1)

    const { data, count } = await query
    setOrders((data || []) as PurchaseOrder[])
    setTotal(count || 0)
    setLoading(false)
  }, [search, statusFilter, page])

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { fetchOrders() }, [fetchOrders])

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Purchase Orders</h1>
          <p className="text-sm text-surface-400 mt-0.5">{total} orders</p>
        </div>
        {canManage && (
          <Link to="/purchase-orders/new" className="flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-500 text-white text-sm font-semibold rounded-lg transition-colors">
            <Plus size={16} /> New PO
          </Link>
        )}
      </div>

      <div className="bg-surface-900 border border-surface-800 rounded-xl p-4 flex gap-3">
        <div className="flex-1">
          <SearchBar value={search} onChange={setSearch} placeholder="Search by PO number..." />
        </div>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
          className="px-3 py-2 text-sm bg-surface-800 border border-surface-600 rounded-lg text-surface-300 focus:outline-none focus:border-primary-500">
          <option value="">All Status</option>
          <option value="pending">Pending</option>
          <option value="received">Received</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      <div className="bg-surface-900 border border-surface-800 rounded-xl overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-12"><LoadingSpinner /></div>
        ) : orders.length === 0 ? (
          <EmptyState title="No purchase orders found" />
        ) : (
          <>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-surface-700">
                  {['PO Number', 'Supplier', 'Order Date', 'Expected', 'Amount', 'Status', ''].map(h => (
                    <th key={h} className="text-left py-3 px-4 text-xs font-semibold text-surface-400 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-800">
                {orders.map(o => (
                  <tr key={o.id} className="hover:bg-surface-800/50 transition-colors">
                    <td className="py-3 px-4 font-mono text-sm font-medium text-primary-400">{o.po_number}</td>
                    <td className="py-3 px-4 text-surface-300">{(o.supplier as any)?.name || '—'}</td>
                    <td className="py-3 px-4 text-surface-400 text-xs">{formatDate(o.order_date)}</td>
                    <td className="py-3 px-4 text-surface-400 text-xs">{o.expected_date ? formatDate(o.expected_date) : '—'}</td>
                    <td className="py-3 px-4 font-medium text-surface-200">{formatCurrency(o.total_amount)}</td>
                    <td className="py-3 px-4">
                      <Badge variant={statusVariant[o.status]} className="capitalize">{o.status}</Badge>
                    </td>
                    <td className="py-3 px-4">
                      <Link to={`/purchase-orders/${o.id}`} className="p-1.5 rounded text-surface-500 hover:text-sky-400 hover:bg-sky-500/10 transition-colors inline-flex">
                        <Eye size={14} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="px-4 pb-4">
              <Pagination page={page} totalPages={Math.ceil(total / ITEMS_PER_PAGE)} onPageChange={setPage} totalItems={total} itemsPerPage={ITEMS_PER_PAGE} />
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default PurchaseOrders