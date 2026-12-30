import { useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import PasswordField from '../components/PasswordField.jsx'
import { defaultSiteConfig } from '../../../config/siteConfig.js'
import { getTheme } from '../../../shared/theme.js'

const inputClasses = 'mt-2 w-full rounded-xl border bg-transparent px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:ring-2 focus:ring-indigo-500/30'

function getDisplayNameFromEmail(email) {
  const localPart = email.split('@')[0].replace(/[._+-]+/g, ' ').trim()
  if (!localPart) return 'there'

  return localPart
    .split(/\s+/)
    .map((part) => `${part.charAt(0).toUpperCase()}${part.slice(1).toLowerCase()}`)
    .join(' ')
}

export default function AuthPage({
  variant = 'login',
  mode = 'dark',
  theme: themeOverrides,
  roles = defaultSiteConfig.navbar.roles,
  onLogin,
  onRegister,
}) {
  const theme = getTheme(mode, themeOverrides)
  const [searchParams] = useSearchParams()
  const location = useLocation()
  const navigate = useNavigate()
  const roleValue = searchParams.get('role')
  const role = roles.find((item) => item.value === roleValue) ?? roles[0]
  const isLogin = variant === 'login'
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const registrationComplete = location.state?.registrationComplete === true

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (!isLogin && password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    const submitAuth = isLogin ? onLogin : onRegister
    if (typeof submitAuth !== 'function') {
      if (isLogin) {
        navigate(`/portal/${encodeURIComponent(role.value)}`, {
          replace: true,
          state: { name: getDisplayNameFromEmail(email) },
        })
      } else {
        setError('Registration could not be completed. Please try again later.')
      }
      return
    }

    setIsSubmitting(true)
    try {
      const result = await submitAuth(isLogin
        ? { role: role.value, email, password }
        : { role: role.value, name, email, password })

      if (isLogin) {
        const displayName = result?.user?.name || result?.name || getDisplayNameFromEmail(email)
        navigate(`/portal/${encodeURIComponent(role.value)}`, {
          replace: true,
          state: { name: displayName },
        })
      } else {
        navigate(`/login?role=${encodeURIComponent(role.value)}`, {
          replace: true,
          state: { registrationComplete: true },
        })
      }
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Unable to complete the request.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section
      data-mode={mode}
      className={`mx-auto flex w-full max-w-7xl flex-1 items-center justify-center px-4 py-12 sm:px-6 lg:px-8 ${theme.pageText}`}
    >
      <div className={`w-full max-w-md rounded-3xl border p-6 shadow-xl sm:p-8 ${theme.pageSurface} ${theme.panelShadow}`}>
        <Link
          to="/#home"
          className={`inline-flex text-sm font-semibold ${theme.accentStrong} ${theme.accentHover}`}
        >
          ← Back to home
        </Link>

        <div className="mt-7">
          <p className={`text-sm font-semibold uppercase tracking-[0.16em] ${theme.accent}`}>
            {role.label} portal
          </p>
          <h1 className={`mt-2 text-3xl font-bold tracking-tight ${theme.textPrimary}`}>
            {isLogin ? 'Welcome back' : 'Create your account'}
          </h1>
          <p className={`mt-2 text-sm leading-6 ${theme.textBody}`}>
            {isLogin
              ? 'Sign in to continue to your campus space.'
              : 'Register with your campus email to get started.'}
          </p>
        </div>

        {isLogin && registrationComplete && (
          <p role="status" className="mt-4 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3 text-sm text-emerald-700 dark:text-emerald-300">
            Registration request completed. You can now sign in.
          </p>
        )}

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          {!isLogin && (
            <label className={`block text-sm font-medium ${theme.textStrong}`}>
              Full name
              <input
                className={`${inputClasses} ${theme.border} ${theme.textStrong}`}
                type="text"
                name="name"
                autoComplete="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
              />
            </label>
          )}

          <label className={`block text-sm font-medium ${theme.textStrong}`}>
            Email
            <input
              className={`${inputClasses} ${theme.border} ${theme.textStrong}`}
              type="email"
              name="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>

          <PasswordField
            label="Password"
            value={password}
            onChange={setPassword}
            visible={showPassword}
            onToggle={() => setShowPassword((visible) => !visible)}
            autoComplete={isLogin ? 'current-password' : 'new-password'}
            theme={theme}
          />

          {!isLogin && (
            <PasswordField
              label="Confirm password"
              value={confirmPassword}
              onChange={setConfirmPassword}
              visible={showConfirmPassword}
              onToggle={() => setShowConfirmPassword((visible) => !visible)}
              autoComplete="new-password"
              theme={theme}
            />
          )}

          {error && <p role="alert" className="text-sm text-red-600 dark:text-red-300">{error}</p>}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-wait disabled:opacity-60"
          >
            {isSubmitting ? 'Please wait…' : isLogin ? 'Log in' : 'Create account'}
          </button>
        </form>

        <p className={`mt-6 text-center text-sm ${theme.textBody}`}>
          {isLogin ? 'New to Nexus Campus?' : 'Already registered?'}{' '}
          <Link
            className={`font-semibold ${theme.accentStrong} ${theme.accentHover}`}
            to={`/${isLogin ? 'register' : 'login'}?role=${encodeURIComponent(role.value)}`}
          >
            {isLogin ? 'Register' : 'Log in'}
          </Link>
        </p>
      </div>
    </section>
  )
}
