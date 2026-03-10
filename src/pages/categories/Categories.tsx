import { useEffect, useState, useCallback } from 'react'
import { Plus, Edit, Trash2 } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/hooks/useAuth'
import { useAppToast } from '@/App'
import type { Category } from '@/types'
import Modal from '@/components/ui/Modal'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import SearchBar from '@/components/ui/SearchBar'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import EmptyState from '@/components/ui/EmptyState'
import { formatDate } from '@/utils/formatters'

const Categories = () => {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editItem, setEditItem] = useState<Category | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [form, setForm] = useState({ name: '', description: '' })
  const [saving, setSaving] = useState(false)
  const { canManage } = useAuth()
  const { addToast } = useAppToast()

  const fetchCategories = useCallback(async () => {
    setLoading(true)
    const { data } = await supabase
      .from('categories')
      .select('*')
      .order('name')
    setCategories(data || [])
    setLoading(false)
  }, [])

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { fetchCategories() }, [fetchCategories])

  const openAdd = () => { setEditItem(null); setForm({ name: '', description: '' }); setIsModalOpen(true) }
  const openEdit = (c: Category) => { setEditItem(c); setForm({ name: c.name, description: c.description || '' }); setIsModalOpen(true) }

  const handleSave = async () => {
    if (!form.name.trim()) return
    setSaving(true)
    const { error } = editItem
      ? await supabase.from('categories').update(form).eq('id', editItem.id)
      : await supabase.from('categories').insert(form)
    if (error) addToast('error', error.message)
    else { addToast('success', editItem ? 'Category updated' : 'Category created'); fetchCategories(); setIsModalOpen(false) }
    setSaving(false)
  }

  const handleDelete = async () => {
    if (!deleteId) return
    const { error } = await supabase.from('categories').delete().eq('id', deleteId)
    if (error) addToast('error', 'Cannot delete category with products')
    else { addToast('success', 'Category deleted'); fetchCategories() }
    setDeleteId(null)
  }

  const filtered = categories.filter(c => c.name.toLowerCase().includes(search.toLowerCase()))

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Categories</h1>
          <p className="text-sm text-surface-400 mt-0.5">{categories.length} categories</p>
        </div>
        {canManage && (
          <button onClick={openAdd} className="flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-500 text-white text-sm font-semibold rounded-lg transition-colors">
            <Plus size={16} /> Add Category
          </button>
        )}
      </div>

      <div className="bg-surface-900 border border-surface-800 rounded-xl p-4">
        <SearchBar value={search} onChange={setSearch} placeholder="Search categories..." />
      </div>

      <div className="bg-surface-900 border border-surface-800 rounded-xl overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-12"><LoadingSpinner /></div>
        ) : filtered.length === 0 ? (
          <EmptyState title="No categories found" />
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-surface-700">
                {['Name', 'Description', 'Created', ''].map(h => (
                  <th key={h} className="text-left py-3 px-4 text-xs font-semibold text-surface-400 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-800">
              {filtered.map((c) => (
                <tr key={c.id} className="hover:bg-surface-800/50 transition-colors">
                  <td className="py-3 px-4 font-medium text-surface-200">{c.name}</td>
                  <td className="py-3 px-4 text-surface-400">{c.description || '—'}</td>
                  <td className="py-3 px-4 text-surface-500 text-xs">{formatDate(c.created_at)}</td>
                  <td className="py-3 px-4">
                    {canManage && (
                      <div className="flex items-center gap-1">
                        <button onClick={() => openEdit(c)} className="p-1.5 rounded text-surface-500 hover:text-primary-400 hover:bg-primary-500/10 transition-colors">
                          <Edit size={14} />
                        </button>
                        <button onClick={() => setDeleteId(c.id)} className="p-1.5 rounded text-surface-500 hover:text-red-400 hover:bg-red-500/10 transition-colors">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editItem ? 'Edit Category' : 'Add Category'}>
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-surface-400 mb-1.5">Name *</label>
            <input
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              placeholder="Category name"
              className="w-full px-3 py-2.5 text-sm bg-surface-800 border border-surface-700 rounded-lg text-white placeholder-surface-500 focus:outline-none focus:border-primary-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-surface-400 mb-1.5">Description</label>
            <textarea
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              rows={3}
              placeholder="Optional description..."
              className="w-full px-3 py-2.5 text-sm bg-surface-800 border border-surface-700 rounded-lg text-white placeholder-surface-500 focus:outline-none focus:border-primary-500"
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm font-medium rounded-lg border border-surface-600 text-surface-300 hover:text-white transition-colors">
              Cancel
            </button>
            <button onClick={handleSave} disabled={saving} className="px-5 py-2 text-sm font-semibold rounded-lg bg-primary-600 hover:bg-primary-500 disabled:opacity-60 text-white transition-colors">
              {saving ? 'Saving...' : editItem ? 'Update' : 'Create'}
            </button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog isOpen={!!deleteId} onConfirm={handleDelete} onCancel={() => setDeleteId(null)} title="Delete Category" message="This will delete the category. Products using it will be unassigned." confirmLabel="Delete" isDestructive />
    </div>
  )
}

export default Categories