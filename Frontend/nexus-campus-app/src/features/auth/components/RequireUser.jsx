import { Navigate } from 'react-router-dom'
import { homePathForUser } from '../context/authNavigation.js'
import { useAuth } from '../context/useAuth.js'
import { workspaceStyles } from '../../../shared/theme.js'

export default function RequireUser({ roles, loginPath, children }) {
  const { user, isLoading, authError } = useAuth()

  if (isLoading) {
    return <main className={`grid min-h-screen place-items-center px-6 ${workspaceStyles.page}`}>Checking your session…</main>
  }

  if (!user) {
    return <Navigate to={loginPath} replace state={{ error: authError }} />
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to={homePathForUser(user)} replace />
  }

  return children
}
