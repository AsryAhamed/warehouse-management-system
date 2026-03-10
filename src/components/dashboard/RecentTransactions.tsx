import type { InventoryTransaction } from '@/types'
import Badge from '@/components/ui/Badge'
import { formatDateTime } from '@/utils/formatters'
import { ArrowDownCircle, ArrowUpCircle, RefreshCw } from 'lucide-react'

interface Props { transactions: InventoryTransaction[] }

const typeConfig = {
  stock_in: { label: 'Stock In', variant: 'success' as const, icon: <ArrowDownCircle size={14} /> },
  stock_out: { label: 'Stock Out', variant: 'danger' as const, icon: <ArrowUpCircle size={14} /> },
  adjustment: { label: 'Adjustment', variant: 'info' as const, icon: <RefreshCw size={14} /> },
}

const RecentTransactions = ({ transactions }: Props) => (
  <div className="bg-surface-900 border border-surface-800 rounded-xl p-5">
    <h3 className="text-sm font-semibold text-surface-300 mb-4">Recent Transactions</h3>
    {transactions.length === 0 ? (
      <p className="text-sm text-surface-500 py-4 text-center">No transactions yet</p>
    ) : (
      <div className="space-y-2">
        {transactions.slice(0, 8).map((t) => {
          const cfg = typeConfig[t.type]
          return (
            <div key={t.id} className="flex items-center justify-between py-2 border-b border-surface-800 last:border-0">
              <div className="flex items-center gap-3">
                <div className="text-surface-400">{cfg.icon}</div>
                <div>
                  <p className="text-sm font-medium text-surface-200">{t.product?.name || 'Unknown'}</p>
                  <p className="text-xs text-surface-500">{formatDateTime(t.created_at)}</p>
                </div>
              </div>
              <div className="text-right flex items-center gap-2">
                <Badge variant={cfg.variant}>{cfg.label}</Badge>
                <span className={`text-sm font-semibold ${t.type === 'stock_in' ? 'text-emerald-400' : t.type === 'stock_out' ? 'text-red-400' : 'text-sky-400'}`}>
                  {t.type === 'stock_out' ? '-' : '+'}{t.quantity}
                </span>
              </div>
            </div>
          )
        })}
      </div>
    )}
  </div>
)

export default RecentTransactions