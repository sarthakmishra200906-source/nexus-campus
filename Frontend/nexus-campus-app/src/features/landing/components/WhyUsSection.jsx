import Card from '../../../shared/components/ui/Card.jsx'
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
      className="scroll-mt-20 px-4 pb-24 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-6xl">
        <div className="max-w-2xl">
          <p className={`text-sm font-semibold uppercase tracking-[0.18em] ${theme.accent}`}>
            {content.eyebrow}
          </p>
          <h2
            id="why-us-heading"
            className={`mt-3 text-3xl font-bold tracking-tight sm:text-4xl ${theme.textPrimary}`}
          >
            {content.title}
          </h2>
          <p className={`mt-4 leading-7 ${theme.textBody}`}>
            {content.description}
          </p>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {content.reasons.map((reason, index) => (
            <Card
              key={reason.id}
              mode={mode}
              theme={theme}
              eyebrow={`0${index + 1}`}
              title={reason.title}
              description={reason.description}
              icon={
                <span className={`grid size-11 place-items-center rounded-xl text-sm font-bold ${theme.accentSurface}`}>
                  0{index + 1}
                </span>
              }
            />
          ))}
        </div>
      </div>
    </section>
  )
}
