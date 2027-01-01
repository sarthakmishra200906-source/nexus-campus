import { useAuth } from '../../auth/context/useAuth.js'
import PortalWorkInProgressPage from '../../../shared/components/PortalWorkInProgressPage.jsx'
import PasswordResetPanel from '../../auth/components/PasswordResetPanel.jsx'

export default function HelpdeskPortalPage({ mode, theme }) {
  const { user, logout } = useAuth()
  return (
    <PortalWorkInProgressPage
      mode={mode}
      theme={theme}
      name={user.name}
      roleLabel="Helpdesk workspace"
      onSignOut={logout}
    >
      <PasswordResetPanel />
    </PortalWorkInProgressPage>
  )
}
