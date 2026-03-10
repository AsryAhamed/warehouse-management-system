/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Download } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import type { Product, InventoryTransaction } from '@/types'
import Badge from '@/components/ui/Badge'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import { formatCurrency, formatDate } from '@/utils/formatters'

const Reports = () => {
  const [lowStock, setLowStock] = useState<Product[]>([])
  const [transactions, setTransactions] = useState<InventoryTransaction[]>([])
  const [categoryData, setCategoryData] = useState<{ name: string; count: number; value: number }[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'inventory' | 'low_stock' | 'movements' | 'categories'>('inventory')
  const [allProducts, setAllProducts] = useState<Product[]>([])

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true)
      const [
        { data: products },
        { data: tx },
        { data: cats },
      ] = await Promise.all([
        supabase.from('products').select('*, category:categories(name), supplier:suppliers(name)').order('name'),
        supabase.from('inventory_transactions').select('*, product:products(name, sku)').order('created_at', { ascending: false }).limit(100),
        supabase.from('categories').select('id, name'),
      ])

      const prods = (products || []) as Product[]
      setAllProducts(prods)
      setLowStock(prods.filter(p => p.quantity <= p.reorder_level))
      setTransactions((tx || []) as InventoryTransaction[])

      // Category stats
      const catStats = (cats || []).map(c => {
        const catProds = prods.filter(p => p.category_id === c.id)
        return {
          name: c.name,
          count: catProds.length,
          value: catProds.reduce((s, p) => s + p.quantity * p.unit_price, 0),
        }
      }).filter(c => c.count > 0).sort((a, b) => b.count - a.count)

      setCategoryData(catStats)
      setLoading(false)
    }
    fetchAll()
  }, [])

  const exportCSV = (data: object[], filename: string) => {
    if (!data.length) return
    const keys = Object.keys(data[0])
    const csv = [keys.join(','), ...data.map(row => keys.map(k => `"${(row as any)[k] ?? ''}"`).join(','))].join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = `${filename}.csv`; a.click()
    URL.revokeObjectURL(url)
  }

  const tabs = [
    { key: 'inventory', label: 'Inventory' },
    { key: 'low_stock', label: 'Low Stock' },
    { key: 'movements', label: 'Stock Movements' },
    { key: 'categories', label: 'By Category' },
  ] as const

  if (loading) return <div className="flex justify-center items-center h-64"><LoadingSpinner /></div>

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-white">Reports</h1>
        <p className="text-sm text-surface-400 mt-0.5">Inventory and stock analytics</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-surface-900 border border-surface-800 rounded-xl p-1.5 w-fit">
        {tabs.map(t => (
          <button
            key={t.key}
            onClick={() => setActiveTab(t.key)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === t.key ? 'bg-primary-600 text-white' : 'text-surface-400 hover:text-white'}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Inventory */}
      {activeTab === 'inventory' && (
        <div className="bg-surface-900 border border-surface-800 rounded-xl overflow-hidden">
          <div className="flex items-center justify-between p-4 border-b border-surface-700">
            <h3 className="text-sm font-semibold text-surface-300">Current Inventory ({allProducts.length} products)</h3>
            <button onClick={() => exportCSV(allProducts.map(p => ({ SKU: p.sku, Name: p.name, Quantity: p.quantity, 'Unit Price': p.unit_price, 'Total Value': p.quantity * p.unit_price })), 'inventory')}
              className="flex items-center gap-2 px-3 py-1.5 text-xs text-primary-400 hover:text-primary-300 border border-primary-500/30 rounded-lg">
              <Download size={13} /> Export CSV
            </button>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-surface-700">
                {['SKU', 'Name', 'Category', 'Qty', 'Unit Price', 'Total Value', 'Status'].map(h => (
                  <th key={h} className="text-left py-3 px-4 text-xs font-semibold text-surface-400 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-800">
              {allProducts.map(p => (
                <tr key={p.id} className="hover:bg-surface-800/50">
                  <td className="py-2.5 px-4 font-mono text-xs text-surface-500">{p.sku}</td>
                  <td className="py-2.5 px-4 font-medium text-surface-200">{p.name}</td>
                  <td className="py-2.5 px-4 text-surface-400">{(p.category as any)?.name || '—'}</td>
                  <td className={`py-2.5 px-4 font-semibold ${p.quantity === 0 ? 'text-red-400' : p.quantity <= p.reorder_level ? 'text-amber-400' : 'text-surface-200'}`}>{p.quantity}</td>
                  <td className="py-2.5 px-4 text-surface-300">{formatCurrency(p.unit_price)}</td>
                  <td className="py-2.5 px-4 font-medium text-surface-200">{formatCurrency(p.quantity * p.unit_price)}</td>
                  <td className="py-2.5 px-4">
                    <Badge variant={p.quantity === 0 ? 'danger' : p.quantity <= p.reorder_level ? 'warning' : 'success'}>
                      {p.quantity === 0 ? 'Out' : p.quantity <= p.reorder_level ? 'Low' : 'OK'}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Low Stock */}
      {activeTab === 'low_stock' && (
        <div className="bg-surface-900 border border-surface-800 rounded-xl overflow-hidden">
          <div className="flex items-center justify-between p-4 border-b border-surface-700">
            <h3 className="text-sm font-semibold text-surface-300">Low Stock / Out of Stock ({lowStock.length})</h3>
            <button onClick={() => exportCSV(lowStock.map(p => ({ SKU: p.sku, Name: p.name, Quantity: p.quantity, 'Reorder Level': p.reorder_level })), 'low_stock')}
              className="flex items-center gap-2 px-3 py-1.5 text-xs text-primary-400 hover:text-primary-300 border border-primary-500/30 rounded-lg">
              <Download size={13} /> Export CSV
            </button>
          </div>
          {lowStock.length === 0 ? (
            <p className="text-center py-8 text-surface-400 text-sm">All products are well stocked ✓</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-surface-700">
                  {['SKU', 'Product', 'Current Stock', 'Reorder Level', 'Supplier', 'Status'].map(h => (
                    <th key={h} className="text-left py-3 px-4 text-xs font-semibold text-surface-400 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-800">
                {lowStock.map(p => (
                  <tr key={p.id}>
                    <td className="py-2.5 px-4 font-mono text-xs text-surface-500">{p.sku}</td>
                    <td className="py-2.5 px-4 font-medium text-surface-200">{p.name}</td>
                    <td className={`py-2.5 px-4 font-bold ${p.quantity === 0 ? 'text-red-400' : 'text-amber-400'}`}>{p.quantity}</td>
                    <td className="py-2.5 px-4 text-surface-400">{p.reorder_level}</td>
                    <td className="py-2.5 px-4 text-surface-400">{(p.supplier as any)?.name || '—'}</td>
                    <td className="py-2.5 px-4">
                      <Badge variant={p.quantity === 0 ? 'danger' : 'warning'}>
                        {p.quantity === 0 ? 'Out of Stock' : 'Low Stock'}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Movements */}
      {activeTab === 'movements' && (
        <div className="bg-surface-900 border border-surface-800 rounded-xl overflow-hidden">
          <div className="flex items-center justify-between p-4 border-b border-surface-700">
            <h3 className="text-sm font-semibold text-surface-300">Stock Movement History</h3>
            <button onClick={() => exportCSV(transactions.map(t => ({ Product: (t.product as any)?.name, Type: t.type, Quantity: t.quantity, Note: t.note, Date: formatDate(t.created_at) })), 'movements')}
              className="flex items-center gap-2 px-3 py-1.5 text-xs text-primary-400 hover:text-primary-300 border border-primary-500/30 rounded-lg">
              <Download size={13} /> Export CSV
            </button>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-surface-700">
                {['Product', 'Type', 'Quantity', 'Note', 'Date'].map(h => (
                  <th key={h} className="text-left py-3 px-4 text-xs font-semibold text-surface-400 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-800">
              {transactions.map(t => (
                <tr key={t.id} className="hover:bg-surface-800/50">
                  <td className="py-2.5 px-4 font-medium text-surface-200">{(t.product as any)?.name || '—'}</td>
                  <td className="py-2.5 px-4">
                    <Badge variant={t.type === 'stock_in' ? 'success' : t.type === 'stock_out' ? 'danger' : 'info'}>
                      {t.type.replace('_', ' ')}
                    </Badge>
                  </td>
                  <td className={`py-2.5 px-4 font-semibold ${t.type === 'stock_in' ? 'text-emerald-400' : t.type === 'stock_out' ? 'text-red-400' : 'text-sky-400'}`}>
                    {t.type === 'stock_out' ? '-' : '+'}{t.quantity}
                  </td>
                  <td className="py-2.5 px-4 text-surface-400">{t.note || '—'}</td>
                  <td className="py-2.5 px-4 text-surface-500 text-xs">{formatDate(t.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Categories */}
      {activeTab === 'categories' && (
        <div className="space-y-4">
          <div className="bg-surface-900 border border-surface-800 rounded-xl p-5">
            <h3 className="text-sm font-semibold text-surface-300 mb-4">Products by Category</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={categoryData} margin={{ top: 5, right: 20, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: 8 }} labelStyle={{ color: '#94a3b8' }} />
                <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} name="Products" />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="bg-surface-900 border border-surface-800 rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-surface-700">
                  {['Category', 'Products', 'Total Value'].map(h => (
                    <th key={h} className="text-left py-3 px-4 text-xs font-semibold text-surface-400 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-800">
                {categoryData.map(c => (
                  <tr key={c.name} className="hover:bg-surface-800/50">
                    <td className="py-3 px-4 font-medium text-surface-200">{c.name}</td>
                    <td className="py-3 px-4 text-surface-300">{c.count}</td>
                    <td className="py-3 px-4 font-semibold text-surface-200">{formatCurrency(c.value)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

export default Reports