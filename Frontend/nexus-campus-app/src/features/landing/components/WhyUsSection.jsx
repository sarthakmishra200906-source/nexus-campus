
import { getTheme } from '../../../shared/theme.js'
import { defaultSiteConfig } from '../../../config/siteConfig.js'

export default function WhyUsSection({
  mode = 'dark',
  theme: themeOverrides,
  content = defaultSiteConfig.landing.whyUs,
}) {
  const theme = getTheme(mode, themeOverrides)

  return (
    <section
      id="why-us"
      aria-labelledby="why-us-heading"
      data-mode={mode}
      className={`scroll-mt-20 px-6 py-20 sm:px-10 sm:py-24 lg:px-16 lg:py-28 ${theme.pageBackground}`}
    >
      <div className="mx-auto max-w-[1200px]">

        {/* Section heading */}
        <div className="grid gap-8 border-b pb-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-end lg:gap-20">
          <div>
            <div className="flex items-center gap-3">
              <span className="h-px w-10 bg-[#D6A85F]" />

              <p className={`text-xs font-semibold uppercase tracking-[0.22em] ${theme.accent}`}>
                {content.eyebrow}
              </p>
            </div>

            <h2
              id="why-us-heading"
              className={`mt-6 max-w-lg font-serif text-4xl font-medium leading-tight tracking-tight sm:text-5xl ${theme.textPrimary}`}
            >
              {content.title}
            </h2>
          </div>

          <p className={`max-w-2xl text-base leading-8 sm:text-lg lg:pb-2 ${theme.textBody}`}>
            {content.description}
          </p>
        </div>

        {/* Three institutional principles */}
        <div className="mt-12 grid gap-10 md:grid-cols-3 md:gap-0">

          {content.reasons.map((reason, index) => (
            <article
              key={reason.id}
              className={`relative md:px-8 lg:px-10 ${
                index === 0 ? 'md:pl-0' : ''
              } ${
                index === content.reasons.length - 1 ? 'md:pr-0' : ''
              } ${
                index !== 0 ? `md:border-l ${theme.border}` : ''
              }`}
            >
              <span className="font-serif text-5xl font-medium tracking-tight text-[#D6A85F] sm:text-6xl">
                {String(index + 1).padStart(2, '0')}
              </span>

              <h3 className={`mt-7 font-serif text-2xl font-medium leading-snug ${theme.textPrimary}`}>
                {reason.title}
              </h3>

              <p className={`mt-4 max-w-sm text-sm leading-7 ${theme.textBody}`}>
                {reason.description}
              </p>

              <div className="mt-8 h-px w-10 bg-[#D6A85F]" />
            </article>
          ))}

        </div>

        {/* Closing statement */}
        <div className={`mt-16 border-t pt-6 ${theme.border}`}>
          <p className={`text-xs font-medium uppercase tracking-[0.18em] ${theme.textMuted}`}>
            A shared commitment to academic excellence
          </p>
        </div>

      </div>
    </section>
  )
}
