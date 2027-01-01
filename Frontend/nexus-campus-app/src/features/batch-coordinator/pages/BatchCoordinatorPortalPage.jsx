import { useAuth } from '../../auth/context/useAuth.js'
import PortalWorkInProgressPage from '../../../shared/components/PortalWorkInProgressPage.jsx'

export default function BatchCoordinatorPortalPage({ mode, theme }) {
  const { user, logout } = useAuth()
  return (
    <PortalWorkInProgressPage
      mode={mode}
      theme={theme}
      name={user.name}
      roleLabel="Batch coordinator workspace"
      instituteName={user.institute?.name}
      onSignOut={logout}
    />
  )
}
