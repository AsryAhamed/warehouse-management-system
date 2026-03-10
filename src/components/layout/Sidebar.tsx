import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Package, Tag, Truck, ArrowLeftRight,
  ShoppingCart, BarChart3, User, LogOut, Warehouse
} from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'

interface NavItem {
  to: string
  label: string
  icon: React.ReactNode
  roles?: string[]
}

const navItems: NavItem[] = [
  { to: '/dashboard', label: 'Dashboard', icon: <LayoutDashboard size={18} /> },
  { to: '/products', label: 'Products', icon: <Package size={18} /> },
  { to: '/categories', label: 'Categories', icon: <Tag size={18} /> },
  { to: '/suppliers', label: 'Suppliers', icon: <Truck size={18} /> },
  { to: '/transactions', label: 'Transactions', icon: <ArrowLeftRight size={18} /> },
  { to: '/purchase-orders', label: 'Purchase Orders', icon: <ShoppingCart size={18} />, roles: ['admin', 'manager'] },
  { to: '/reports', label: 'Reports', icon: <BarChart3 size={18} /> },
  { to: '/profile', label: 'Profile', icon: <User size={18} /> },
]

const Sidebar = () => {
  const { role, profile, signOut } = useAuth()
  const navigate = useNavigate()

  const handleSignOut = async () => {
    await signOut()
    navigate('/login')
  }

  const filtered = navItems.filter((item) => !item.roles || (role && item.roles.includes(role)))

  return (
    <aside className="w-60 flex-shrink-0 flex flex-col bg-surface-900 border-r border-surface-800 h-screen sticky top-0">
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-5 border-b border-surface-800">
        <div className="p-2 rounded-lg bg-primary-500/10 text-primary-400">
          <Warehouse size={20} />
        </div>
        <div>
          <p className="text-sm font-bold text-white tracking-wide">WMS</p>
          <p className="text-[10px] text-surface-500 uppercase tracking-widest">Warehouse</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-4 px-3">
        <div className="space-y-0.5">
          {filtered.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-primary-500/10 text-primary-400 border border-primary-500/20'
                    : 'text-surface-400 hover:text-surface-200 hover:bg-surface-800'
                }`
              }
            >
              {item.icon}
              {item.label}
            </NavLink>
          ))}
        </div>
      </nav>

      {/* User */}
      <div className="p-3 border-t border-surface-800">
        <div className="flex items-center gap-3 px-3 py-2.5 mb-1">
          <div className="w-8 h-8 rounded-full bg-primary-500/20 flex items-center justify-center text-primary-400 text-xs font-bold flex-shrink-0">
            {profile?.full_name?.charAt(0).toUpperCase() || 'U'}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-surface-200 truncate">{profile?.full_name || 'User'}</p>
            <p className="text-[10px] text-surface-500 capitalize">{role}</p>
          </div>
        </div>
        <button
          onClick={handleSignOut}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-surface-400 hover:text-red-400 hover:bg-red-500/5 transition-all"
        >
          <LogOut size={16} />
          Sign Out
        </button>
      </div>
    </aside>
  )
}

export default Sidebar