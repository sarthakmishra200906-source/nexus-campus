import { BrowserRouter, Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom'
import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import Navbar from '../shared/components/layout/Navbar.jsx'
import Footer from '../shared/components/layout/Footer.jsx'
import LandingPage from '../features/landing/pages/LandingPage.jsx'
import TermsAndConditionsPage from '../features/public/pages/TermsAndConditionsPage.jsx'
import PrivacyPolicyPage from '../features/public/pages/PrivacyPolicyPage.jsx'
import ContactPage from '../features/public/pages/ContactPage.jsx'
import FAQPage from '../features/public/pages/FAQPage.jsx'
import InstitutePortalPage from '../features/institute/pages/InstitutePortalPage.jsx'
import HelpdeskPortalPage from '../features/helpdesk/pages/HelpdeskPortalPage.jsx'
import RequireUser from '../features/auth/components/RequireUser.jsx'
import AuthProvider from '../features/auth/context/AuthContext.jsx'
import LoginPage from '../features/auth/pages/LoginPage.jsx'
import InstituteRegistrationPage from '../features/institute/pages/InstituteRegistrationPage.jsx'
import AdminHomePage from '../features/admin/pages/AdminHomePage.jsx'
import { getTheme } from '../shared/theme.js'
import { defaultSiteConfig, mergeSiteConfig } from '../config/siteConfig.js'
import { apiRequest } from '../features/auth/services/authApi.js'
import useTransitionProgress from '../shared/hooks/useTransitionProgress.js'
import { NavigationProgress, PageLoadingPlaceholder } from '../shared/components/layout/TransitionFeedback.jsx'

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

function InstitutePortalRoute({ mode, onModeChange }) {
  const { slug } = useParams()
  const loginPath = `/institutes/${encodeURIComponent(slug)}/login`

  // Unauthenticated portal visits return to this institute's own sign-in page.
  return (
    <RequireUser
      roles={['institute_admin', 'student', 'teacher', 'batch_coordinator']}
      loginPath={loginPath}
    >
      <InstitutePortalPage key={slug} mode={mode} onModeChange={onModeChange} />
    </RequireUser>
  )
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
  siteContentError,
}) {
  const location = useLocation()
  const routeKey = `${location.pathname}${location.search}`
  const previousRouteKey = useRef(routeKey)
  const { isTransitioning, progress, startTransition } = useTransitionProgress()
  const { pathname } = location
  const path = pathname.replace(/\/+$/, '') || '/'

  useLayoutEffect(() => {
    if (previousRouteKey.current === routeKey) return
    previousRouteKey.current = routeKey
    startTransition()
  }, [routeKey, startTransition])

  const isWorkspacePath = path === '/admin'
    || path.startsWith('/admin/')
    || path === '/helpdesk'
    || path === '/institute'
    || path.startsWith('/institute/')
    || path.startsWith('/institutes/')
    || path === '/portal'

  // Workspace routes use their own auth layout instead of the public site navigation.
  if (isWorkspacePath) {
    return (
      <>
        <NavigationProgress isActive={isTransitioning} progress={progress} label="Loading page" />
        {isTransitioning ? (
          <div className={`min-h-screen px-4 py-8 sm:px-6 ${theme.pageBackground} ${theme.pageText}`}>
            <div className="mx-auto max-w-7xl">
              <PageLoadingPlaceholder />
            </div>
          </div>
        ) : (
          <Suspense fallback={<PageLoadingPlaceholder />}>
            <Routes>
              <Route path="/admin/login" element={<LoginPage audience="admin" />} />
              <Route
                path="/admin"
                element={(
                  <RequireUser roles={['super_admin', 'admin']} loginPath="/admin/login">
                    <AdminHomePage mode={mode} theme={theme} />
                  </RequireUser>
                )}
              />
              <Route
                path="/admin/content"
                element={(
                  <RequireUser roles={['super_admin']} loginPath="/admin/login">
                    <AdminContentPage />
                  </RequireUser>
                )}
              />
              <Route path="/institute/login" element={<Navigate to="/institute/register" replace />} />
              <Route path="/institute/register" element={<InstituteRegistrationPage />} />
              <Route path="/institutes/:slug/login" element={<LoginPage audience="institute" />} />
              <Route path="/institutes/:slug/portal" element={<InstitutePortalRoute mode={mode} onModeChange={onModeChange} />} />
              <Route
                path="/helpdesk"
                element={(
                  <RequireUser roles={['helpdesk']} loginPath="/admin/login">
                    <HelpdeskPortalPage mode={mode} theme={theme} />
                  </RequireUser>
                )}
              />
              <Route path="/portal" element={<Navigate to="/institute/register" replace />} />
              <Route path="/institute" element={<Navigate to="/institute/register" replace />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        )}
      </>
    )
  }

  return (
    <div id={path === '/' ? 'home' : undefined} data-mode={mode} className={`flex min-h-screen flex-col transition-colors ${theme.pageBackground} ${theme.pageText}`}>
      <NavigationProgress isActive={isTransitioning} progress={progress} label="Loading page" />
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
        {isTransitioning ? (
          <div className="mx-auto w-full max-w-7xl flex-1 px-5 py-8 sm:px-8 lg:px-10">
            <PageLoadingPlaceholder />
          </div>
        ) : (
          <>
            {siteContentError && (
              <p role="status" className="bg-amber-50 px-5 py-2 text-center text-xs text-amber-950">
                Live website content is unavailable; showing the bundled content for now.
              </p>
            )}
            <Routes>
              <Route path="/" element={<LandingPage mode={mode} theme={theme} content={siteConfig.landing} />} />
              <Route path="/terms" element={<TermsAndConditionsPage mode={mode} theme={theme} />} />
              <Route path="/privacy" element={<PrivacyPolicyPage mode={mode} theme={theme} content={siteConfig.privacy} />} />
              <Route path="/contact" element={<ContactPage mode={mode} theme={theme} content={siteConfig.contact} />} />
              <Route path="/faq" element={<FAQPage mode={mode} theme={theme} content={siteConfig.faq} />} />
              <Route path="*" element={<LandingPage mode={mode} theme={theme} content={siteConfig.landing} />} />
            </Routes>
          </>
        )}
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
}) {
  const [mode, setMode] = useState(getInitialMode)
  const isDark = mode === 'dark'
  const theme = getTheme(mode, themeOverrides)
  const [siteConfig, setSiteConfig] = useState(
    () => mergeSiteConfig(siteConfigOverrides ?? defaultSiteConfig),
  )
  const [siteContentError, setSiteContentError] = useState('')

  useEffect(() => {
    let isMounted = true
    apiRequest('/api/site-content')
      .then((result) => {
        if (!isMounted) return
        if (result.content) {
          setSiteConfig(mergeSiteConfig(result.content))
        } else if (siteConfigOverrides) {
          setSiteConfig(mergeSiteConfig(siteConfigOverrides))
        }
        setSiteContentError('')
      })
      .catch(() => {
        if (isMounted) setSiteContentError('unavailable')
      })

    return () => {
      isMounted = false
    }
  }, [siteConfigOverrides])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark)
    window.localStorage.setItem(THEME_STORAGE_KEY, mode)
  }, [isDark, mode])

  const toggleMode = () => {
    setMode((currentMode) => currentMode === 'dark' ? 'light' : 'dark')
  }

  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <AuthProvider>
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
          siteContentError={siteContentError}
        />
      </AuthProvider>
    </BrowserRouter>
  )
}
