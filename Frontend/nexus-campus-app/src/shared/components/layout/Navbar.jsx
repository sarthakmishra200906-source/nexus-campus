import { useId, useState } from 'react'
import { Link } from 'react-router-dom'
import { getTheme } from '../../theme.js'
import { defaultSiteConfig } from '../../../config/siteConfig.js'

function RoleMenu({ label, action, roles, mode, theme, openMenu, setOpenMenu, onNavigate }) {
  const isOpen = openMenu === action
  const menuId = useId()

  return (
    <div
      data-mode={mode}
      className="relative"
      onMouseEnter={() => setOpenMenu(action)}
      onMouseLeave={() => setOpenMenu((current) => current === action ? null : current)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpenMenu(null)
      }}
    >
      <button
        type="button"
        aria-haspopup="menu"
        aria-controls={menuId}
        aria-expanded={isOpen}
        onClick={() => setOpenMenu(action)}
        className={`flex cursor-pointer items-center gap-1 rounded-lg px-3 py-2 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 ${theme.focusOutline} ${theme.controlText} ${theme.controlHover}`}
      >
        {label}
        <svg aria-hidden="true" className={`size-4 transition ${isOpen ? 'rotate-180' : ''}`} viewBox="0 0 20 20" fill="none">
          <path d="m5 7.5 5 5 5-5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" />
        </svg>
      </button>
      <div id={menuId} className={`${isOpen ? 'block' : 'hidden'} z-50 mt-1 w-full rounded-xl border p-2 md:absolute md:left-0 md:top-full md:mt-0 md:w-56 md:shadow-xl ${theme.menuSurface}`} role="menu">
        <p className={`px-3 py-2 text-xs font-semibold uppercase tracking-wide ${theme.menuHeading}`}>
          {label} as
        </p>
        {roles.map((role) => (
          <Link
            key={role.value}
            to={`/${action}?role=${encodeURIComponent(role.value)}`}
            onClick={onNavigate}
            role="menuitem"
            className={`block rounded-lg px-3 py-2 text-sm transition focus-visible:outline-none ${theme.menuText} ${theme.menuHover}`}
          >
            {role.label}
          </Link>
        ))}
      </div>
    </div>
  )
}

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
  const [openRoleMenu, setOpenRoleMenu] = useState(null)

  const closeMenu = () => {
    setIsMenuOpen(false)
    setOpenRoleMenu(null)
  }

  return (
    <header data-mode={mode} className={`sticky top-0 z-40 backdrop-blur-md ${theme.header}`}>
      <nav
        aria-label="Main navigation"
        className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8"
      >
        <Link
          to="/#home"
          onClick={() => {
            closeMenu()
            document.getElementById('home')?.scrollIntoView()
          }}
          className={`shrink-0 text-lg font-bold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-4 ${theme.focusOutline} ${theme.textPrimary}`}
        >
          {brand.first} <span className={theme.accent}>{brand.second}</span>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {links.map(({ label, to }) => (
            <Link
              key={`${to}-${label}`}
              className={`rounded-lg px-3 py-2 text-sm font-medium transition ${theme.controlText} ${theme.controlHover}`}
              to={to}
            >
              {label}
            </Link>
          ))}
          <RoleMenu label={content.loginLabel} action="login" roles={content.roles} mode={mode} theme={theme} openMenu={openRoleMenu} setOpenMenu={setOpenRoleMenu} onNavigate={closeMenu} />
          <RoleMenu label={content.registerLabel} action="register" roles={content.roles} mode={mode} theme={theme} openMenu={openRoleMenu} setOpenMenu={setOpenRoleMenu} onNavigate={closeMenu} />
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
            title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
            onClick={() => onModeChange(isDark ? 'light' : 'dark')}
            className={`grid size-10 place-items-center rounded-full transition focus-visible:outline-2 focus-visible:outline-offset-2 ${theme.focusOutline} ${theme.controlText} ${theme.controlHover}`}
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
            className={`grid size-10 place-items-center rounded-lg transition focus-visible:outline-2 focus-visible:outline-offset-2 md:hidden ${theme.focusOutline} ${theme.controlText} ${theme.controlHover}`}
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

      <div
        id="mobile-navigation"
        className={`${isMenuOpen ? 'block' : 'hidden'} px-4 py-3 md:hidden ${theme.mobileMenu}`}
      >
        <div className="mx-auto flex max-w-7xl flex-col gap-1">
          {links.map(({ label, to }) => (
            <Link
              key={`${to}-${label}`}
              onClick={closeMenu}
              className={`rounded-lg px-3 py-2 text-sm font-medium ${theme.controlText} ${theme.controlHover}`}
              to={to}
            >
              {label}
            </Link>
          ))}
          <RoleMenu label={content.loginLabel} action="login" roles={content.roles} mode={mode} theme={theme} openMenu={openRoleMenu} setOpenMenu={setOpenRoleMenu} onNavigate={closeMenu} />
          <RoleMenu label={content.registerLabel} action="register" roles={content.roles} mode={mode} theme={theme} openMenu={openRoleMenu} setOpenMenu={setOpenRoleMenu} onNavigate={closeMenu} />
        </div>
      </div>
    </header>
  )
}
