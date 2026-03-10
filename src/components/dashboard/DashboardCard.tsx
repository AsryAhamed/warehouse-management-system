import { cn } from '@/utils/formatters'

interface Props {
  title: string
  value: string | number
  icon: React.ReactNode
  trend?: string
  trendUp?: boolean
  color?: 'blue' | 'emerald' | 'amber' | 'red' | 'purple'
}

const colors = {
  blue: { bg: 'bg-sky-500/10', text: 'text-sky-400', border: 'border-sky-500/20' },
  emerald: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/20' },
  amber: { bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/20' },
  red: { bg: 'bg-red-500/10', text: 'text-red-400', border: 'border-red-500/20' },
  purple: { bg: 'bg-primary-500/10', text: 'text-primary-400', border: 'border-primary-500/20' },
}

const DashboardCard = ({ title, value, icon, trend, trendUp, color = 'purple' }: Props) => {
  const c = colors[color]
  return (
    <div className="bg-surface-900 border border-surface-800 rounded-xl p-5 hover:border-surface-700 transition-colors">
      <div className="flex items-start justify-between mb-4">
        <div className={cn('p-2.5 rounded-lg border', c.bg, c.border, c.text)}>
          {icon}
        </div>
        {trend && (
          <span className={`text-xs font-medium ${trendUp ? 'text-emerald-400' : 'text-red-400'}`}>
            {trend}
          </span>
        )}
      </div>
      <p className="text-2xl font-bold text-white mb-1">{value}</p>
      <p className="text-sm text-surface-400">{title}</p>
    </div>
  )
}

export default DashboardCard