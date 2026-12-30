import { getTheme } from '../../theme.js'

export default function Card({
  mode = 'dark',
  theme: themeOverrides,
  eyebrow,
  title,
  description,
  icon,
  children,
  className = '',
}) {
  const theme = getTheme(mode, themeOverrides)

  return (
    <article
      data-mode={mode}
      className={`h-full rounded-2xl border p-6 transition hover:-translate-y-1 hover:shadow-lg ${theme.cardSurface} ${className}`}
    >
      {icon && (
        <div aria-hidden="true" className="mb-5">
          {icon}
        </div>
      )}
      {eyebrow && (
        <p className={`text-sm font-semibold ${theme.accent}`}>
          {eyebrow}
        </p>
      )}
      <h3 className={`mt-2 text-xl font-bold tracking-tight ${theme.textPrimary}`}>
        {title}
      </h3>
      {description && (
        <p className={`mt-3 text-sm leading-6 ${theme.textBody}`}>
          {description}
        </p>
      )}
      {children && <div className="mt-5">{children}</div>}
    </article>
  )
}
