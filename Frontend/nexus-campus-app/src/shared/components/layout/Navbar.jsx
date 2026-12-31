

import { useId, useState } from 'react'
import { Link } from 'react-router-dom'
import { getTheme } from '../../theme.js'
import { defaultSiteConfig } from '../../../config/siteConfig.js'

function RoleMenu({
  label,
  action,
  roles,
  mode,
  theme,
  openMenu,
  setOpenMenu,
  onNavigate,
  variant = 'default',
}) {
  const isOpen = openMenu === action
  const menuId = useId()

  const buttonStyle = variant === 'primary'
    ? 'bg-[#115E59] text-white hover:bg-[#0D4B47] dark:bg-[#2D8A7D] dark:hover:bg-[#3A9B8D]'
    : `${theme.controlText} hover:text-[#115E59] dark:hover:text-[#D6A85F]`

  return (
    <div
      data-mode={mode}
      className="relative"
      onMouseEnter={() => setOpenMenu(action)}
      onMouseLeave={() =>
        setOpenMenu((current) => current === action ? null : current)
      }
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setOpenMenu(null)
        }
      }}
    >
      <button
        type="button"
        aria-haspopup="menu"
        aria-controls={menuId}
        aria-expanded={isOpen}
        onClick={() =>
          setOpenMenu((current) => current === action ? null : action)
        }
        className={`flex min-h-10 items-center gap-2 px-3 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${theme.focusOutline} ${buttonStyle} ${variant === 'primary' ? 'px-5' : ''}`}
      >
        {label}

        <svg
          aria-hidden="true"
          className={`size-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          viewBox="0 0 20 20"
          fill="none"
        >
          <path
            d="m5 7.5 5 5 5-5"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.7"
          />
        </svg>
      </button>

      <div
        id={menuId}
        className={`${isOpen ? 'block' : 'hidden'} z-50 mt-2 w-full border border-[#E4E9E4] bg-white p-2 shadow-lg dark:border-[#2A3B36] dark:bg-[#172522] md:absolute md:left-0 md:top-full md:mt-1 md:w-56`}
        role="menu"
      >
        <p className={`px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] ${theme.menuHeading}`}>
          {label} as
        </p>

        {roles.map((role) => (
          <Link
            key={role.value}
            to={`/${action}?role=${encodeURIComponent(role.value)}`}
            onClick={onNavigate}
            role="menuitem"
            className={`block border-l-2 border-transparent px-3 py-2.5 text-sm transition-colors hover:border-[#D6A85F] focus-visible:outline-none ${theme.menuText} ${theme.menuHover}`}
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

          <div className="mx-1 h-7 w-px bg-[#D6DCD5] dark:bg-[#354740]" />

          <RoleMenu
            label={content.loginLabel}
            action="login"
            roles={content.roles}
            mode={mode}
            theme={theme}
            openMenu={openRoleMenu}
            setOpenMenu={setOpenRoleMenu}
            onNavigate={closeMenu}
          />

          <RoleMenu
            label={content.registerLabel}
            action="register"
            roles={content.roles}
            mode={mode}
            theme={theme}
            openMenu={openRoleMenu}
            setOpenMenu={setOpenRoleMenu}
            onNavigate={closeMenu}
            variant="primary"
          />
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

          <div className="my-2 h-px bg-[#E4E9E4] dark:bg-[#2A3B36]" />

          <RoleMenu
            label={content.loginLabel}
            action="login"
            roles={content.roles}
            mode={mode}
            theme={theme}
            openMenu={openRoleMenu}
            setOpenMenu={setOpenRoleMenu}
            onNavigate={closeMenu}
          />

          <RoleMenu
            label={content.registerLabel}
            action="register"
            roles={content.roles}
            mode={mode}
            theme={theme}
            openMenu={openRoleMenu}
            setOpenMenu={setOpenRoleMenu}
            onNavigate={closeMenu}
            variant="primary"
          />
        </div>
      </div>
    </header>
  )
}
