import { cn } from '@/utils/formatters'

type BadgeVariant = 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'purple'

interface Props {
  variant?: BadgeVariant
  children: React.ReactNode
  className?: string
}

const variants: Record<BadgeVariant, string> = {
  success: 'bg-emerald-500/10 text-emerald-400 ring-1 ring-emerald-500/20',
  warning: 'bg-amber-500/10 text-amber-400 ring-1 ring-amber-500/20',
  danger: 'bg-red-500/10 text-red-400 ring-1 ring-red-500/20',
  info: 'bg-sky-500/10 text-sky-400 ring-1 ring-sky-500/20',
  neutral: 'bg-surface-700/50 text-surface-300 ring-1 ring-surface-600',
  purple: 'bg-primary-500/10 text-primary-400 ring-1 ring-primary-500/20',
}

const Badge = ({ variant = 'neutral', children, className }: Props) => (
  <span className={cn('inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium', variants[variant], className)}>
    {children}
  </span>
)

export default Badge