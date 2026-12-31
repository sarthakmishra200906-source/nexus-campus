
import { getTheme } from '../../../shared/theme.js'
import { defaultSiteConfig } from '../../../config/siteConfig.js'

export default function FeatureSection({
  mode = 'dark',
  theme: themeOverrides,
  content = defaultSiteConfig.landing.features,
}) {
  const theme = getTheme(mode, themeOverrides)

  return (
    <section
      id="features"
      aria-labelledby="features-heading"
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
              id="features-heading"
              className={`mt-6 font-serif text-4xl font-medium leading-tight tracking-tight sm:text-5xl ${theme.textPrimary}`}
            >
              {content.title}
            </h2>
          </div>

          <p className={`max-w-2xl text-base leading-8 sm:text-lg lg:pb-2 ${theme.textBody}`}>
            {content.description}
          </p>
        </div>

        {/* Portal directory */}
        <div className="mt-5">
          {content.portals.map((portal, index) => (
            <article
              key={portal.id}
              className={`group grid gap-6 border-b py-9 transition-colors duration-300 sm:grid-cols-[72px_1fr] sm:gap-8 lg:grid-cols-[90px_1fr_1fr] lg:gap-12 lg:py-12 ${theme.border}`}
            >
              {/* Number and initials */}
              <div className="flex items-start gap-4 sm:flex-col sm:gap-3">
                <span className="font-serif text-3xl text-[#D6A85F]">
                  {String(index + 1).padStart(2, '0')}
                </span>

                <span className={`text-xs font-semibold tracking-[0.16em] ${theme.textMuted}`}>
                  {portal.initials}
                </span>
              </div>

              {/* Portal identity */}
              <div>
                <p className={`text-xs font-semibold uppercase tracking-[0.18em] ${theme.accent}`}>
                  {portal.role}
                </p>

                <h3 className={`mt-3 font-serif text-2xl font-medium leading-snug sm:text-3xl ${theme.textPrimary}`}>
                  {portal.title}
                </h3>

                <p className={`mt-4 max-w-md text-sm leading-7 ${theme.textBody}`}>
                  {portal.description}
                </p>
              </div>

              {/* Portal capabilities */}
              <div className="lg:pt-1">
                <p className={`mb-4 text-xs font-semibold uppercase tracking-[0.16em] ${theme.textMuted}`}>
                  Portal capabilities
                </p>

                <ul className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
                  {portal.features.map((feature, featureIndex) => (
                    <li
                      key={`${portal.id}-feature-${featureIndex}`}
                      className={`flex items-start gap-3 text-sm leading-6 ${theme.textBody}`}
                    >
                      <span className="mt-[9px] h-1.5 w-1.5 shrink-0 bg-[#D6A85F]" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>

        {/* Closing detail */}
        <div className="mt-8 flex items-center justify-between gap-4">
          <p className={`text-xs uppercase tracking-[0.16em] ${theme.textMuted}`}>
            One institution. Connected services.
          </p>

          <span className="h-px w-16 bg-[#D6A85F]" />
        </div>

      </div>
    </section>
  )
}
