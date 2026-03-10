import { Link } from 'react-router-dom'
import { Warehouse } from 'lucide-react'

const NotFound = () => (
  <div className="min-h-screen bg-surface-950 flex items-center justify-center p-4">
    <div className="text-center">
      <div className="inline-flex p-4 rounded-2xl bg-surface-900 border border-surface-800 text-surface-600 mb-5">
        <Warehouse size={36} />
      </div>
      <p className="text-6xl font-bold text-surface-700 mb-2">404</p>
      <h1 className="text-xl font-bold text-white mb-2">Page Not Found</h1>
      <p className="text-surface-400 text-sm mb-6">This page doesn't exist or you don't have access.</p>
      <Link to="/dashboard" className="px-5 py-2.5 bg-primary-600 hover:bg-primary-500 text-white text-sm font-semibold rounded-lg transition-colors">
        Back to Dashboard
      </Link>
    </div>
  </div>
)

export default NotFound