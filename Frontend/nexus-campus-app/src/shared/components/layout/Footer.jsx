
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

  const renderedCopyright = (copyrightText ?? content.copyrightText)
    .replace('{year}', String(currentYear))

  return (
    <footer
      data-mode={mode}
      className="bg-[#153D37] text-[#F7F5EF]"
    >
      <div className="mx-auto max-w-[1200px] px-6 pb-12 pt-16 sm:px-10 sm:pt-20 lg:px-16 lg:pt-24">

        {/* Main footer content */}
        <div className="grid gap-14 lg:grid-cols-[1.4fr_1fr] lg:gap-20">

          {/* Institutional identity */}
          <div>
            <Link
              to="/#home"
              onClick={() => document.getElementById('home')?.scrollIntoView()}
              className={`inline-block font-serif text-3xl font-medium tracking-tight text-[#F7F5EF] focus-visible:outline-2 focus-visible:outline-offset-4 ${theme.focusOutline}`}
            >
              {brand.first}
              <span className="text-[#D6A85F]"> {brand.second}</span>
            </Link>

            <div className="mt-5 h-px w-12 bg-[#D6A85F]" />

            <p className="mt-6 max-w-md text-sm leading-7 text-[#C5D5CC]">
              {content.tagline}
            </p>

            <p className="mt-10 text-xs font-medium uppercase tracking-[0.18em] text-[#D6A85F]">
              A connected academic community
            </p>
          </div>

          {/* Navigation links */}
          <div>
            <p className="mb-6 text-xs font-semibold uppercase tracking-[0.2em] text-[#D6A85F]">
              Explore Nexus
            </p>

            <nav aria-label="Footer navigation">
              <ul className="grid grid-cols-2 gap-x-8 gap-y-5">
                {links.map((link, index) => (
                  <li key={`${link.href}-${index}`}>
                    <Link
                      to={link.href}
                      className={`inline-block text-sm text-[#E1E9E3] transition-colors duration-200 hover:text-[#D6A85F] focus-visible:outline-2 focus-visible:outline-offset-4 ${theme.focusOutline}`}
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

        </div>

        {/* Bottom divider */}
        <div className="mt-16 border-t border-white/15 pt-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

            <p className="text-xs leading-6 text-[#B6C8BE]">
              {renderedCopyright}
            </p>

            <Link
              to="/privacy"
              className={`text-xs text-[#B6C8BE] transition-colors hover:text-[#D6A85F] focus-visible:outline-2 focus-visible:outline-offset-4 ${theme.focusOutline}`}
            >
              Privacy &amp; Terms
            </Link>

          </div>
        </div>

      </div>
    </footer>
  )
}
