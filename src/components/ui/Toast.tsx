import { CheckCircle, XCircle, AlertCircle, Info, X } from 'lucide-react'
import type { ToastMessage } from '@/types'

interface Props {
  toasts: ToastMessage[]
  onRemove: (id: string) => void
}

const icons = {
  success: <CheckCircle size={16} className="text-emerald-400" />,
  error: <XCircle size={16} className="text-red-400" />,
  warning: <AlertCircle size={16} className="text-amber-400" />,
  info: <Info size={16} className="text-sky-400" />,
}

const styles = {
  success: 'border-emerald-500/30 bg-emerald-500/5',
  error: 'border-red-500/30 bg-red-500/5',
  warning: 'border-amber-500/30 bg-amber-500/5',
  info: 'border-sky-500/30 bg-sky-500/5',
}

const Toast = ({ toasts, onRemove }: Props) => (
  <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2 w-80">
    {toasts.map((t) => (
      <div key={t.id} className={`flex items-start gap-3 p-3.5 rounded-lg border backdrop-blur-sm ${styles[t.type]} animate-in slide-in-from-right`}>
        <div className="flex-shrink-0 mt-0.5">{icons[t.type]}</div>
        <p className="text-sm text-surface-200 flex-1">{t.message}</p>
        <button onClick={() => onRemove(t.id)} className="text-surface-500 hover:text-surface-300 flex-shrink-0">
          <X size={14} />
        </button>
      </div>
    ))}
  </div>
)

export default Toast