import { PackageOpen } from 'lucide-react'

interface Props {
  title?: string
  description?: string
  action?: React.ReactNode
  icon?: React.ReactNode
}

const EmptyState = ({ title = 'No data found', description = 'Nothing to display here yet.', action, icon }: Props) => (
  <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
    <div className="p-4 rounded-full bg-surface-800 text-surface-500 mb-4">
      {icon || <PackageOpen size={28} />}
    </div>
    <h3 className="text-base font-semibold text-surface-300 mb-1">{title}</h3>
    <p className="text-sm text-surface-500 max-w-xs">{description}</p>
    {action && <div className="mt-4">{action}</div>}
  </div>
)

export default EmptyState