import { Navigate, useParams } from 'react-router-dom'
import { homePathForUser } from '../../auth/context/authNavigation.js'
import { useAuth } from '../../auth/context/useAuth.js'
import InstituteDashboardPage from './InstituteDashboardPage.jsx'
import StudentPortalPage from '../../student/pages/StudentPortalPage.jsx'
import TeacherPortalPage from '../../teacher/pages/TeacherPortalPage.jsx'
import BatchCoordinatorPortalPage from '../../batch-coordinator/pages/BatchCoordinatorPortalPage.jsx'

export default function InstitutePortalPage({ mode, theme }) {
  const { slug } = useParams()
  const { user } = useAuth()

  // The URL slug is the tenant boundary; never render another institute's workspace.
  if (!user.institute || user.institute.slug !== slug) {
    return <Navigate to={homePathForUser(user)} replace />
  }
  // Each institute role shares this route and gets its own workspace from the account role.
  if (user.role === 'institute_admin') {
    return <InstituteDashboardPage />
  }
  if (user.role === 'student') return <StudentPortalPage mode={mode} theme={theme} />
  if (user.role === 'teacher') return <TeacherPortalPage mode={mode} theme={theme} />
  return <BatchCoordinatorPortalPage mode={mode} theme={theme} />
}
