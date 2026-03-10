import { AlertTriangle } from 'lucide-react'

interface Props {
  isOpen: boolean
  onConfirm: () => void
  onCancel: () => void
  title: string
  message: string
  confirmLabel?: string
  isDestructive?: boolean
}

const ConfirmDialog = ({ isOpen, onConfirm, onCancel, title, message, confirmLabel = 'Confirm', isDestructive = false }: Props) => {
  if (!isOpen) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onCancel} />
      <div className="relative w-full max-w-sm bg-surface-900 border border-surface-700 rounded-xl shadow-2xl p-6">
        <div className="flex items-start gap-4">
          <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400 flex-shrink-0">
            <AlertTriangle size={20} />
          </div>
          <div>
            <h3 className="font-semibold text-white mb-1">{title}</h3>
            <p className="text-sm text-surface-400">{message}</p>
          </div>
        </div>
        <div className="flex gap-3 mt-5 justify-end">
          <button onClick={onCancel} className="px-4 py-2 text-sm font-medium rounded-lg border border-surface-600 text-surface-300 hover:text-white hover:border-surface-500 transition-colors">
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${isDestructive ? 'bg-red-600 hover:bg-red-500 text-white' : 'bg-primary-600 hover:bg-primary-500 text-white'}`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}

export default ConfirmDialog