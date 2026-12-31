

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
      className={`scroll-mt-20 px-6 py-16 sm:px-10 sm:py-20 lg:px-16 lg:py-24 ${theme.pageBackground}`}
    >
      <div className="mx-auto max-w-[1200px]">

        {/* Section introduction */}
        <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">

          <div>
            <div className="flex items-center gap-3">
              <span className="h-px w-10 bg-[#D6A85F]" />
              <p className={`text-xs font-semibold uppercase tracking-[0.22em] ${theme.accent}`}>
                {content.eyebrow}
              </p>
            </div>

            <h2
              id="about-heading"
              className={`mt-6 max-w-md font-serif text-4xl font-medium leading-[1.15] tracking-tight sm:text-5xl lg:text-[3.5rem] ${theme.textPrimary}`}
            >
              {content.title}
            </h2>
          </div>

          <div className="lg:pt-12">
            <p className={`max-w-2xl text-base leading-8 sm:text-lg ${theme.textBody}`}>
              {content.description}
            </p>

            <div className="mt-8 h-px w-full bg-current opacity-15" />
          </div>
        </div>

        {/* Campus community */}
        <div className={`mt-14 border-t pt-8 sm:mt-16 sm:pt-10 ${theme.border}`}>
          <div className="grid gap-8 lg:grid-cols-[0.75fr_1.25fr] lg:gap-12">

            {/* Community heading */}
            <div>
              <p className={`text-[10px] font-semibold uppercase tracking-[0.2em] ${theme.textMuted}`}>
                Our community
              </p>

              <h3 className={`mt-4 max-w-xs font-serif text-2xl leading-snug sm:text-3xl ${theme.textPrimary}`}>
                {content.rolesHeading}
              </h3>
            </div>

            {/* Role cards */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {content.roles.map((role, index) => (
                <article
                  key={`role-${index}`}
                  className={`group relative flex min-h-[170px] flex-col border p-5 transition-all duration-200 hover:-translate-y-1 hover:border-[#D6A85F] sm:min-h-[185px] sm:p-6 ${theme.cardSurface} ${theme.border}`}
                >
                  <div className="flex items-start justify-between">
                    <span className="font-serif text-3xl text-[#D6A85F]">
                      {String(index + 1).padStart(2, '0')}
                    </span>

                    <span className="mt-2 h-px w-7 bg-[#D6A85F] opacity-60 transition-all duration-200 group-hover:w-12 group-hover:opacity-100" />
                  </div>

                  <div className="mt-auto pt-7">
                    <h4 className={`font-serif text-xl font-medium ${theme.textStrong}`}>
                      {role.name}
                    </h4>

                    <p className={`mt-2 text-xs leading-6 sm:text-sm ${theme.textBody}`}>
                      {role.description}
                    </p>
                  </div>
                </article>
              ))}
            </div>

          </div>
        </div>
      </div>
    </section>
  )
}
