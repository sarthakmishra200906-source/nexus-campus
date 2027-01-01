import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/context/useAuth.js'
import { apiRequest } from '../../auth/services/authApi.js'
import { workspaceStyles } from '../../../shared/theme.js'
import PortalLayout from '../../../shared/components/layout/PortalLayout.jsx'
import { appRouteUrl } from '../../../shared/utils/appRouteUrl.js'
import CoordinatorLeaveInbox from '../components/CoordinatorLeaveInbox.jsx'
import TimetableImportPanel from '../../timetable/components/TimetableImportPanel.jsx'

const campusRoles = [
  { value: 'student', label: 'Student' },
  { value: 'teacher', label: 'Teacher' },
  { value: 'batch_coordinator', label: 'Batch coordinator' },
]
export default function InstituteDashboardPage({
  mode = 'light',
  onModeChange,
  scheduleData = null,
  timetableError = '',
  onTimetableImport,
}) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [activeSection, setActiveSection] = useState('accounts')
  const [users, setUsers] = useState(null)
  const [error, setError] = useState('')
  const isLoading = users === null
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [resettingAccountId, setResettingAccountId] = useState('')
  const [issuedCredentials, setIssuedCredentials] = useState(null)
  const [resetCredentials, setResetCredentials] = useState(null)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState('student')
  const navigationItems = [
    { id: 'accounts', label: 'Campus accounts', icon: 'accounts' },
    { id: 'timetable', label: 'Timetable & roster', icon: 'upload' },
  ]

  const fetchUsers = useCallback(() => apiRequest('/api/institute/users'), [])

  const loadUsers = async () => {
    const result = await fetchUsers()
    setUsers(result.users)
  }

  useEffect(() => {
    let isMounted = true
    fetchUsers()
      .then((result) => {
        if (isMounted) setUsers(result.users)
      })
      .catch((loadError) => {
        if (!isMounted) return
        setError(loadError.message)
        setUsers([])
      })
    return () => {
      isMounted = false
    }
  }, [fetchUsers])

  async function createAccount(event) {
    event.preventDefault()
    setError('')
    setIssuedCredentials(null)
    setIsSubmitting(true)
    try {
      const result = await apiRequest('/api/institute/users', {
        method: 'POST',
        body: JSON.stringify({ name, email, role }),
      })
      // Keep the one-time password only in this screen's state for the handoff to the institute.
      setIssuedCredentials(result)
      setName('')
      setEmail('')
      await loadUsers()
    } catch (createError) {
      setError(createError.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  async function resetCampusPassword(account) {
    setError('')
    setResetCredentials(null)
    setResettingAccountId(account.id)
    try {
      const result = await apiRequest(
        `/api/institute/users/${encodeURIComponent(account.id)}/reset-password`,
        { method: 'POST' },
      )
      setResetCredentials(result)
    } catch (resetError) {
      setError(resetError.message)
    } finally {
      setResettingAccountId('')
    }
  }

  async function handleSignOut() {
    setError('')
    try {
      await logout()
      navigate('/', { replace: true })
    } catch (signOutError) {
      setError(signOutError.message)
    }
  }

  return (
    <PortalLayout
      roleLabel="Institute administrator"
      instituteName={user.institute?.name}
      userName={user.name}
      navigationItems={navigationItems}
      activeView={activeSection}
      placeholderVariant={activeSection === 'timetable' ? 'timetable-import' : 'accounts'}
      isLoading={activeSection === 'accounts' && isLoading}
      onNavigate={setActiveSection}
      onSignOut={handleSignOut}
      mode={mode}
      onModeChange={onModeChange}
    >
      <div className="space-y-6">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className={`text-xs font-semibold uppercase tracking-[0.16em] ${workspaceStyles.textAccent}`}>Institute operations</p>
            <h1 className="mt-2 font-serif text-2xl font-semibold sm:text-3xl">
              {activeSection === 'accounts' ? 'Campus accounts' : 'Timetable & roster'}
            </h1>
            <p className={`mt-2 max-w-2xl text-sm leading-6 ${workspaceStyles.textMuted}`}>
              {activeSection === 'accounts'
                ? 'Issue secure access for students, teachers, and batch coordinators.'
                : 'Publish one institute timetable workbook to the matching student, teacher, and batch coordinator portals.'}
            </p>
          </div>
          <div className={`rounded-2xl px-4 py-3 text-sm ${workspaceStyles.subtleSurface}`}>
            <span className={workspaceStyles.textMuted}>Schedule status</span>
            <p className={`mt-1 font-semibold ${workspaceStyles.textBody}`}>
              {scheduleData ? 'Published demo timetable' : 'Using sample schedule'}
            </p>
          </div>
        </header>

        {(error || timetableError) && (
          <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 dark:border-red-800 dark:bg-red-950 dark:text-red-100">
            {error || timetableError}
          </p>
        )}

        {activeSection === 'accounts' && (
          <>
        <section className={`mt-7 rounded-2xl p-5 sm:p-7 ${workspaceStyles.surface}`}>
          <h2 className="text-xl font-semibold">Issue campus credentials</h2>
          <p className={`mt-1 text-sm ${workspaceStyles.textMuted}`}>Accounts can be created only for this approved institute.</p>
          <form className="mt-5 grid gap-4 sm:grid-cols-3" onSubmit={createAccount}>
            <label className="text-sm font-medium">
              Full name
              <input className={workspaceStyles.input} value={name} onChange={(event) => setName(event.target.value)} maxLength={120} required />
            </label>
            <label className="text-sm font-medium">
              Email
              <input className={workspaceStyles.input} type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
            </label>
            <label className="text-sm font-medium">
              Campus role
              <select className={workspaceStyles.input} value={role} onChange={(event) => setRole(event.target.value)}>
                {campusRoles.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
              </select>
            </label>
            <button type="submit" disabled={isSubmitting} className={`rounded-xl px-5 py-3 text-sm font-semibold disabled:opacity-50 sm:col-span-3 sm:justify-self-start ${workspaceStyles.primaryButton}`}>
              {isSubmitting ? 'Creating…' : 'Create account and generate credentials'}
            </button>
          </form>

          {issuedCredentials && (
            <section className="mt-5 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
              <h3 className="font-semibold">Copy these credentials now</h3>
              <p className="mt-1">{issuedCredentials.message}</p>
              <p className="mt-3"><strong>Email:</strong> {issuedCredentials.credentials.email}</p>
              <p className="mt-1 break-all font-mono"><strong>Temporary password:</strong> {issuedCredentials.credentials.password}</p>
              <p className="mt-3">
                <strong>Institute sign-in link:</strong>{' '}
                <a className="break-all underline" href={appRouteUrl(issuedCredentials.institute.loginPath)} target="_blank" rel="noreferrer">
                  {appRouteUrl(issuedCredentials.institute.loginPath)}
                </a>
              </p>
              <button type="button" onClick={() => setIssuedCredentials(null)} className="mt-3 font-semibold underline">Dismiss</button>
            </section>
          )}
        </section>

        <section className={`mt-7 rounded-2xl p-5 sm:p-7 ${workspaceStyles.surface}`}>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold">Campus accounts</h2>
              <p className={`mt-1 text-sm ${workspaceStyles.textMuted}`}>Credentials are not stored or displayed here after creation.</p>
            </div>
            <Link to={`/institutes/${encodeURIComponent(user.institute?.slug || '')}/portal`} className={`text-sm font-semibold ${workspaceStyles.textAccent} hover:underline`}>
              Open institute portal
            </Link>
          </div>
          {resetCredentials && (
            <section className="mt-5 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-semibold">Copy this temporary password now</h3>
                  <p className="mt-1">{resetCredentials.message}</p>
                </div>
                <button type="button" onClick={() => setResetCredentials(null)} className="font-semibold underline">Dismiss</button>
              </div>
              <p className="mt-3"><strong>Name:</strong> {resetCredentials.user.name}</p>
              <p className="mt-1 break-all"><strong>Email:</strong> {resetCredentials.credentials.email}</p>
              <p className="mt-1 break-all font-mono"><strong>Temporary password:</strong> {resetCredentials.credentials.password}</p>
            </section>
          )}
          {isLoading ? (
            <p role="status" className={`mt-5 text-sm ${workspaceStyles.textBody}`}>Loading campus accounts…</p>
          ) : users.length === 0 ? (
            <p className={`mt-5 rounded-xl p-4 text-sm ${workspaceStyles.subtleSurface} ${workspaceStyles.textBody}`}>No campus accounts have been issued yet.</p>
          ) : (
            <div className={`mt-4 divide-y ${workspaceStyles.border}`}>
              {users.map((account) => (
                <article key={account.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                  <span className="font-medium">{account.name} <span className={`font-normal ${workspaceStyles.textMuted}`}>· {account.email}</span></span>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${workspaceStyles.subtleSurface} ${workspaceStyles.textAccent}`}>
                      {account.role.replaceAll('_', ' ')}
                    </span>
                    {campusRoles.some((campusRole) => campusRole.value === account.role) && (
                      <button
                        type="button"
                        disabled={Boolean(resettingAccountId)}
                        onClick={() => void resetCampusPassword(account)}
                        className={`rounded-lg px-3 py-2 text-xs font-semibold disabled:opacity-50 ${workspaceStyles.secondaryButton}`}
                      >
                        {resettingAccountId === account.id ? 'Resetting…' : 'Reset password'}
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <CoordinatorLeaveInbox instituteSlug={user.institute?.slug || ''} />
          </>
        )}

        {activeSection === 'timetable' && (
          <TimetableImportPanel scheduleData={scheduleData} onImport={onTimetableImport} />
        )}
      </div>
    </PortalLayout>
  )
}
