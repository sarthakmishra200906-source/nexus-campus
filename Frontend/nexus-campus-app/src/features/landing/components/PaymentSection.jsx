import { Link } from 'react-router-dom'
import { getTheme } from '../../../shared/theme.js'
import { defaultSiteConfig } from '../../../config/siteConfig.js'

export default function PaymentSection({
  mode = 'dark',
  theme: themeOverrides,
  content = defaultSiteConfig.landing.payment,
}) {
  const theme = getTheme(mode, themeOverrides)

  return (
    <section
      id="payment"
      aria-labelledby="payment-heading"
      data-mode={mode}
      className={`scroll-mt-20 px-6 py-20 sm:px-10 sm:py-24 lg:px-16 lg:py-28 ${theme.pageBackground}`}
    >
      <div className="mx-auto max-w-[1200px]">
        <div className="grid gap-8 border-b pb-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-end lg:gap-20">
          <div>
            <div className="flex items-center gap-3">
              <span className="h-px w-10 bg-[#D6A85F]" />
              <p className={`text-xs font-semibold uppercase tracking-[0.22em] ${theme.accent}`}>
                {content.eyebrow}
              </p>
            </div>
            <h2
              id="payment-heading"
              className={`mt-6 max-w-lg font-serif text-4xl font-medium leading-tight tracking-tight sm:text-5xl ${theme.textPrimary}`}
            >
              {content.title}
            </h2>
          </div>
          <p className={`max-w-2xl text-base leading-8 sm:text-lg lg:pb-2 ${theme.textBody}`}>
            {content.description}
          </p>
        </div>

        <ol className="mt-10 grid gap-4 md:grid-cols-3">
          {content.steps.map((step, index) => (
            <li
              key={step.id}
              className={`relative flex min-h-56 flex-col rounded-2xl border p-6 sm:p-7 ${theme.cardSurface} ${theme.border}`}
            >
              <span className={`grid size-11 place-items-center rounded-full text-sm font-semibold ${theme.accentSurface}`}>
                {String(index + 1).padStart(2, '0')}
              </span>
              <h3 className={`mt-7 font-serif text-xl font-medium leading-snug ${theme.textPrimary}`}>
                {step.title}
              </h3>
              <p className={`mt-3 text-sm leading-7 ${theme.textBody}`}>
                {step.description}
              </p>
            </li>
          ))}
        </ol>

        <div className={`mt-6 flex flex-col gap-5 rounded-2xl border p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6 ${theme.insetSurface} ${theme.border}`}>
          <p role="note" className={`max-w-3xl text-sm leading-6 ${theme.textBody}`}>
            {content.note}
          </p>
          <Link
            to={content.action.to}
            className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            {content.action.label}
          </Link>
        </div>
      </div>
    </section>
  )
}
