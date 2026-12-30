import PageLayout from '../../../shared/components/layout/PageLayout.jsx'
import { getTheme } from '../../../shared/theme.js'
import defaultSiteConfig from '../../../config/siteConfig.json'

export default function FAQPage({
  mode = 'dark',
  theme: themeOverrides,
  content = defaultSiteConfig.faq,
}) {
  const theme = getTheme(mode, themeOverrides)

  return (
    <PageLayout mode={mode} theme={theme} eyebrow={content.eyebrow} title={content.title}>
      {content.intro && <p>{content.intro}</p>}
      <div className="space-y-4">
        {content.items.map((item, index) => (
          <details
            key={`${index}-${item.question}`}
            className={`group rounded-xl border px-5 py-4 ${theme.border}`}
          >
            <summary className={`cursor-pointer font-semibold ${theme.textPrimary} ${theme.marker}`}>
              {item.question}
            </summary>
            <p className="mt-3">{item.answer}</p>
          </details>
        ))}
      </div>
    </PageLayout>
  )
}
