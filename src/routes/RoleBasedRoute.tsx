import { Navigate } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import type { UserRole } from '@/types'

interface Props {
  children: React.ReactNode
  allowedRoles: UserRole[]
}

const RoleBasedRoute = ({ children, allowedRoles }: Props) => {
  const { role } = useAuth()
  if (!role || !allowedRoles.includes(role)) return <Navigate to="/dashboard" replace />
  return <>{children}</>
}

export default RoleBasedRoute