import { getTheme } from '../theme.js'
import { useNavigate } from 'react-router-dom'

export default function PortalWorkInProgressPage({
  mode = 'dark',
  name = 'there',
  roleLabel = 'Campus portal',
  instituteName,
  theme: themeOverrides,
  onSignOut,
}) {
  const theme = getTheme(mode, themeOverrides)
  const navigate = useNavigate()

  async function handleSignOut() {
    await onSignOut()
    navigate('/', { replace: true })
  }

  return (
    <main
      data-mode={mode}
      className={`relative grid min-h-screen place-items-center px-6 text-center ${theme.pageBackground} ${theme.pageText}`}
    >
      {onSignOut && (
        <button
          type="button"
          onClick={() => void handleSignOut()}
          className={`absolute right-6 top-6 border px-4 py-2 text-sm font-semibold ${theme.pageSurface} ${theme.textPrimary}`}
        >
          Sign out
        </button>
      )}
      <div className="max-w-xl">
        <p className={`text-xs font-semibold uppercase tracking-[0.18em] ${theme.accent}`}>{roleLabel}</p>
        <h1 className={`mt-3 font-serif text-3xl font-semibold ${theme.textPrimary}`}>Work in progress</h1>
        <p className={`mt-3 text-sm leading-6 ${theme.textBody}`}>
          {instituteName ? `${instituteName} · ` : ''}Hello, {name}. This workspace is being prepared.
        </p>
      </div>
    </main>
  )
}
