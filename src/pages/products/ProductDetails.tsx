import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, Edit, Package } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import type { Product, InventoryTransaction } from '@/types'
import Badge from '@/components/ui/Badge'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import { formatCurrency, formatDateTime } from '@/utils/formatters'
import { useAuth } from '@/hooks/useAuth'

const ProductDetails = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { canManage } = useAuth()
  const [product, setProduct] = useState<Product | null>(null)
  const [transactions, setTransactions] = useState<InventoryTransaction[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id) return
    Promise.all([
      supabase.from('products').select('*, category:categories(name), supplier:suppliers(name)').eq('id', id).single(),
      supabase.from('inventory_transactions').select('*').eq('product_id', id).order('created_at', { ascending: false }).limit(20),
    ]).then(([{ data: p }, { data: tx }]) => {
      setProduct(p as Product)
      setTransactions((tx || []) as InventoryTransaction[])
      setLoading(false)
    })
  }, [id])

  if (loading) return <div className="flex justify-center items-center h-64"><LoadingSpinner /></div>
  if (!product) return <div className="text-surface-400">Product not found</div>

  const stockStatus = product.quantity === 0 ? 'danger' : product.quantity <= product.reorder_level ? 'warning' : 'success'
  const stockLabel = product.quantity === 0 ? 'Out of Stock' : product.quantity <= product.reorder_level ? 'Low Stock' : 'In Stock'

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-2 rounded-lg text-surface-400 hover:text-white hover:bg-surface-800 transition-colors">
            <ArrowLeft size={18} />
          </button>
          <div>
            <h1 className="text-xl font-bold text-white">{product.name}</h1>
            <p className="text-sm font-mono text-surface-400">{product.sku}</p>
          </div>
        </div>
        {canManage && (
          <Link to={`/products/${id}/edit`} className="flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-500 text-white text-sm font-semibold rounded-lg transition-colors">
            <Edit size={15} /> Edit
          </Link>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Main info */}
        <div className="lg:col-span-2 bg-surface-900 border border-surface-800 rounded-xl p-5 space-y-4">
          <div className="flex items-start justify-between">
            <div className="p-3 rounded-xl bg-primary-500/10 text-primary-400">
              <Package size={24} />
            </div>
            <div className="flex gap-2">
              <Badge variant={product.status === 'active' ? 'success' : 'neutral'} className="capitalize">{product.status}</Badge>
              <Badge variant={stockStatus}>{stockLabel}</Badge>
            </div>
          </div>

          {product.description && (
            <p className="text-sm text-surface-400">{product.description}</p>
          )}

          <div className="grid grid-cols-2 gap-3">
            {[
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              { label: 'Category', value: (product.category as any)?.name || '—' },
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              { label: 'Supplier', value: (product.supplier as any)?.name || '—' },
              { label: 'Unit Price', value: formatCurrency(product.unit_price) },
              { label: 'Unit Type', value: product.unit_type || '—' },
              { label: 'Location', value: product.location_in_warehouse || '—' },
            ].map(({ label, value }) => (
              <div key={label} className="bg-surface-800/50 rounded-lg p-3">
                <p className="text-xs text-surface-500 mb-1">{label}</p>
                <p className="text-sm font-medium text-surface-200">{value}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Stock */}
        <div className="space-y-3">
          <div className="bg-surface-900 border border-surface-800 rounded-xl p-5">
            <p className="text-xs text-surface-500 mb-2">Current Stock</p>
            <p className={`text-4xl font-bold ${product.quantity === 0 ? 'text-red-400' : product.quantity <= product.reorder_level ? 'text-amber-400' : 'text-white'}`}>
              {product.quantity}
            </p>
            <p className="text-sm text-surface-400 mt-1">{product.unit_type}</p>
          </div>
          <div className="bg-surface-900 border border-surface-800 rounded-xl p-5">
            <p className="text-xs text-surface-500 mb-2">Reorder Level</p>
            <p className="text-2xl font-bold text-surface-300">{product.reorder_level}</p>
            <p className="text-xs text-surface-500 mt-1">Trigger reorder when below this</p>
          </div>
        </div>
      </div>

      {/* Transaction history */}
      <div className="bg-surface-900 border border-surface-800 rounded-xl p-5">
        <h3 className="text-sm font-semibold text-surface-300 mb-4">Transaction History</h3>
        {transactions.length === 0 ? (
          <p className="text-sm text-surface-500 py-4 text-center">No transactions yet</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-surface-700">
                  {['Type', 'Qty', 'Note', 'Date'].map(h => (
                    <th key={h} className="text-left py-2 px-3 text-xs font-semibold text-surface-400 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-800">
                {transactions.map((t) => (
                  <tr key={t.id}>
                    <td className="py-2.5 px-3">
                      <Badge variant={t.type === 'stock_in' ? 'success' : t.type === 'stock_out' ? 'danger' : 'info'}>
                        {t.type.replace('_', ' ')}
                      </Badge>
                    </td>
                    <td className={`py-2.5 px-3 font-semibold ${t.type === 'stock_in' ? 'text-emerald-400' : t.type === 'stock_out' ? 'text-red-400' : 'text-sky-400'}`}>
                      {t.type === 'stock_out' ? '-' : '+'}{t.quantity}
                    </td>
                    <td className="py-2.5 px-3 text-surface-400">{t.note || '—'}</td>
                    <td className="py-2.5 px-3 text-surface-500 text-xs">{formatDateTime(t.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default ProductDetails