/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Mail, Phone, MapPin, User } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import type { Supplier, Product } from '@/types'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import Badge from '@/components/ui/Badge'
import { formatCurrency } from '@/utils/formatters'

const SupplierDetails = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [supplier, setSupplier] = useState<Supplier | null>(null)
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id) return
    Promise.all([
      supabase.from('suppliers').select('*').eq('id', id).single(),
      supabase.from('products').select('*, category:categories(name)').eq('supplier_id', id).order('name'),
    ]).then(([{ data: s }, { data: p }]) => {
      setSupplier(s)
      setProducts((p || []) as Product[])
      setLoading(false)
    })
  }, [id])

  if (loading) return <div className="flex justify-center items-center h-64"><LoadingSpinner /></div>
  if (!supplier) return <div className="text-surface-400">Supplier not found</div>

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="p-2 rounded-lg text-surface-400 hover:text-white hover:bg-surface-800 transition-colors">
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 className="text-xl font-bold text-white">{supplier.name}</h1>
          <p className="text-sm text-surface-400 mt-0.5">{products.length} products</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-1 bg-surface-900 border border-surface-800 rounded-xl p-5 space-y-3">
          <h3 className="text-sm font-semibold text-surface-300">Contact Information</h3>
          {[
            { icon: <Mail size={14} />, value: supplier.email },
            { icon: <Phone size={14} />, value: supplier.phone },
            { icon: <User size={14} />, value: supplier.contact_person },
            { icon: <MapPin size={14} />, value: supplier.address },
          ].map(({ icon, value }, i) => value ? (
            <div key={i} className="flex items-start gap-2.5 text-sm text-surface-300">
              <span className="text-surface-500 mt-0.5 flex-shrink-0">{icon}</span>
              {value}
            </div>
          ) : null)}
          {supplier.notes && (
            <div className="pt-2 border-t border-surface-700">
              <p className="text-xs text-surface-500 mb-1">Notes</p>
              <p className="text-sm text-surface-400">{supplier.notes}</p>
            </div>
          )}
        </div>

        <div className="lg:col-span-2 bg-surface-900 border border-surface-800 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-surface-300 mb-4">Products</h3>
          {products.length === 0 ? (
            <p className="text-sm text-surface-500 py-4 text-center">No products from this supplier</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-surface-700">
                  {['SKU', 'Name', 'Category', 'Price', 'Stock', 'Status'].map(h => (
                    <th key={h} className="text-left py-2 px-3 text-xs font-semibold text-surface-400 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-800">
                {products.map(p => (
                  <tr key={p.id} className="hover:bg-surface-800/50">
                    <td className="py-2.5 px-3 font-mono text-xs text-surface-500">{p.sku}</td>
                    <td className="py-2.5 px-3 font-medium text-surface-200">{p.name}</td>
                    <td className="py-2.5 px-3 text-surface-400">{(p.category as any)?.name || '—'}</td>
                    <td className="py-2.5 px-3 text-surface-300">{formatCurrency(p.unit_price)}</td>
                    <td className="py-2.5 px-3 text-surface-300">{p.quantity}</td>
                    <td className="py-2.5 px-3">
                      <Badge variant={p.quantity === 0 ? 'danger' : p.quantity <= p.reorder_level ? 'warning' : 'success'}>
                        {p.quantity === 0 ? 'Out' : p.quantity <= p.reorder_level ? 'Low' : 'OK'}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  )
}

export default SupplierDetails