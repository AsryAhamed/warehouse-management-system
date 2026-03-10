import { useState, useEffect } from 'react'
import { Bell, AlertTriangle } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/hooks/useAuth'
import { Link } from 'react-router-dom'

const Navbar = () => {
  const { profile } = useAuth()
  const [lowStockCount, setLowStockCount] = useState(0)

  useEffect(() => {
    // Simple fallback query
    supabase
      .from('products')
      .select('id, quantity, reorder_level')
      .then(({ data }) => {
        if (data) {
          const low = data.filter(p => p.quantity <= p.reorder_level).length
          setLowStockCount(low)
        }
      })
  }, [])

  return (
    <header className="h-14 border-b border-surface-800 bg-surface-900/80 backdrop-blur-sm flex items-center justify-between px-6 sticky top-0 z-30">
      <div />
      <div className="flex items-center gap-3">
        {lowStockCount > 0 && (
          <Link to="/products?filter=low_stock" className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-medium hover:bg-amber-500/15 transition-colors">
            <AlertTriangle size={13} />
            {lowStockCount} low stock
          </Link>
        )}
        <button className="relative p-2 rounded-lg text-surface-400 hover:text-white hover:bg-surface-800 transition-colors">
          <Bell size={18} />
        </button>
        <div className="w-8 h-8 rounded-full bg-primary-500/20 flex items-center justify-center text-primary-400 text-xs font-bold">
          {profile?.full_name?.charAt(0).toUpperCase() || 'U'}
        </div>
      </div>
    </header>
  )
}

export default Navbar