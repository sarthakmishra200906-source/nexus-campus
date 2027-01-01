import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import { homePathForUser } from '../context/authNavigation.js'
import { useAuth } from '../context/useAuth.js'
import { apiRequest } from '../services/authApi.js'
import { workspaceStyles } from '../../../shared/theme.js'

export default function LoginPage({ audience }) {
  const { user, login, authError } = useAuth()
  const { slug: instituteSlug } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(location.state?.error || authError)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isResetMode, setIsResetMode] = useState(false)
  const [resetError, setResetError] = useState('')
  const [resetMessage, setResetMessage] = useState('')
  const [isRequestingReset, setIsRequestingReset] = useState(false)

  if (user) return <Navigate to={homePathForUser(user)} replace />

  const isAdmin = audience === 'admin'
  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)
    try {
      // The API checks this slug so institute credentials cannot be used on another institute's link.
      const signedInUser = await login({
        email,
        password,
        audience,
        ...(audience === 'institute' && instituteSlug ? { instituteSlug } : {}),
      })
      navigate(homePathForUser(signedInUser), { replace: true })
    } catch (submitError) {
      setError(submitError.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  async function requestPasswordReset(event) {
    event.preventDefault()
    setResetError('')
    setResetMessage('')
    setIsRequestingReset(true)
    try {
      const result = await apiRequest('/api/password-resets/request', {
        method: 'POST',
        body: JSON.stringify({ email }),
      })
      setResetMessage(result.message)
    } catch (requestError) {
      setResetError(requestError.message)
    } finally {
      setIsRequestingReset(false)
    }
  }

  return (
    <main className={`grid min-h-screen place-items-center px-5 py-12 ${workspaceStyles.page}`}>
      <section className={`w-full max-w-md rounded-3xl p-7 shadow-xl shadow-foreground/10 sm:p-9 ${workspaceStyles.surface}`}>
        <Link to="/" className={`text-sm font-semibold ${workspaceStyles.textAccent} hover:opacity-80`}>Nexus Campus</Link>
        <p className={`mt-8 text-xs font-semibold uppercase tracking-[0.18em] ${workspaceStyles.textMuted}`}>
          {isAdmin ? 'Platform access' : 'Campus access'}
        </p>
        <h1 className="mt-2 font-serif text-3xl font-semibold">
          {isAdmin ? 'Administrator sign in' : 'Institute sign in'}
        </h1>
        <p className={`mt-3 text-sm leading-6 ${workspaceStyles.textBody}`}>
          {isAdmin
            ? 'Sign in with credentials issued by a super administrator.'
            : instituteSlug
              ? `Sign in to ${instituteSlug.replaceAll('-', ' ')} with credentials issued by your institute administrator. Your workspace opens based on your assigned role.`
              : 'Use your institute’s unique sign-in link and credentials issued by its administrator.'}
        </p>

        {isResetMode ? (
          <form className="mt-7 space-y-5" onSubmit={requestPasswordReset}>
            <label className="block text-sm font-medium">
              Account email
              <input
                className={workspaceStyles.input}
                autoComplete="username"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </label>
            <p className={`text-sm leading-6 ${workspaceStyles.textMuted}`}>
              Eligible requests go to the account’s authorized approver. After approval, the approver receives a temporary password to share with you. Super-admin resets must be initiated by a signed-in super admin.
            </p>
            {resetError && <p role="alert" className="text-sm text-red-700">{resetError}</p>}
            {resetMessage && <p role="status" className="rounded-xl bg-soft p-3 text-sm">{resetMessage}</p>}
            <button
              type="submit"
              disabled={isRequestingReset}
              className={`w-full rounded-xl px-4 py-3 text-sm font-semibold transition disabled:cursor-wait disabled:opacity-60 ${workspaceStyles.primaryButton}`}
            >
              {isRequestingReset ? 'Submitting request…' : 'Request password reset'}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsResetMode(false)
                setResetError('')
                setResetMessage('')
              }}
              className={`w-full text-sm font-semibold ${workspaceStyles.textAccent} hover:underline`}
            >
              Back to sign in
            </button>
          </form>
        ) : (
          <form className="mt-7 space-y-5" onSubmit={handleSubmit}>
            <label className="block text-sm font-medium">
              Email
              <input
                className={workspaceStyles.input}
                autoComplete="username"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </label>
            <label className="block text-sm font-medium">
              Password
              <input
                className={workspaceStyles.input}
                autoComplete="current-password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
            </label>
            {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
            <button
              type="submit"
              disabled={isSubmitting}
              className={`w-full rounded-xl px-4 py-3 text-sm font-semibold transition disabled:cursor-wait disabled:opacity-60 ${workspaceStyles.primaryButton}`}
            >
              {isSubmitting ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
        )}

        {!isResetMode && (
          <button
            type="button"
            onClick={() => {
              setIsResetMode(true)
              setError('')
              setResetError('')
              setResetMessage('')
            }}
            className={`mt-4 text-sm font-semibold ${workspaceStyles.textAccent} hover:underline`}
          >
            Forgot password?
          </button>
        )}

        {!isAdmin && !instituteSlug && (
          <p className={`mt-6 border-t pt-5 text-sm ${workspaceStyles.textBody} ${workspaceStyles.border}`}>
            Need to register an institute?{' '}
            <Link to="/institute/register" className={`font-semibold ${workspaceStyles.textAccent} hover:underline`}>
              Submit an application
            </Link>
          </p>
        )}
      </section>
    </main>
  )
}
