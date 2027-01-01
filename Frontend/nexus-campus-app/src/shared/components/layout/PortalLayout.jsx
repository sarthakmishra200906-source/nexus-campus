import { useEffect, useRef, useState } from 'react'
import { workspaceStyles } from '../../theme.js'

function PortalMark() {
  return (
    <span className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground shadow-sm">
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6" fill="none">
        <path d="M5 18V6L19 18V6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="square" />
        <path d="M3 21H21" stroke="var(--accent)" strokeWidth="1.3" />
      </svg>
    </span>
  )
}

function WorkspaceLoadingPlaceholder() {
  return (
    <div role="status" aria-label="Loading workspace content" className="animate-pulse space-y-6 py-2">
      <span className="sr-only">Loading workspace content…</span>
      <div className="space-y-3">
        <div className="h-3 w-36 rounded bg-soft" />
        <div className="h-8 w-64 max-w-full rounded bg-soft" />
        <div className="h-4 w-80 max-w-full rounded bg-soft" />
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2].map((item) => (
          <div key={item} className={`space-y-4 rounded-2xl p-5 ${workspaceStyles.surface}`}>
            <div className="h-4 w-2/5 rounded bg-soft" />
            <div className="h-7 w-3/5 rounded bg-soft" />
            <div className="h-4 w-full rounded bg-soft" />
            <div className="h-4 w-4/5 rounded bg-soft" />
          </div>
        ))}
      </div>
      <div className={`space-y-3 rounded-2xl p-5 ${workspaceStyles.surface}`}>
        {[0, 1, 2, 3].map((item) => (
          <div key={item} className="h-10 rounded-lg bg-soft" />
        ))}
      </div>
    </div>
  )
}

function NavigationIcon({ name }) {
  const paths = {
    dashboard: <><rect x="3.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.5" /></>,
    timetable: <><rect x="3.5" y="5" width="17" height="15.5" rx="2" /><path d="M7.5 3.5v3M16.5 3.5v3M4 9.5h16M8 13h2m4 0h2M8 16h2" /></>,
    exams: <><path d="M7 3.5h7l4 4v13H7a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2Z" /><path d="M14 3.5v5h5M9 13h6M9 16h6" /></>,
    teachers: <><circle cx="9" cy="8" r="3" /><path d="M3.5 19c.4-3.2 2.2-5 5.5-5s5.1 1.8 5.5 5M16 5.5a3 3 0 0 1 0 5.8M17 14c2.2.6 3.3 2.2 3.5 5" /></>,
    syllabus: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21V5.5Z" /><path d="M4 17.5A2.5 2.5 0 0 1 6.5 15H20M8 7h8M8 10h7" /></>,
    leave: <><rect x="3.5" y="5" width="17" height="15.5" rx="2" /><path d="M7.5 3.5v3M16.5 3.5v3M4 9.5h16M8 13h8M8 16h5" /></>,
    admin: <><circle cx="12" cy="8" r="3.5" /><path d="M4 20c.5-4.2 3.1-6.5 8-6.5s7.5 2.3 8 6.5M19 4v5M16.5 6.5h5" /></>,
    upload: <><path d="M12 15V3m0 0L7.5 7.5M12 3l4.5 4.5" /><path d="M5 13v6.5h14V13" /></>,
    accounts: <><circle cx="9" cy="8" r="3" /><path d="M3.5 19c.4-3.2 2.2-5 5.5-5 1.7 0 3 .5 4 1.4M16 5.5a3 3 0 0 1 0 5.8M16 15h5m-2.5-2.5v5" /></>,
  }

  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-[18px] shrink-0" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      {paths[name] || paths.dashboard}
    </svg>
  )
}

export default function PortalLayout({
  children,
  roleLabel,
  instituteName,
  userName,
  navigationItems = [],
  activeView,
  onNavigate,
  onSignOut,
  mode = 'light',
  onModeChange,
  workspaceSwitch,
  isLoading = false,
}) {
  const [isNavigationOpen, setIsNavigationOpen] = useState(
    () => window.matchMedia('(min-width: 1024px)').matches,
  )
  const [isNavigating, setIsNavigating] = useState(false)
  const [progress, setProgress] = useState(0)
  const [navigationId, setNavigationId] = useState(0)
  const navigationStartedAt = useRef(0)
  const progressTimer = useRef(null)
  const isLoadingRef = useRef(isLoading)
  const instituteLabel = instituteName || 'Campus'

  useEffect(() => {
    isLoadingRef.current = isLoading
  }, [isLoading])

  useEffect(() => {
    if (!isNavigating) return undefined

    let timer
    function completeWhenReady() {
      const elapsed = Date.now() - navigationStartedAt.current
      const minimumDuration = 650
      const maximumProgressDuration = 8000
      if (elapsed < minimumDuration || (isLoadingRef.current && elapsed < maximumProgressDuration)) {
        timer = window.setTimeout(completeWhenReady, 150)
        return
      }
      setProgress(100)
      timer = window.setTimeout(() => {
        setIsNavigating(false)
        setProgress(0)
      }, 180)
    }

    timer = window.setTimeout(completeWhenReady, 150)

    return () => window.clearTimeout(timer)
  }, [isNavigating, navigationId])

  useEffect(() => () => window.clearTimeout(progressTimer.current), [])

  function navigateTo(view) {
    if (view !== activeView) {
      window.clearTimeout(progressTimer.current)
      navigationStartedAt.current = Date.now()
      setProgress(18)
      setIsNavigating(true)
      setNavigationId((currentId) => currentId + 1)
      progressTimer.current = window.setTimeout(() => setProgress(82), 220)
    }
    onNavigate?.(view)
    setIsNavigationOpen(false)
  }

  return (
    <div className={`min-h-screen ${workspaceStyles.page}`}>
      {isNavigating && (
        <div
          role="progressbar"
          aria-label="Loading workspace"
          aria-valuemin="0"
          aria-valuemax="100"
          aria-valuenow={progress}
          className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px] overflow-hidden"
        >
          <div
            className="h-full bg-red-600 transition-[width] duration-300 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}
      <header className={`sticky top-0 z-40 border-b ${workspaceStyles.border} ${workspaceStyles.page} transition-colors`}>
        <div className="mx-auto grid min-h-[72px] max-w-[1680px] grid-cols-[1fr_auto_1fr] items-center gap-3 px-4 sm:px-6">
          <button
            type="button"
            aria-label={isNavigationOpen ? 'Close portal navigation' : 'Open portal navigation'}
            aria-controls="portal-navigation"
            aria-expanded={isNavigationOpen}
            onClick={() => setIsNavigationOpen((isOpen) => !isOpen)}
            className={`grid size-10 place-items-center rounded-xl transition-colors ${workspaceStyles.secondaryButton}`}
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none">
              {isNavigationOpen
                ? <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
                : <path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />}
            </svg>
          </button>

          <div className="flex items-center gap-2.5" aria-label="Nexus Flow">
            <PortalMark />
            <span className="whitespace-nowrap font-serif text-lg font-bold tracking-tight sm:text-xl">
              Nexus <span className="text-accent">Flow</span>
            </span>
          </div>

          <div className="flex min-w-0 items-center justify-self-end gap-2 sm:gap-3">
            {onModeChange && (
              <button
                type="button"
                aria-label={`Switch to ${mode === 'dark' ? 'light' : 'dark'} mode`}
                title={`Switch to ${mode === 'dark' ? 'light' : 'dark'} mode`}
                onClick={onModeChange}
                className={`grid size-10 place-items-center rounded-xl transition-colors ${workspaceStyles.secondaryButton}`}
              >
                {mode === 'dark'
                  ? <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none"><circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.7" /><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" stroke="currentColor" strokeLinecap="round" strokeWidth="1.7" /></svg>
                  : <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none"><path d="M20.5 15.3A8.5 8.5 0 0 1 8.7 3.5 8.5 8.5 0 1 0 20.5 15.3Z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" /></svg>}
              </button>
            )}
            <div className="hidden min-w-0 text-right sm:block">
              <p className={`max-w-40 truncate text-sm font-semibold ${workspaceStyles.textBody}`}>{userName}</p>
              <p className={`text-xs ${workspaceStyles.textMuted}`}>{roleLabel}</p>
            </div>
            <button
              type="button"
              onClick={() => onSignOut?.()}
              className={`rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors sm:px-4 ${workspaceStyles.primaryButton}`}
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <div className="relative mx-auto flex min-h-[calc(100vh-72px)] max-w-[1680px]">
        {isNavigationOpen && (
          <button
            type="button"
            aria-label="Dismiss portal navigation overlay"
            onClick={() => setIsNavigationOpen(false)}
            className="fixed inset-x-0 bottom-0 top-[72px] z-20 bg-black/40 backdrop-blur-[1px] lg:hidden"
          />
        )}
        <aside
          id="portal-navigation"
          className={`${
            isNavigationOpen
              ? `fixed bottom-0 left-0 top-[72px] z-30 w-[min(19rem,calc(100vw-2rem))] overflow-y-auto border-r p-4 ${workspaceStyles.border} ${workspaceStyles.page} lg:sticky lg:top-[72px] lg:h-[calc(100vh-72px)] lg:w-64 lg:flex-none`
              : 'hidden'
          } transition-colors`}
        >
          <div className={`rounded-2xl p-4 ${workspaceStyles.subtleSurface}`}>
            <p className={`text-[11px] font-semibold uppercase tracking-[0.16em] ${workspaceStyles.textMuted}`}>Institute</p>
            <p className="mt-1.5 truncate text-sm font-semibold">{instituteLabel}</p>
            {workspaceSwitch && (
              <button
                type="button"
                onClick={workspaceSwitch.onClick}
                className={`mt-4 w-full rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition-colors ${workspaceStyles.secondaryButton}`}
              >
                {workspaceSwitch.label}
              </button>
            )}
          </div>

          <nav aria-label={`${roleLabel} navigation`} className="mt-5">
            <p className={`px-3 pb-2 text-[11px] font-semibold uppercase tracking-[0.16em] ${workspaceStyles.textMuted}`}>Workspace</p>
            <ul className="space-y-1">
              {navigationItems.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    aria-current={activeView === item.id ? 'page' : undefined}
                    onClick={() => navigateTo(item.id)}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium transition-colors ${
                      activeView === item.id
                        ? 'bg-primary/10 text-primary'
                        : `${workspaceStyles.textBody} hover:bg-soft`
                    }`}
                  >
                    <NavigationIcon name={item.icon || item.id} />
                    <span className="min-w-0 flex-1 truncate">{item.label}</span>
                    {item.count > 0 && (
                      <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-semibold text-primary-foreground">{item.count}</span>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
          <p className={`mt-8 px-3 text-xs leading-5 ${workspaceStyles.textMuted}`}>
            Your institute workspace
          </p>
        </aside>

        <main className="min-w-0 flex-1" aria-busy={isNavigating || isLoading}>
          <div key={activeView} className="workspace-enter mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            {isNavigating || isLoading ? <WorkspaceLoadingPlaceholder /> : children}
          </div>
        </main>
      </div>
    </div>
  )
}
