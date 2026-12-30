import { Link } from 'react-router-dom'
import { getTheme } from '../../theme.js'
import { defaultSiteConfig } from '../../../config/siteConfig.js'

const currentYear = new Date().getFullYear()

export default function Footer({
  mode = 'dark',
  theme: themeOverrides,
  content = defaultSiteConfig.footer,
  brand = defaultSiteConfig.brand,
  footerLinks,
  copyrightText,
}) {
  const theme = getTheme(mode, themeOverrides)
  const links = footerLinks ?? content.links
  const renderedCopyright = (copyrightText ?? content.copyrightText).replace('{year}', String(currentYear))

  return (
    <footer data-mode={mode} className={theme.footer}>
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1fr_auto] md:items-center lg:px-8">
        <div>
          <Link
            to="/#home"
            onClick={() => document.getElementById('home')?.scrollIntoView()}
            className={`text-lg font-bold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-4 ${theme.focusOutline} ${theme.textPrimary}`}
          >
            {brand.first} <span className={theme.accent}>{brand.second}</span>
          </Link>
          <p className={`mt-2 max-w-md text-sm leading-6 ${theme.footerText}`}>
            {content.tagline}
          </p>
        </div>

        <nav aria-label="Footer navigation">
          <ul className="flex flex-wrap gap-x-5 gap-y-3 md:justify-end">
            {links.map((link, index) => (
              <li key={`${link.href}-${index}`}>
                <Link
                  to={link.href}
                  className={`text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-4 ${theme.focusOutline} ${theme.footerText} ${theme.accentHover}`}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className={`border-t px-4 py-4 text-center text-xs ${theme.border} ${theme.textMuted}`}>
        {renderedCopyright}
      </div>
    </footer>
  )
}
