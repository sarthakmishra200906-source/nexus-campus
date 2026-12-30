import { getTheme } from '../../../shared/theme.js'
import { defaultSiteConfig } from '../../../config/siteConfig.js'

export default function AboutSection({
  mode = 'dark',
  theme: themeOverrides,
  content = defaultSiteConfig.landing.about,
}) {
  const theme = getTheme(mode, themeOverrides)

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      data-mode={mode}
      className="relative z-20 -mt-20 scroll-mt-20 px-4 pb-20 sm:-mt-28 sm:px-6 lg:px-8"
    >
      <div className={`mx-auto max-w-6xl rounded-3xl border p-7 shadow-2xl backdrop-blur-xl sm:p-10 lg:p-12 ${theme.panelShadow} ${theme.aboutSurface}`}>
        <div className="grid gap-10 md:grid-cols-[1.2fr_0.8fr] md:items-center">
          <div>
            <p className={`text-sm font-semibold uppercase tracking-[0.18em] ${theme.accent}`}>
              {content.eyebrow}
            </p>
            <h2
              id="about-heading"
              className={`mt-4 text-3xl font-bold tracking-tight sm:text-4xl ${theme.textPrimary}`}
            >
              {content.title}
            </h2>
            <p className={`mt-5 max-w-2xl text-base leading-7 ${theme.textBody}`}>
              {content.description}
            </p>
          </div>

          <div className={`rounded-2xl p-6 ${theme.insetSurface}`}>
            <h3 className={`text-sm font-semibold uppercase tracking-wide ${theme.textMuted}`}>
              {content.rolesHeading}
            </h3>
            <ul className="mt-4 space-y-4">
              {content.roles.map((role, index) => (
                <li key={`role-${index}`} className="flex gap-3">
                  <span
                    aria-hidden="true"
                    className={`mt-2 size-2 shrink-0 rounded-full ${theme.bullet}`}
                  />
                  <div>
                    <h4 className={`font-semibold ${theme.textStrong}`}>{role.name}</h4>
                    <p className={`mt-1 text-sm leading-6 ${theme.textBody}`}>
                      {role.description}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
