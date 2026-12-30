import PageLayout from '../../../shared/components/layout/PageLayout.jsx'
import { getTheme } from '../../../shared/theme.js'
import defaultSiteConfig from '../../../config/siteConfig.json'

export default function PrivacyPolicyPage({
  mode = 'dark',
  theme: themeOverrides,
  content = defaultSiteConfig.privacy,
}) {
  const theme = getTheme(mode, themeOverrides)

  return (
    <PageLayout mode={mode} theme={theme} eyebrow={content.eyebrow} title={content.title}>
      <p>{content.intro}</p>
      {content.sections.map((section, index) => (
        <section key={`${index}-${section.heading}`}>
          <h2 className={`text-lg font-semibold ${theme.textPrimary}`}>{section.heading}</h2>
          <p className="mt-2">{section.body}</p>
        </section>
      ))}
    </PageLayout>
  )
}
