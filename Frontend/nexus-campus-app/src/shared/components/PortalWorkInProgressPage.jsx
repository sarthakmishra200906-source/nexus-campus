import { getTheme } from '../theme.js'
import { useNavigate } from 'react-router-dom'

export default function PortalWorkInProgressPage({
  mode = 'dark',
  name = 'there',
  roleLabel = 'Campus portal',
  instituteName,
  theme: themeOverrides,
  onSignOut,
  onModeChange,
  children,
}) {
  const theme = getTheme(mode, themeOverrides)
  const navigate = useNavigate()
  const hasChildren = Boolean(children)

  async function handleSignOut() {
    await onSignOut()
    navigate('/', { replace: true })
  }

  return (
    <main
      data-mode={mode}
      className={`relative min-h-screen px-6 py-12 ${theme.pageBackground} ${theme.pageText}`}
    >
      {(onSignOut || onModeChange) && (
        <div className="absolute right-6 top-6 flex gap-2">
          {onModeChange && (
            <button
              type="button"
              aria-label={`Switch to ${mode === 'dark' ? 'light' : 'dark'} mode`}
              onClick={onModeChange}
              className={`border px-4 py-2 text-sm font-semibold ${theme.pageSurface} ${theme.textPrimary}`}
            >
              {mode === 'dark' ? 'Light mode' : 'Dark mode'}
            </button>
          )}
          {onSignOut && (
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className={`border px-4 py-2 text-sm font-semibold ${theme.pageSurface} ${theme.textPrimary}`}
            >
              Sign out
            </button>
          )}
        </div>
      )}
      <div className={`${hasChildren ? 'mx-auto max-w-xl text-center' : 'grid min-h-[calc(100vh-6rem)] place-items-center text-center'}`}>
        <div className="max-w-xl">
          <p className={`text-xs font-semibold uppercase tracking-[0.18em] ${theme.accent}`}>{roleLabel}</p>
          <h1 className={`mt-3 font-serif text-3xl font-semibold ${theme.textPrimary}`}>Work in progress</h1>
          <p className={`mt-3 text-sm leading-6 ${theme.textBody}`}>
            {instituteName ? `${instituteName} · ` : ''}Hello, {name}. This workspace is being prepared.
          </p>
        </div>
      </div>
      {children && <section className="mx-auto mt-10 max-w-5xl">{children}</section>}
    </main>
  )
}
