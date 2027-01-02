import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../auth/context/useAuth.js'
import { apiRequest } from '../../auth/services/authApi.js'
import { workspaceStyles } from '../../../shared/theme.js'
import { appRouteUrl } from '../../../shared/utils/appRouteUrl.js'
import { ViewTransition } from '../../../shared/components/layout/TransitionFeedback.jsx'
import PasswordResetPanel from '../../auth/components/PasswordResetPanel.jsx'

const tabs = [
  { id: 'requests', label: 'Institute requests' },
  { id: 'institutes', label: 'Institute access' },
  { id: 'staff', label: 'Platform accounts' },
  { id: 'password-resets', label: 'Password resets' },
]

const roleLabels = {
  super_admin: 'Super admin',
  admin: 'Admin',
  helpdesk: 'Helpdesk',
  institute_admin: 'Institute admin',
  student: 'Student',
  teacher: 'Teacher',
  batch_coordinator: 'Batch coordinator',
}

function CredentialNotice({ credentials, message, loginPath, onDismiss }) {
  if (!credentials) return null
  return (
    <section className="mt-6 rounded-2xl border border-amber-300 bg-amber-50 p-5 text-amber-950">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-semibold">Initial sign-in credentials</h2>
          <p className="mt-1 text-sm">{message}</p>
        </div>
        <button type="button" onClick={onDismiss} className="text-sm font-semibold underline">Dismiss</button>
      </div>
      <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
        <div><dt className="font-semibold">Email</dt><dd className="mt-1 break-all">{credentials.email}</dd></div>
        <div><dt className="font-semibold">Temporary password</dt><dd className="mt-1 break-all font-mono">{credentials.password}</dd></div>
        {loginPath && (
          <div className="sm:col-span-2">
            <dt className="font-semibold">Institute sign-in link</dt>
            <dd className="mt-1 break-all">
              <a className="underline" href={appRouteUrl(loginPath)} target="_blank" rel="noreferrer">
                {appRouteUrl(loginPath)}
              </a>
            </dd>
          </div>
        )}
      </dl>
    </section>
  )
}

export default function SuperAdminDashboardPage({ mode = 'light', onModeChange }) {
  const { user, logout } = useAuth()
  const [activeTab, setActiveTab] = useState('requests')
  const [applications, setApplications] = useState([])
  const [institutes, setInstitutes] = useState([])
  const [staff, setStaff] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [credentials, setCredentials] = useState(null)
  const [credentialMessage, setCredentialMessage] = useState('')
  const [credentialLoginPath, setCredentialLoginPath] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [staffName, setStaffName] = useState('')
  const [staffEmail, setStaffEmail] = useState('')
  const [staffRole, setStaffRole] = useState('admin')

  const fetchDashboard = useCallback(
    () => Promise.all([
      apiRequest('/api/super-admin/institute-requests'),
      apiRequest('/api/super-admin/institutes'),
      apiRequest('/api/super-admin/users'),
    ]),
    [],
  )

  const loadDashboard = async () => {
    const [requestResult, instituteResult, staffResult] = await fetchDashboard()
    setApplications(requestResult.applications)
    setInstitutes(instituteResult.institutes)
    setStaff(staffResult.users)
  }

  useEffect(() => {
    let isMounted = true
    fetchDashboard()
      .then(([requestResult, instituteResult, staffResult]) => {
        if (!isMounted) return
        setApplications(requestResult.applications)
        setInstitutes(instituteResult.institutes)
        setStaff(staffResult.users)
      })
      .catch((loadError) => {
        if (!isMounted) return
        setError(loadError.message)
        setApplications([])
        setInstitutes([])
        setStaff([])
      })
      .finally(() => {
        if (isMounted) setIsLoading(false)
      })
    return () => {
      isMounted = false
    }
  }, [fetchDashboard])

  async function reviewApplication(application, action) {
    setError('')
    setNotice('')
    setCredentials(null)
    setCredentialLoginPath('')
    setIsSubmitting(true)
    try {
      const result = await apiRequest(
        `/api/super-admin/institute-requests/${application.id}/${action}`,
        { method: 'POST' },
      )
      if (action === 'approve') {
        setCredentials(result.credentials)
        setCredentialMessage(result.message)
        setCredentialLoginPath(result.institute.loginPath)
      } else {
        setNotice(`Rejected the request from ${application.instituteName}.`)
      }
      await loadDashboard()
    } catch (actionError) {
      setError(actionError.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  async function toggleInstitute(institute) {
    setError('')
    setIsSubmitting(true)
    try {
      await apiRequest(`/api/super-admin/institutes/${institute.id}/access`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive: !institute.isActive }),
      })
      setNotice(`${institute.name} access ${institute.isActive ? 'disabled' : 'enabled'}.`)
      await loadDashboard()
    } catch (actionError) {
      setError(actionError.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  async function createStaffAccount(event) {
    event.preventDefault()
    setError('')
    setNotice('')
    setCredentials(null)
    setCredentialLoginPath('')
    setIsSubmitting(true)
    try {
      const result = await apiRequest('/api/super-admin/users', {
        method: 'POST',
        body: JSON.stringify({ name: staffName, email: staffEmail, role: staffRole }),
      })
      setCredentials(result.credentials)
      setCredentialMessage(result.message)
      setCredentialLoginPath('')
      setStaffName('')
      setStaffEmail('')
      await loadDashboard()
    } catch (actionError) {
      setError(actionError.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  async function toggleStaffAccount(account) {
    setError('')
    setIsSubmitting(true)
    try {
      await apiRequest(`/api/super-admin/users/${account.id}/access`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive: !account.isActive }),
      })
      setNotice(`${account.name} access ${account.isActive ? 'disabled' : 'enabled'}.`)
      await loadDashboard()
    } catch (actionError) {
      setError(actionError.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className={`min-h-screen px-4 py-6 sm:px-8 lg:px-12 ${workspaceStyles.page}`}>
      <div className="mx-auto max-w-7xl">
        <header className={`flex flex-wrap items-center justify-between gap-4 border-b pb-5 ${workspaceStyles.border}`}>
          <div>
            <p className={`text-xs font-semibold uppercase tracking-[0.18em] ${workspaceStyles.textMuted}`}>Nexus Campus · Platform</p>
            <h1 className="mt-1 font-serif text-3xl font-semibold">Super administrator</h1>
            <p className={`mt-1 text-sm ${workspaceStyles.textBody}`}>Signed in as {user.name}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/admin/content" className={`rounded-lg px-4 py-2 text-sm font-semibold ${workspaceStyles.secondaryButton}`}>
              Website content
            </Link>
            {onModeChange && (
              <button
                type="button"
                aria-label={`Switch to ${mode === 'dark' ? 'light' : 'dark'} mode`}
                onClick={onModeChange}
                className={`rounded-lg px-4 py-2 text-sm font-semibold ${workspaceStyles.secondaryButton}`}
              >
                {mode === 'dark' ? 'Light mode' : 'Dark mode'}
              </button>
            )}
            <button
              type="button"
              onClick={() => void logout().then(() => { window.location.href = '/' })}
              className={`rounded-lg px-4 py-2 text-sm font-semibold ${workspaceStyles.primaryButton}`}
            >
              Sign out
            </button>
          </div>
        </header>

        <section className="mt-7 grid gap-4 sm:grid-cols-3">
          {[
            ['Pending applications', applications?.length ?? 0],
            ['Institutes', institutes?.length ?? 0],
            ['Platform accounts', staff?.length ?? 0],
          ].map(([label, count]) => (
            <article key={label} className={`rounded-2xl p-5 ${workspaceStyles.surface}`}>
              <p className={`text-sm ${workspaceStyles.textMuted}`}>{label}</p>
              <p className="mt-2 font-serif text-3xl font-semibold">{isLoading ? '—' : count}</p>
            </article>
          ))}
        </section>

        <nav aria-label="Super administrator sections" className={`mt-8 flex flex-wrap gap-2 border-b pb-3 ${workspaceStyles.border}`}>
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              aria-pressed={activeTab === tab.id}
              onClick={() => { setActiveTab(tab.id); setError(''); setNotice('') }}
              className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                activeTab === tab.id ? workspaceStyles.primaryButton : workspaceStyles.secondaryButton
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        {error && <p role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">{error}</p>}
        {notice && <p role="status" className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">{notice}</p>}
        <CredentialNotice
          credentials={credentials}
          message={credentialMessage}
          loginPath={credentialLoginPath}
          onDismiss={() => {
            setCredentials(null)
            setCredentialLoginPath('')
          }}
        />

        <ViewTransition
          transitionKey={activeTab}
          isLoading={isLoading}
          placeholderVariant={`admin-${activeTab}`}
        >
          <section className={`mt-5 rounded-2xl p-5 sm:p-7 ${workspaceStyles.surface}`}>
            {activeTab === 'requests' && (
              <>
                <h2 className="text-xl font-semibold">Institute applications</h2>
                <p className={`mt-1 text-sm ${workspaceStyles.textMuted}`}>Approve an application to create its institute portal and first institute administrator.</p>
                {applications.length === 0 ? (
                  <p className={`mt-6 rounded-xl p-5 text-sm ${workspaceStyles.subtleSurface} ${workspaceStyles.textBody}`}>There are no pending applications.</p>
                ) : (
                  <div className="mt-5 grid gap-4">
                    {applications.map((application) => (
                      <article key={application.id} className={`rounded-xl border p-5 ${workspaceStyles.border}`}>
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <div>
                            <h3 className="font-semibold">{application.instituteName}</h3>
                            <p className={`mt-1 text-sm ${workspaceStyles.textBody}`}>{application.contactName} · {application.email}</p>
                            <p className={`mt-1 text-sm ${workspaceStyles.textMuted}`}>{[application.city, application.country].filter(Boolean).join(', ') || 'Location not provided'} · {application.phone}</p>
                            {application.website && <p className={`mt-1 text-sm ${workspaceStyles.textMuted}`}>{application.website}</p>}
                            {application.notes && <p className={`mt-3 whitespace-pre-wrap text-sm ${workspaceStyles.textBody}`}>{application.notes}</p>}
                          </div>
                          <div className="flex gap-2">
                            <button type="button" disabled={isSubmitting} onClick={() => void reviewApplication(application, 'approve')} className={`rounded-lg px-4 py-2 text-sm font-semibold disabled:opacity-50 ${workspaceStyles.primaryButton}`}>
                              Approve
                            </button>
                            <button type="button" disabled={isSubmitting} onClick={() => void reviewApplication(application, 'reject')} className="rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-800 hover:bg-red-50 disabled:opacity-50">
                              Reject
                            </button>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </>
            )}

            {activeTab === 'institutes' && (
              <>
                <h2 className="text-xl font-semibold">Institute access</h2>
                <p className={`mt-1 text-sm ${workspaceStyles.textMuted}`}>Each institute has its own portal address and isolated accounts.</p>
                <div className={`mt-5 divide-y ${workspaceStyles.border}`}>
                  {institutes.length === 0 && <p className={`py-5 text-sm ${workspaceStyles.textBody}`}>Approved institutes will appear here.</p>}
                  {institutes.map((institute) => (
                    <article key={institute.id} className="flex flex-wrap items-center justify-between gap-4 py-4">
                      <div>
                        <h3 className="font-semibold">{institute.name}</h3>
                        <p className={`mt-1 text-sm ${workspaceStyles.textMuted}`}>
                          <a className={`underline ${workspaceStyles.textAccent}`} href={appRouteUrl(institute.loginPath)} target="_blank" rel="noreferrer">
                            {appRouteUrl(institute.loginPath)}
                          </a> · {institute.contactEmail}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${institute.isActive ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-800'}`}>
                          {institute.isActive ? 'Active' : 'Disabled'}
                        </span>
                        <button type="button" disabled={isSubmitting} onClick={() => void toggleInstitute(institute)} className={`rounded-lg px-3 py-2 text-sm font-semibold disabled:opacity-50 ${workspaceStyles.secondaryButton}`}>
                          {institute.isActive ? 'Disable access' : 'Enable access'}
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              </>
            )}

            {activeTab === 'staff' && (
              <>
                <h2 className="text-xl font-semibold">Platform accounts</h2>
                <p className={`mt-1 text-sm ${workspaceStyles.textMuted}`}>Issue staff access for administrators and helpdesk personnel.</p>
                <form className={`mt-5 grid gap-4 rounded-xl p-4 sm:grid-cols-4 ${workspaceStyles.subtleSurface}`} onSubmit={createStaffAccount}>
                  <label className="text-sm font-medium sm:col-span-2">
                    Full name
                    <input className={workspaceStyles.input} value={staffName} onChange={(event) => setStaffName(event.target.value)} maxLength={120} required />
                  </label>
                  <label className="text-sm font-medium">
                    Email
                    <input className={workspaceStyles.input} type="email" value={staffEmail} onChange={(event) => setStaffEmail(event.target.value)} required />
                  </label>
                  <label className="text-sm font-medium">
                    Role
                    <select className={workspaceStyles.input} value={staffRole} onChange={(event) => setStaffRole(event.target.value)}>
                      <option value="admin">Admin</option>
                      <option value="helpdesk">Helpdesk</option>
                      <option value="super_admin">Super admin</option>
                    </select>
                  </label>
                  <button type="submit" disabled={isSubmitting} className={`rounded-xl px-4 py-3 text-sm font-semibold disabled:opacity-50 sm:col-span-4 sm:justify-self-start ${workspaceStyles.primaryButton}`}>
                    {isSubmitting ? 'Creating…' : 'Create account and issue credentials'}
                  </button>
                </form>
                <div className={`mt-7 divide-y ${workspaceStyles.border}`}>
                  {staff.map((account) => (
                    <article key={account.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                      <span className="font-medium">{account.name} <span className={`font-normal ${workspaceStyles.textMuted}`}>· {account.email}</span></span>
                      <div className="flex items-center gap-3">
                        <span className={workspaceStyles.textBody}>{roleLabels[account.role] || account.role}</span>
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${account.isActive ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-800'}`}>
                          {account.isActive ? 'Active' : 'Disabled'}
                        </span>
                        {account.id !== user.id && (
                          <button type="button" disabled={isSubmitting} onClick={() => void toggleStaffAccount(account)} className={`rounded-lg px-3 py-2 text-xs font-semibold disabled:opacity-50 ${workspaceStyles.secondaryButton}`}>
                            {account.isActive ? 'Disable' : 'Enable'}
                          </button>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              </>
            )}

            {activeTab === 'password-resets' && <PasswordResetPanel allowDirectReset />}
          </section>
        </ViewTransition>
      </div>
    </main>
  )
}
