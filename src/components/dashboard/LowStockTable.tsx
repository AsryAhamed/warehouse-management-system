import { Link } from 'react-router-dom'
import type { Product } from '@/types'
import Badge from '@/components/ui/Badge'

interface Props { products: Product[] }

const LowStockTable = ({ products }: Props) => (
  <div className="bg-surface-900 border border-surface-800 rounded-xl p-5">
    <div className="flex items-center justify-between mb-4">
      <h3 className="text-sm font-semibold text-surface-300">Low Stock Alerts</h3>
      <Link to="/products" className="text-xs text-primary-400 hover:text-primary-300">View all →</Link>
    </div>
    {products.length === 0 ? (
      <p className="text-sm text-surface-500 py-4 text-center">All products are well stocked ✓</p>
    ) : (
      <div className="space-y-2">
        {products.slice(0, 6).map((p) => (
          <div key={p.id} className="flex items-center justify-between py-2 border-b border-surface-800 last:border-0">
            <div>
              <p className="text-sm font-medium text-surface-200">{p.name}</p>
              <p className="text-xs text-surface-500">{p.sku}</p>
            </div>
            <div className="text-right">
              <Badge variant={p.quantity === 0 ? 'danger' : 'warning'}>
                {p.quantity === 0 ? 'Out of stock' : `${p.quantity} left`}
              </Badge>
              <p className="text-xs text-surface-500 mt-0.5">min: {p.reorder_level}</p>
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
)

export default LowStockTable