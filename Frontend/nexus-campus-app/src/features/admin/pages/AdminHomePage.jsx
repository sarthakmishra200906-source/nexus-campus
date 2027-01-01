import { Navigate } from 'react-router-dom'
import { useAuth } from '../../auth/context/useAuth.js'
import SuperAdminDashboardPage from './SuperAdminDashboardPage.jsx'
import PortalWorkInProgressPage from '../../../shared/components/PortalWorkInProgressPage.jsx'

export default function AdminHomePage({ mode, theme }) {
  const { user, logout } = useAuth()
  if (user.role === 'super_admin') return <SuperAdminDashboardPage />
  if (user.role === 'admin') {
    return <PortalWorkInProgressPage mode={mode} theme={theme} name={user.name} roleLabel="Admin workspace" onSignOut={logout} />
  }
  return <Navigate to="/" replace />
}
