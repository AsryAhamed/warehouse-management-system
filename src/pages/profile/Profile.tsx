import { useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { useAppToast } from '@/App'
import { supabase } from '@/lib/supabase'
import { User, Mail, Shield } from 'lucide-react'
import Badge from '@/components/ui/Badge'
import { formatDate } from '@/utils/formatters'

const roleBadge = { admin: 'danger', manager: 'warning', staff: 'info' } as const

const Profile = () => {
  const { profile } = useAuth()
  const { addToast } = useAppToast()
  const [fullName, setFullName] = useState(profile?.full_name || '')
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    if (!profile) return
    setSaving(true)
    const { error } = await supabase.from('profiles').update({ full_name: fullName }).eq('id', profile.id)
    if (error) addToast('error', 'Failed to update profile')
    else addToast('success', 'Profile updated')
    setSaving(false)
  }

  const inputClass = "w-full px-3 py-2.5 text-sm bg-surface-800 border border-surface-700 rounded-lg text-white placeholder-surface-500 focus:outline-none focus:border-primary-500"

  return (
    <div className="max-w-lg mx-auto space-y-5">
      <div>
        <h1 className="text-xl font-bold text-white">Profile</h1>
        <p className="text-sm text-surface-400 mt-0.5">Manage your account details</p>
      </div>

      {/* Avatar card */}
      <div className="bg-surface-900 border border-surface-800 rounded-xl p-6 flex items-center gap-5">
        <div className="w-16 h-16 rounded-2xl bg-primary-500/20 flex items-center justify-center text-primary-400 text-2xl font-bold flex-shrink-0">
          {profile?.full_name?.charAt(0).toUpperCase() || 'U'}
        </div>
        <div>
          <h2 className="text-lg font-bold text-white">{profile?.full_name || 'User'}</h2>
          <p className="text-sm text-surface-400">{profile?.email}</p>
          <div className="flex items-center gap-2 mt-2">
            <Badge variant={roleBadge[profile?.role || 'staff']} className="capitalize">{profile?.role}</Badge>
            <span className="text-xs text-surface-500">Member since {profile ? formatDate(profile.created_at) : '—'}</span>
          </div>
        </div>
      </div>

      {/* Edit form */}
      <div className="bg-surface-900 border border-surface-800 rounded-xl p-6 space-y-4">
        <h3 className="text-sm font-semibold text-surface-300">Account Information</h3>

        <div>
          <label className="block text-xs font-medium text-surface-400 mb-1.5 items-center gap-1.5">
            <User size={12} /> Full Name
          </label>
          <input value={fullName} onChange={e => setFullName(e.target.value)} placeholder="Your full name" className={inputClass} />
        </div>

        <div>
          <label className="block text-xs font-medium text-surface-400 mb-1.5 items-center gap-1.5">
            <Mail size={12} /> Email
          </label>
          <input value={profile?.email || ''} readOnly className={`${inputClass} opacity-50 cursor-not-allowed`} />
          <p className="text-xs text-surface-500 mt-1">Email cannot be changed here</p>
        </div>

        <div>
          <label className="block text-xs font-medium text-surface-400 mb-1.5 items-center gap-1.5">
            <Shield size={12} /> Role
          </label>
          <input value={profile?.role || ''} readOnly className={`${inputClass} opacity-50 cursor-not-allowed capitalize`} />
          <p className="text-xs text-surface-500 mt-1">Role is assigned by administrators</p>
        </div>

        <button onClick={handleSave} disabled={saving} className="px-5 py-2.5 text-sm font-semibold rounded-lg bg-primary-600 hover:bg-primary-500 disabled:opacity-60 text-white transition-colors">
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
    </div>
  )
}

export default Profile