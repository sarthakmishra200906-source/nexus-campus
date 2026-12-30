import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { lazy, Suspense, useEffect, useState } from 'react'
import Navbar from '../shared/components/layout/Navbar.jsx'
import Footer from '../shared/components/layout/Footer.jsx'
import LandingPage from '../features/landing/pages/LandingPage.jsx'
import TermsAndConditionsPage from '../features/public/pages/TermsAndConditionsPage.jsx'
import PrivacyPolicyPage from '../features/public/pages/PrivacyPolicyPage.jsx'
import ContactPage from '../features/public/pages/ContactPage.jsx'
import FAQPage from '../features/public/pages/FAQPage.jsx'
import AuthPage from '../features/auth/pages/AuthPage.jsx'
import PortalWorkInProgressPage from '../features/portals/pages/PortalWorkInProgressPage.jsx'
import { getTheme } from '../shared/theme.js'
import { defaultSiteConfig, mergeSiteConfig } from '../config/siteConfig.js'

const AdminContentPage = lazy(() => import('../features/admin/pages/AdminContentPage.jsx'))


function ScrollHandler() {
  const location = useLocation()
  useEffect(() => {
    const id = location.hash.slice(1) || location.pathname.replace(/^\/+|\/+$/g, '')
    const section = id ? document.getElementById(id) : null

    if (section) {
      section.scrollIntoView({ behavior: 'smooth' })
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }, [location])

  return null
}

function AppContent({
  mode,
  isDark,
  onModeChange,
  theme,
  navigationLinks,
  footerLinks,
  copyrightText,
  siteConfig,
  onLogin,
  onRegister,
}) {
  const location = useLocation()
  const { pathname } = location
  const path = pathname.replace(/\/+$/, '') || '/'

  if (path === '/admin') {
    if (!import.meta.env.DEV) return <Navigate to="/" replace />
    return (
      <Suspense fallback={<div className="min-h-screen bg-neutral-950 p-6 text-neutral-300">Loading admin portal…</div>}>
        <AdminContentPage />
      </Suspense>
    )
  }

  if (path.startsWith('/portal/')) {
    const name = typeof location.state?.name === 'string' ? location.state.name : 'there'
    return <PortalWorkInProgressPage mode={mode} theme={theme} name={name} />
  }

  return (
    <div id={path === '/' ? 'home' : undefined} data-mode={mode} className={`flex min-h-screen flex-col transition-colors ${theme.pageBackground} ${theme.pageText}`}>
      <Navbar
        mode={mode}
        theme={theme}
        content={siteConfig.navbar}
        brand={siteConfig.brand}
        isDark={isDark}
        onModeChange={onModeChange}
        navigationLinks={navigationLinks}
      />
      <main className="flex flex-1 flex-col">
        <Routes>
          <Route path="/" element={<LandingPage mode={mode} theme={theme} content={siteConfig.landing} />} />
          <Route path="/terms" element={<TermsAndConditionsPage mode={mode} theme={theme} />} />
          <Route path="/privacy" element={<PrivacyPolicyPage mode={mode} theme={theme} content={siteConfig.privacy} />} />
          <Route path="/contact" element={<ContactPage mode={mode} theme={theme} content={siteConfig.contact} />} />
          <Route path="/faq" element={<FAQPage mode={mode} theme={theme} content={siteConfig.faq} />} />
          <Route
            path="/login"
            element={(
              <AuthPage
                variant="login"
                mode={mode}
                theme={theme}
                roles={siteConfig.navbar.roles}
                onLogin={onLogin}
                onRegister={onRegister}
              />
            )}
          />
          <Route
            path="/register"
            element={(
              <AuthPage
                variant="register"
                mode={mode}
                theme={theme}
                roles={siteConfig.navbar.roles}
                onLogin={onLogin}
                onRegister={onRegister}
              />
            )}
          />
          <Route path="*" element={<LandingPage mode={mode} theme={theme} content={siteConfig.landing} />} />
        </Routes>
      </main>
      <Footer
        mode={mode}
        theme={theme}
        content={siteConfig.footer}
        brand={siteConfig.brand}
        footerLinks={footerLinks}
        copyrightText={copyrightText}
      />
    </div>
  )
}

const THEME_STORAGE_KEY = 'nexus-campus-theme'
const SYSTEM_THEME_QUERY = '(prefers-color-scheme: dark)'

function getInitialMode() {
  const savedMode = window.localStorage.getItem(THEME_STORAGE_KEY)
  if (savedMode === 'light' || savedMode === 'dark') return savedMode
  return window.matchMedia(SYSTEM_THEME_QUERY).matches ? 'dark' : 'light'
}

export default function App({
  theme: themeOverrides,
  navigationLinks,
  footerLinks,
  copyrightText,
  siteConfig: siteConfigOverrides,
  onLogin,
  onRegister,
}) {
  const [mode, setMode] = useState(getInitialMode)
  const isDark = mode === 'dark'
  const theme = getTheme(mode, themeOverrides)
  const siteConfig = mergeSiteConfig(siteConfigOverrides ?? defaultSiteConfig)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark)
    window.localStorage.setItem(THEME_STORAGE_KEY, mode)
  }, [isDark, mode])

  const toggleMode = () => {
    setMode((currentMode) => currentMode === 'dark' ? 'light' : 'dark')
  }

  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <ScrollHandler />
      <AppContent
        mode={mode}
        isDark={isDark}
        onModeChange={toggleMode}
        theme={theme}
        navigationLinks={navigationLinks}
        footerLinks={footerLinks}
        copyrightText={copyrightText}
        siteConfig={siteConfig}
        onLogin={onLogin}
        onRegister={onRegister}
      />
    </BrowserRouter>
  )
}
