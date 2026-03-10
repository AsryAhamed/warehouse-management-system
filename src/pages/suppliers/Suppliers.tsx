import { useEffect, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Eye, Edit, Trash2, Mail, Phone } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/hooks/useAuth'
import { useAppToast } from '@/App'
import type { Supplier } from '@/types'
import SearchBar from '@/components/ui/SearchBar'
import Modal from '@/components/ui/Modal'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import EmptyState from '@/components/ui/EmptyState'

const emptyForm = { name: '', email: '', phone: '', address: '', contact_person: '', notes: '' }

const Suppliers = () => {
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editItem, setEditItem] = useState<Supplier | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const { canManage } = useAuth()
  const { addToast } = useAppToast()

  const fetchSuppliers = useCallback(async () => {
    setLoading(true)
    const { data } = await supabase.from('suppliers').select('*').order('name')
    setSuppliers(data || [])
    setLoading(false)
  }, [])

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { fetchSuppliers() }, [fetchSuppliers])

  const openAdd = () => { setEditItem(null); setForm(emptyForm); setIsModalOpen(true) }
  const openEdit = (s: Supplier) => {
    setEditItem(s)
    setForm({ name: s.name, email: s.email || '', phone: s.phone || '', address: s.address || '', contact_person: s.contact_person || '', notes: s.notes || '' })
    setIsModalOpen(true)
  }

  const handleSave = async () => {
    if (!form.name.trim()) return
    setSaving(true)
    const payload = Object.fromEntries(Object.entries(form).map(([k, v]) => [k, v || null]))
    payload.name = form.name
    const { error } = editItem
      ? await supabase.from('suppliers').update(payload).eq('id', editItem.id)
      : await supabase.from('suppliers').insert(payload)
    if (error) addToast('error', error.message)
    else { addToast('success', editItem ? 'Supplier updated' : 'Supplier created'); fetchSuppliers(); setIsModalOpen(false) }
    setSaving(false)
  }

  const handleDelete = async () => {
    if (!deleteId) return
    const { error } = await supabase.from('suppliers').delete().eq('id', deleteId)
    if (error) addToast('error', 'Cannot delete supplier with products')
    else { addToast('success', 'Supplier deleted'); fetchSuppliers() }
    setDeleteId(null)
  }

  const filtered = suppliers.filter(s => s.name.toLowerCase().includes(search.toLowerCase()) || s.email?.toLowerCase().includes(search.toLowerCase()))

  const inputClass = "w-full px-3 py-2.5 text-sm bg-surface-800 border border-surface-700 rounded-lg text-white placeholder-surface-500 focus:outline-none focus:border-primary-500"
  const labelClass = "block text-xs font-medium text-surface-400 mb-1.5"

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Suppliers</h1>
          <p className="text-sm text-surface-400 mt-0.5">{suppliers.length} suppliers</p>
        </div>
        {canManage && (
          <button onClick={openAdd} className="flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-500 text-white text-sm font-semibold rounded-lg transition-colors">
            <Plus size={16} /> Add Supplier
          </button>
        )}
      </div>

      <div className="bg-surface-900 border border-surface-800 rounded-xl p-4">
        <SearchBar value={search} onChange={setSearch} placeholder="Search suppliers..." />
      </div>

      <div className="bg-surface-900 border border-surface-800 rounded-xl overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-12"><LoadingSpinner /></div>
        ) : filtered.length === 0 ? (
          <EmptyState title="No suppliers found" />
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-surface-700">
                {['Name', 'Contact', 'Phone', 'Address', ''].map(h => (
                  <th key={h} className="text-left py-3 px-4 text-xs font-semibold text-surface-400 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-800">
              {filtered.map((s) => (
                <tr key={s.id} className="hover:bg-surface-800/50 transition-colors">
                  <td className="py-3 px-4">
                    <p className="font-medium text-surface-200">{s.name}</p>
                    {s.contact_person && <p className="text-xs text-surface-500">{s.contact_person}</p>}
                  </td>
                  <td className="py-3 px-4">
                    {s.email && (
                      <div className="flex items-center gap-1.5 text-surface-400 text-xs">
                        <Mail size={12} />{s.email}
                      </div>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    {s.phone && (
                      <div className="flex items-center gap-1.5 text-surface-400 text-xs">
                        <Phone size={12} />{s.phone}
                      </div>
                    )}
                  </td>
                  <td className="py-3 px-4 text-surface-400 text-xs max-w-[180px] truncate">{s.address || '—'}</td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-1">
                      <Link to={`/suppliers/${s.id}`} className="p-1.5 rounded text-surface-500 hover:text-sky-400 hover:bg-sky-500/10 transition-colors">
                        <Eye size={14} />
                      </Link>
                      {canManage && (
                        <>
                          <button onClick={() => openEdit(s)} className="p-1.5 rounded text-surface-500 hover:text-primary-400 hover:bg-primary-500/10 transition-colors">
                            <Edit size={14} />
                          </button>
                          <button onClick={() => setDeleteId(s.id)} className="p-1.5 rounded text-surface-500 hover:text-red-400 hover:bg-red-500/10 transition-colors">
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
        )}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editItem ? 'Edit Supplier' : 'Add Supplier'} size="lg">
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <label className={labelClass}>Supplier Name *</label>
            <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Supplier name" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Email</label>
            <input value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="email@example.com" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Phone</label>
            <input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="+1-555-0100" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Contact Person</label>
            <input value={form.contact_person} onChange={e => setForm(f => ({ ...f, contact_person: e.target.value }))} placeholder="Contact name" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Address</label>
            <input value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} placeholder="Address" className={inputClass} />
          </div>
          <div className="col-span-2">
            <label className={labelClass}>Notes</label>
            <textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} rows={2} placeholder="Notes..." className={inputClass} />
          </div>
        </div>
        <div className="flex justify-end gap-3 pt-4">
          <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm font-medium rounded-lg border border-surface-600 text-surface-300 hover:text-white transition-colors">Cancel</button>
          <button onClick={handleSave} disabled={saving} className="px-5 py-2 text-sm font-semibold rounded-lg bg-primary-600 hover:bg-primary-500 disabled:opacity-60 text-white transition-colors">
            {saving ? 'Saving...' : editItem ? 'Update' : 'Create'}
          </button>
        </div>
      </Modal>

      <ConfirmDialog isOpen={!!deleteId} onConfirm={handleDelete} onCancel={() => setDeleteId(null)} title="Delete Supplier" message="Are you sure? This cannot be undone." confirmLabel="Delete" isDestructive />
    </div>
  )
}

export default Suppliers