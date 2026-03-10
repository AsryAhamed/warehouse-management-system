import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts'

interface DataPoint {
  month: string
  stock_in: number
  stock_out: number
}

interface Props {
  data: DataPoint[]
}

interface CustomTooltipProps {
  active?: boolean
  payload?: {
    name: string
    value: number
    color: string
    dataKey: string
  }[]
  label?: string
}

const CustomTooltip = ({ active, payload, label }: CustomTooltipProps) => {
  if (!active || !payload?.length) return null

  return (
    <div className="bg-surface-900 border border-surface-700 rounded-lg p-3 shadow-xl">
      <p className="text-xs text-surface-400 mb-2">{label}</p>
      {payload.map((p) => (
        <p key={p.dataKey} className="text-sm font-medium" style={{ color: p.color }}>
          {p.dataKey === 'stock_in' ? 'Stock In' : 'Stock Out'}: {p.value}
        </p>
      ))}
    </div>
  )
}

const StockMovementChart = ({ data }: Props) => (
  <div className="bg-surface-900 border border-surface-800 rounded-xl p-5">
    <h3 className="text-sm font-semibold text-surface-300 mb-4">
      Stock Movement (6 Months)
    </h3>
    <ResponsiveContainer width="100%" height={220}>
      <AreaChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
        <defs>
          <linearGradient id="colorIn" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="colorOut" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#f43f5e" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
        <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
        <Tooltip content={<CustomTooltip />} />
        <Legend
          formatter={(v) => (
            <span className="text-xs text-surface-400">
              {v === 'stock_in' ? 'Stock In' : 'Stock Out'}
            </span>
          )}
        />
        <Area type="monotone" dataKey="stock_in" stroke="#6366f1" strokeWidth={2} fill="url(#colorIn)" />
        <Area type="monotone" dataKey="stock_out" stroke="#f43f5e" strokeWidth={2} fill="url(#colorOut)" />
      </AreaChart>
    </ResponsiveContainer>
  </div>
)

export default StockMovementChart