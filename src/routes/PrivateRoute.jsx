import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function PrivateRoute({ children, adminOnly = false, superAdminOnly = false }) {
  const { user, isGestor, isSuperAdmin } = useAuth()

  if (!user) return <Navigate to="/login" replace />
  if (superAdminOnly && !isSuperAdmin) return <Navigate to="/tickets" replace />
  if (adminOnly && !isGestor) return <Navigate to="/tickets" replace />

  return children
}
