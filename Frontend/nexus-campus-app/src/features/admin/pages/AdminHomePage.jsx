import { Navigate } from 'react-router-dom'
import { useAuth } from '../../auth/context/useAuth.js'
import SuperAdminDashboardPage from './SuperAdminDashboardPage.jsx'
import PortalWorkInProgressPage from '../../../shared/components/PortalWorkInProgressPage.jsx'
import PasswordResetPanel from '../../auth/components/PasswordResetPanel.jsx'

export default function AdminHomePage({ mode, theme, onModeChange }) {
  const { user, logout } = useAuth()
  if (user.role === 'super_admin') {
    return <SuperAdminDashboardPage mode={mode} onModeChange={onModeChange} />
  }
  if (user.role === 'admin') {
    return (
      <PortalWorkInProgressPage
        mode={mode}
        theme={theme}
        name={user.name}
        roleLabel="Admin workspace"
        onSignOut={logout}
        onModeChange={onModeChange}
      >
        <PasswordResetPanel />
      </PortalWorkInProgressPage>
    )
  }
  return <Navigate to="/" replace />
}
