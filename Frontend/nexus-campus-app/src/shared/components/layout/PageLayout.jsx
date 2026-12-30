import { Link } from 'react-router-dom'
import { getTheme } from '../../theme.js'

export default function PageLayout({ mode = 'dark', theme: themeOverrides, eyebrow, title, children }) {
  const theme = getTheme(mode, themeOverrides)

  return (
    <section
      aria-labelledby="page-heading"
      data-mode={mode}
      className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 sm:py-14 lg:px-8"
    >
      <Link
        to="/#home"
        className={`mb-8 inline-flex items-center gap-2 rounded-lg text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-4 ${theme.focusOutline} ${theme.accentStrong} ${theme.accentHover}`}
      >
        <svg aria-hidden="true" className="size-4" viewBox="0 0 20 20" fill="none">
          <path d="M12.5 4.5 7 10l5.5 5.5M7.5 10h9" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" />
        </svg>
        Back to home
      </Link>

      <div className={`rounded-3xl border p-7 shadow-sm sm:p-10 ${theme.pageSurface}`}>
        <p className={`text-sm font-semibold uppercase tracking-[0.18em] ${theme.accent}`}>
          {eyebrow}
        </p>
        <h1 id="page-heading" className={`mt-3 text-3xl font-bold tracking-tight sm:text-4xl ${theme.textPrimary}`}>
          {title}
        </h1>
        <div className={`mt-6 space-y-6 text-base leading-7 ${theme.textBody}`}>
          {children}
        </div>
      </div>
    </section>
  )
}
