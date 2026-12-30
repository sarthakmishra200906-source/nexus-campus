import Card from '../../../shared/components/ui/Card.jsx'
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
      className="scroll-mt-20 px-4 pb-24 sm:px-6 lg:px-8"
    >
      <div className={`mx-auto max-w-6xl rounded-3xl border p-6 shadow-xl sm:p-10 ${theme.featureShadow} ${theme.featureSurface}`}>
        <div className="max-w-2xl">
          <p className={`text-sm font-semibold uppercase tracking-[0.18em] ${theme.accent}`}>
            {content.eyebrow}
          </p>
          <h2
            id="features-heading"
            className={`mt-3 text-3xl font-bold tracking-tight sm:text-4xl ${theme.textPrimary}`}
          >
            {content.title}
          </h2>
          <p className={`mt-4 leading-7 ${theme.textBody}`}>
            {content.description}
          </p>
        </div>

        <div className="mt-8 grid gap-4 lg:grid-cols-3">
          {content.portals.map((portal) => (
            <Card
              key={portal.id}
              mode={mode}
              theme={theme}
              eyebrow={portal.role}
              title={portal.title}
              description={portal.description}
              icon={
                <span className={`grid size-12 place-items-center rounded-xl text-sm font-bold ${theme.accentSurface}`}>
                  {portal.initials}
                </span>
              }
            >
              <ul className="space-y-3">
                {portal.features.map((feature, index) => (
                  <li
                    key={`${portal.id}-feature-${index}`}
                    className={`flex items-start gap-3 text-sm leading-6 ${theme.textBody}`}
                  >
                    <svg
                      aria-hidden="true"
                      className={`mt-1 size-4 shrink-0 ${theme.positive}`}
                      viewBox="0 0 20 20"
                      fill="none"
                    >
                      <path
                        d="m5 10 3.2 3.2L15.5 6"
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="1.8"
                      />
                    </svg>
                    {feature}
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
