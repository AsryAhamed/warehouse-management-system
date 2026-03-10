/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState, useCallback } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Plus, Edit, Trash2, Eye } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/hooks/useAuth'
import { useAppToast } from '@/App'
import type { Product } from '@/types'
import SearchBar from '@/components/ui/SearchBar'
import Badge from '@/components/ui/Badge'
import Pagination from '@/components/ui/Pagination'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import EmptyState from '@/components/ui/EmptyState'
import { formatCurrency } from '@/utils/formatters'
import { ITEMS_PER_PAGE } from '@/utils/constants'

// Define simpler types for dropdown filters
type FilterCategory = { id: string; name: string }
type FilterSupplier = { id: string; name: string }

const Products = () => {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<FilterCategory[]>([])
  const [, setSuppliers] = useState<FilterSupplier[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const { canManage } = useAuth()
  const { addToast } = useAppToast()
  const [searchParams] = useSearchParams()

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (searchParams.get('filter') === 'low_stock') setStatusFilter('low_stock')
  }, [searchParams])

  const fetchFilters = useCallback(async () => {
    const [{ data: cats }, { data: sups }] = await Promise.all([
      supabase.from('categories').select('id, name').order('name'),
      supabase.from('suppliers').select('id, name').order('name'),
    ])
    setCategories((cats || []) as FilterCategory[])
    setSuppliers((sups || []) as FilterSupplier[])
  }, [])

  const fetchProducts = useCallback(async () => {
    setLoading(true)
    let query = supabase
      .from('products')
      .select('*, category:categories(id,name), supplier:suppliers(id,name)', { count: 'exact' })
      .order('created_at', { ascending: false })

    if (search) query = query.or(`name.ilike.%${search}%,sku.ilike.%${search}%`)
    if (categoryFilter) query = query.eq('category_id', categoryFilter)
    if (statusFilter === 'active' || statusFilter === 'inactive') query = query.eq('status', statusFilter)

    const from = (page - 1) * ITEMS_PER_PAGE
    query = query.range(from, from + ITEMS_PER_PAGE - 1)

    const { data, count } = await query
    let result = (data || []) as Product[]

    if (statusFilter === 'low_stock') {
      result = result.filter(p => p.quantity <= p.reorder_level && p.quantity > 0)
    } else if (statusFilter === 'out_of_stock') {
      result = result.filter(p => p.quantity === 0)
    }

    setProducts(result)
    setTotal(count || 0)
    setLoading(false)
  }, [search, categoryFilter, statusFilter, page])

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { fetchFilters() }, [fetchFilters])
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { fetchProducts() }, [fetchProducts])

  const handleDelete = async () => {
    if (!deleteId) return
    const { error } = await supabase.from('products').delete().eq('id', deleteId)
    if (error) addToast('error', 'Failed to delete product')
    else { addToast('success', 'Product deleted'); fetchProducts() }
    setDeleteId(null)
  }

  const getStockBadge = (p: Product) => {
    if (p.quantity === 0) return <Badge variant="danger">Out of Stock</Badge>
    if (p.quantity <= p.reorder_level) return <Badge variant="warning">Low Stock</Badge>
    return <Badge variant="success">In Stock</Badge>
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Products</h1>
          <p className="text-sm text-surface-400 mt-0.5">{total} products total</p>
        </div>
        {canManage && (
          <Link to="/products/new" className="flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-500 text-white text-sm font-semibold rounded-lg transition-colors">
            <Plus size={16} /> Add Product
          </Link>
        )}
      </div>

      {/* Filters */}
      <div className="bg-surface-900 border border-surface-800 rounded-xl p-4 flex flex-wrap gap-3">
        <div className="flex-1 min-w-48">
          <SearchBar value={search} onChange={setSearch} placeholder="Search by name or SKU..." />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3 py-2 text-sm bg-surface-800 border border-surface-600 rounded-lg text-surface-300 focus:outline-none focus:border-primary-500"
        >
          <option value="">All Categories</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 text-sm bg-surface-800 border border-surface-600 rounded-lg text-surface-300 focus:outline-none focus:border-primary-500"
        >
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="low_stock">Low Stock</option>
          <option value="out_of_stock">Out of Stock</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-surface-900 border border-surface-800 rounded-xl overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-12"><LoadingSpinner /></div>
        ) : products.length === 0 ? (
          <EmptyState title="No products found" description="Try adjusting your search or filters" />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-surface-700">
                    {['SKU', 'Name', 'Category', 'Price', 'Quantity', 'Status', ''].map(h => (
                      <th key={h} className="text-left py-3 px-4 text-xs font-semibold text-surface-400 uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-800">
                  {products.map((p) => (
                    <tr key={p.id} className={`hover:bg-surface-800/50 transition-colors ${p.quantity <= p.reorder_level ? 'bg-amber-500/2' : ''}`}>
                      <td className="py-3 px-4 font-mono text-xs text-surface-400">{p.sku}</td>
                      <td className="py-3 px-4">
                        <div>
                          <p className="font-medium text-surface-200">{p.name}</p>
                          {p.location_in_warehouse && <p className="text-xs text-surface-500">{p.location_in_warehouse}</p>}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-surface-400">{(p.category as any)?.name || '—'}</td>
                      <td className="py-3 px-4 text-surface-300">{formatCurrency(p.unit_price)}</td>
                      <td className="py-3 px-4">
                        <span className={`font-semibold ${p.quantity === 0 ? 'text-red-400' : p.quantity <= p.reorder_level ? 'text-amber-400' : 'text-surface-200'}`}>
                          {p.quantity} <span className="text-surface-500 font-normal text-xs">{p.unit_type}</span>
                        </span>
                      </td>
                      <td className="py-3 px-4">{getStockBadge(p)}</td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1">
                          <Link to={`/products/${p.id}`} className="p-1.5 rounded text-surface-500 hover:text-sky-400 hover:bg-sky-500/10 transition-colors">
                            <Eye size={14} />
                          </Link>
                          {canManage && (
                            <>
                              <Link to={`/products/${p.id}/edit`} className="p-1.5 rounded text-surface-500 hover:text-primary-400 hover:bg-primary-500/10 transition-colors">
                                <Edit size={14} />
                              </Link>
                              <button onClick={() => setDeleteId(p.id)} className="p-1.5 rounded text-surface-500 hover:text-red-400 hover:bg-red-500/10 transition-colors">
                                <Trash2 size={14} />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="px-4 pb-4">
              <Pagination page={page} totalPages={Math.ceil(total / ITEMS_PER_PAGE)} onPageChange={setPage} totalItems={total} itemsPerPage={ITEMS_PER_PAGE} />
            </div>
          </>
        )}
      </div>

      <ConfirmDialog
        isOpen={!!deleteId}
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
        title="Delete Product"
        message="Are you sure you want to delete this product? This action cannot be undone."
        confirmLabel="Delete"
        isDestructive
      />
    </div>
  )
}

export default Products