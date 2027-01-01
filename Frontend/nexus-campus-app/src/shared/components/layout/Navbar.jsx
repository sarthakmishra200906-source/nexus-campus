

import { useState } from 'react'
import { Link } from 'react-router-dom'
import { getTheme } from '../../theme.js'
import { defaultSiteConfig } from '../../../config/siteConfig.js'

export default function Navbar({
  mode = 'dark',
  isDark = mode === 'dark',
  onModeChange,
  theme: themeOverrides,
  content = defaultSiteConfig.navbar,
  brand = defaultSiteConfig.brand,
  navigationLinks,
}) {
  const theme = getTheme(mode, themeOverrides)
  const links = navigationLinks ?? content.links

  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const closeMenu = () => {
    setIsMenuOpen(false)
  }

  return (
    <header
      data-mode={mode}
      className={`sticky top-0 z-40 border-b border-[#E4E9E4] dark:border-[#2A3B36] ${theme.header}`}
    >
      <nav
        aria-label="Main navigation"
        className="mx-auto flex min-h-[78px] max-w-7xl items-center justify-between gap-6 px-5 sm:px-8 lg:px-10"
      >
        {/* Brand */}
        <Link
          to="/#home"
          onClick={() => {
            closeMenu()
            document.getElementById('home')?.scrollIntoView()
          }}
          className={`flex shrink-0 items-center gap-3 focus-visible:outline-2 focus-visible:outline-offset-4 ${theme.focusOutline}`}
        >
          <div className="grid size-10 shrink-0 place-items-center border border-[#D6A85F] bg-[#115E59] text-white dark:bg-[#2D8A7D]">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="size-6"
              fill="none"
            >
              <path
                d="M5 18V6L19 18V6"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="square"
                strokeLinejoin="miter"
              />
              <path
                d="M3 21H21"
                stroke="#D6A85F"
                strokeWidth="1.3"
              />
            </svg>
          </div>

          <span className={`font-serif text-xl font-bold tracking-tight sm:text-[22px] ${theme.textPrimary}`}>
            {brand.first}{' '}
            <span className={theme.accent}>{brand.second}</span>
          </span>
        </Link>

        {/* Desktop navigation */}
        <div className="hidden items-center gap-5 lg:flex">
          {links.map(({ label, to }) => (
            <Link
              key={`${to}-${label}`}
              className={`group relative py-2 text-[13px] font-medium tracking-wide transition-colors ${theme.controlText}`}
              to={to}
            >
              {label}
              <span className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-[#D6A85F] transition-transform duration-200 group-hover:scale-x-100" />
            </Link>
          ))}
          <Link
            to="/admin/login"
            className={`group relative py-2 text-[13px] font-medium tracking-wide transition-colors ${theme.controlText}`}
          >
            Admin
            <span className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-[#D6A85F] transition-transform duration-200 group-hover:scale-x-100" />
          </Link>
          <Link
            to="/institute/register"
            className={`group relative py-2 text-[13px] font-medium tracking-wide transition-colors ${theme.controlText}`}
          >
            Institute
            <span className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-[#D6A85F] transition-transform duration-200 group-hover:scale-x-100" />
          </Link>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
            title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
            onClick={() => onModeChange(isDark ? 'light' : 'dark')}
            className={`grid size-9 place-items-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${theme.focusOutline} ${theme.controlText} ${theme.controlHover}`}
          >
            {isDark ? (
              <svg aria-hidden="true" className="size-5" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.7" />
                <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" stroke="currentColor" strokeLinecap="round" strokeWidth="1.7" />
              </svg>
            ) : (
              <svg aria-hidden="true" className="size-5" viewBox="0 0 24 24" fill="none">
                <path d="M20.2 15.1A8.5 8.5 0 0 1 8.9 3.8 8.5 8.5 0 1 0 20.2 15.1Z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" />
              </svg>
            )}
          </button>

          <button
            type="button"
            aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-controls="mobile-navigation"
            aria-expanded={isMenuOpen}
            onClick={() => setIsMenuOpen((open) => !open)}
            className={`grid size-10 place-items-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 lg:hidden ${theme.focusOutline} ${theme.controlText} ${theme.controlHover}`}
          >
            {isMenuOpen ? (
              <svg aria-hidden="true" className="size-5" viewBox="0 0 24 24" fill="none">
                <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
              </svg>
            ) : (
              <svg aria-hidden="true" className="size-5" viewBox="0 0 24 24" fill="none">
                <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
              </svg>
            )}
          </button>
        </div>
      </nav>

      {/* Mobile navigation */}
      <div
        id="mobile-navigation"
        className={`${isMenuOpen ? 'block' : 'hidden'} border-t border-[#E4E9E4] px-5 py-4 dark:border-[#2A3B36] lg:hidden ${theme.mobileMenu}`}
      >
        <div className="mx-auto flex max-w-7xl flex-col gap-1">
          {links.map(({ label, to }) => (
            <Link
              key={`${to}-${label}`}
              onClick={closeMenu}
              className={`border-l-2 border-transparent px-3 py-3 text-sm font-medium transition-colors hover:border-[#D6A85F] ${theme.controlText} ${theme.controlHover}`}
              to={to}
            >
              {label}
            </Link>
          ))}
          <Link
            onClick={closeMenu}
            className={`border-l-2 border-transparent px-3 py-3 text-sm font-medium transition-colors hover:border-[#D6A85F] ${theme.controlText} ${theme.controlHover}`}
            to="/admin/login"
          >
            Admin
          </Link>
          <Link
            onClick={closeMenu}
            className={`border-l-2 border-transparent px-3 py-3 text-sm font-medium transition-colors hover:border-[#D6A85F] ${theme.controlText} ${theme.controlHover}`}
            to="/institute/register"
          >
            Institute
          </Link>
        </div>
      </div>
    </header>
  )
}
