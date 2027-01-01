import { useLayoutEffect, useRef } from 'react'
import useTransitionProgress from '../../hooks/useTransitionProgress.js'

export function NavigationProgress({ isActive, progress, label = 'Loading page' }) {
  if (!isActive) return null

  return (
    <div
      role="progressbar"
      aria-label={label}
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
  )
}

export function ViewTransition({ transitionKey, isLoading = false, className = '', children }) {
  const previousTransitionKey = useRef(transitionKey)
  const { isTransitioning, progress, startTransition } = useTransitionProgress(isLoading)
  const showPlaceholder = isTransitioning || isLoading

  useLayoutEffect(() => {
    if (previousTransitionKey.current === transitionKey) return
    previousTransitionKey.current = transitionKey
    startTransition()
  }, [startTransition, transitionKey])

  return (
    <>
      <NavigationProgress isActive={isTransitioning} progress={progress} label="Loading view" />
      <div className={showPlaceholder ? '' : className} aria-busy={showPlaceholder}>
        {showPlaceholder ? <PageLoadingPlaceholder /> : children}
      </div>
    </>
  )
}

export function PageLoadingPlaceholder() {
  return (
    <div role="status" aria-label="Loading page content" className="animate-pulse space-y-6 py-2">
      <span className="sr-only">Loading page content…</span>
      <div className="space-y-3">
        <div className="h-3 w-36 rounded bg-soft" />
        <div className="h-8 w-64 max-w-full rounded bg-soft" />
        <div className="h-4 w-80 max-w-full rounded bg-soft" />
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2].map((item) => (
          <div key={item} className="space-y-4 rounded-2xl bg-surface p-5">
            <div className="h-4 w-2/5 rounded bg-soft" />
            <div className="h-7 w-3/5 rounded bg-soft" />
            <div className="h-4 w-full rounded bg-soft" />
            <div className="h-4 w-4/5 rounded bg-soft" />
          </div>
        ))}
      </div>
      <div className="space-y-3 rounded-2xl bg-surface p-5">
        {[0, 1, 2, 3].map((item) => (
          <div key={item} className="h-10 rounded-lg bg-soft" />
        ))}
      </div>
    </div>
  )
}
