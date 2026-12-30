import Card from '../../../shared/components/ui/Card.jsx'
import PageLayout from '../../../shared/components/layout/PageLayout.jsx'
import { getTheme } from '../../../shared/theme.js'
import defaultSiteConfig from '../../../config/siteConfig.json'

export default function ContactPage({
  mode = 'dark',
  theme: themeOverrides,
  content = defaultSiteConfig.contact,
}) {
  const theme = getTheme(mode, themeOverrides)

  return (
    <PageLayout mode={mode} theme={theme} eyebrow={content.eyebrow} title={content.title}>
      <p>{content.intro}</p>
      <Card
        mode={mode}
        theme={theme}
        eyebrow={content.supportCard.eyebrow}
        title={content.supportCard.title}
        description={content.supportCard.description}
      />
    </PageLayout>
  )
}
