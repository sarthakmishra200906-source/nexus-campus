import { useAuth } from '../../auth/context/useAuth.js'
import PortalWorkInProgressPage from '../../../shared/components/PortalWorkInProgressPage.jsx'

export default function StudentPortalPage({ mode, theme }) {
  const { user, logout } = useAuth()
  return (
    <PortalWorkInProgressPage
      mode={mode}
      theme={theme}
      name={user.name}
      roleLabel="Student workspace"
      instituteName={user.institute?.name}
      onSignOut={logout}
    />
  )
}
