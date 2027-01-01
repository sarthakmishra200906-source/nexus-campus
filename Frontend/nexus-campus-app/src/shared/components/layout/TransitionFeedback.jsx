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

export function ViewTransition({
  transitionKey,
  isLoading = false,
  className = '',
  placeholderVariant = 'dashboard',
  children,
}) {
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
        {showPlaceholder ? <PageLoadingPlaceholder variant={placeholderVariant} /> : children}
      </div>
    </>
  )
}

function SkeletonBlock({ className = '' }) {
  return <div aria-hidden="true" className={`animate-pulse rounded bg-soft ${className}`} />
}

function SectionHeading({ hasAction = false }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="space-y-3">
        <SkeletonBlock className="h-3 w-28" />
        <SkeletonBlock className="h-7 w-64 max-w-full" />
        <SkeletonBlock className="h-4 w-80 max-w-full" />
      </div>
      {hasAction && <SkeletonBlock className="h-10 w-28 shrink-0 rounded-xl" />}
    </div>
  )
}

function DashboardPlaceholder() {
  return (
    <div className="space-y-6 py-2">
      <SectionHeading hasAction />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((item) => (
          <div key={item} className="space-y-3 rounded-2xl border border-border bg-surface p-5">
            <SkeletonBlock className="h-3 w-24" />
            <SkeletonBlock className="h-8 w-16" />
            <SkeletonBlock className="h-3 w-32 max-w-full" />
          </div>
        ))}
      </div>
      <div className="grid gap-6 xl:grid-cols-[1.4fr_0.8fr]">
        <section className="space-y-5 rounded-2xl border border-border bg-surface p-5 sm:p-6">
          <SkeletonBlock className="h-5 w-48" />
          {[0, 1, 2, 3].map((item) => (
            <div key={item} className="flex gap-4 border-t border-border pt-4">
              <SkeletonBlock className="h-12 w-14 shrink-0 rounded-xl" />
              <div className="flex-1 space-y-2">
                <SkeletonBlock className="h-4 w-2/5" />
                <SkeletonBlock className="h-3 w-4/5" />
              </div>
            </div>
          ))}
        </section>
        <div className="space-y-6">
          <section className="space-y-4 rounded-2xl border border-border bg-surface p-5">
            <SkeletonBlock className="h-5 w-40" />
            <SkeletonBlock className="h-32 w-full rounded-xl" />
          </section>
          <section className="space-y-4 rounded-2xl border border-border bg-surface p-5">
            <SkeletonBlock className="h-5 w-36" />
            <SkeletonBlock className="h-4 w-full" />
            <SkeletonBlock className="h-4 w-4/5" />
          </section>
        </div>
      </div>
    </div>
  )
}

function PortalPageHeaderPlaceholder({ hasToday = false, hasProgram = false }) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
      <div className="space-y-3">
        <SkeletonBlock className="h-3 w-36" />
        <SkeletonBlock className="h-8 w-64 max-w-full" />
        <SkeletonBlock className="h-4 w-56 max-w-full" />
      </div>
      <div className="flex items-end gap-2">
        {hasProgram && (
          <div className="space-y-2">
            <SkeletonBlock className="h-3 w-28" />
            <SkeletonBlock className="h-11 w-44 rounded-xl" />
          </div>
        )}
        {hasToday && <SkeletonBlock className="h-11 w-20 rounded-xl" />}
        <SkeletonBlock className="h-11 w-40 rounded-xl" />
      </div>
    </div>
  )
}

function PortalPagePlaceholder({ children, hasToday = false, hasProgram = false }) {
  return (
    <div className="space-y-6 py-2">
      <PortalPageHeaderPlaceholder hasToday={hasToday} hasProgram={hasProgram} />
      {children}
    </div>
  )
}

function ScheduleCardPlaceholder() {
  return (
    <article className="space-y-3 rounded-xl border border-border bg-soft p-4">
      <SkeletonBlock className="h-3 w-28" />
      <SkeletonBlock className="h-5 w-3/4 max-w-full" />
      <SkeletonBlock className="h-4 w-2/5 max-w-full" />
      <div className="border-t border-border pt-3">
        <SkeletonBlock className="h-3 w-4/5 max-w-full" />
        <SkeletonBlock className="mt-2 h-3 w-2/3 max-w-full" />
      </div>
    </article>
  )
}

function StudentDashboardPlaceholder() {
  return (
    <PortalPagePlaceholder>
      <div className="space-y-6">
        <div className="grid gap-6 2xl:grid-cols-[minmax(0,1fr)_19rem]">
          <section className="space-y-5 rounded-2xl border border-border bg-surface p-5 sm:p-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="space-y-2">
                <SkeletonBlock className="h-3 w-36" />
                <SkeletonBlock className="h-6 w-40" />
              </div>
              <SkeletonBlock className="h-4 w-48 max-w-full" />
            </div>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {[0, 1, 2].map((item) => <ScheduleCardPlaceholder key={item} />)}
            </div>
          </section>
          <aside className="space-y-5">
            {[0, 1].map((item) => (
              <section key={item} className="space-y-3 rounded-2xl border border-border bg-surface p-5">
                <SkeletonBlock className="h-3 w-32" />
                <SkeletonBlock className="h-5 w-40 max-w-full" />
                {item === 1 && <SkeletonBlock className="h-3 w-24" />}
              </section>
            ))}
            <SkeletonBlock className="h-12 w-full rounded-xl" />
          </aside>
        </div>
        <section className="space-y-5 rounded-2xl border border-border bg-surface p-5 sm:p-6">
          <div className="space-y-2">
            <SkeletonBlock className="h-6 w-56 max-w-full" />
            <SkeletonBlock className="h-4 w-72 max-w-full" />
          </div>
          {[0, 1].map((item) => (
            <div key={item} className="space-y-4 rounded-xl bg-soft p-4">
              <SkeletonBlock className="h-4 w-52 max-w-full" />
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {[0, 1, 2].map((card) => <ScheduleCardPlaceholder key={card} />)}
              </div>
            </div>
          ))}
        </section>
      </div>
    </PortalPagePlaceholder>
  )
}

function TeacherDashboardPlaceholder() {
  return (
    <PortalPagePlaceholder hasToday>
      <div className="space-y-6">
        <section className="space-y-5 rounded-2xl border border-border bg-surface p-5 sm:p-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="space-y-2">
              <SkeletonBlock className="h-3 w-40" />
              <SkeletonBlock className="h-6 w-64 max-w-full" />
            </div>
            <SkeletonBlock className="h-4 w-32" />
          </div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {[0, 1, 2].map((item) => <ScheduleCardPlaceholder key={item} />)}
          </div>
        </section>
        <section className="space-y-5 rounded-2xl border border-border bg-surface p-5 sm:p-6">
          <div className="space-y-2">
            <SkeletonBlock className="h-6 w-56 max-w-full" />
            <SkeletonBlock className="h-4 w-72 max-w-full" />
          </div>
          {[0, 1].map((item) => (
            <div key={item} className="space-y-4 rounded-xl bg-soft p-4">
              <SkeletonBlock className="h-4 w-52 max-w-full" />
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {[0, 1, 2].map((card) => <ScheduleCardPlaceholder key={card} />)}
              </div>
            </div>
          ))}
        </section>
        <section className="space-y-4 rounded-2xl border border-border bg-surface p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-2">
              <SkeletonBlock className="h-3 w-40" />
              <SkeletonBlock className="h-6 w-52 max-w-full" />
            </div>
            <SkeletonBlock className="h-10 w-36 rounded-xl" />
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {[0, 1].map((item) => <ScheduleCardPlaceholder key={item} />)}
          </div>
        </section>
      </div>
    </PortalPagePlaceholder>
  )
}

function CoordinatorDashboardPlaceholder() {
  return (
    <PortalPagePlaceholder hasToday hasProgram>
      <div className="space-y-6">
        <section className="space-y-4 rounded-2xl border border-border bg-surface p-5 sm:p-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="space-y-2">
              <SkeletonBlock className="h-3 w-40" />
              <SkeletonBlock className="h-6 w-48 max-w-full" />
            </div>
            <SkeletonBlock className="h-4 w-36" />
          </div>
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {[0, 1, 2].map((item) => <ScheduleCardPlaceholder key={item} />)}
          </div>
        </section>
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((item) => (
            <div key={item} className="space-y-3 rounded-2xl border border-border bg-surface p-5">
              <SkeletonBlock className="h-3 w-32 max-w-full" />
              <SkeletonBlock className="h-8 w-16" />
              <SkeletonBlock className="h-3 w-36 max-w-full" />
            </div>
          ))}
        </section>
        <div className="grid gap-3 sm:grid-cols-2">
          {[0, 1].map((item) => <SkeletonBlock key={item} className="h-14 rounded-xl" />)}
        </div>
        <SkeletonBlock className="h-16 w-full rounded-xl" />
      </div>
    </PortalPagePlaceholder>
  )
}

function TimetablePlaceholder() {
  const weekdays = ['Time', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  const rows = [0, 1, 2, 3, 4]

  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-surface">
      <div className="flex flex-wrap items-end justify-between gap-4 p-5 sm:p-6">
        <div className="space-y-3">
          <SkeletonBlock className="h-6 w-60 max-w-full" />
          <SkeletonBlock className="h-4 w-80 max-w-full" />
        </div>
        <SkeletonBlock className="h-4 w-24" />
      </div>
      <div className="overflow-x-auto">
        <div className="min-w-[1050px] px-4 pb-4">
          <div
            className="grid"
            style={{ gridTemplateColumns: 'minmax(5rem, 0.7fr) repeat(6, minmax(8rem, 1fr))' }}
          >
            {weekdays.map((day) => (
              <div key={day} className="border border-border bg-soft p-3">
                <SkeletonBlock className="h-4 w-16 max-w-full" />
              </div>
            ))}
            {rows.flatMap((row) => [
              <div key={`time-${row}`} className="border border-border p-3">
                <SkeletonBlock className="h-4 w-12" />
              </div>,
              ...weekdays.slice(1).map((day, column) => (
                <div key={`${row}-${day}`} className="min-h-24 border border-border p-2">
                  {(row + column) % 3 !== 0 && (
                    <div className={`space-y-2 rounded-lg border p-3 ${row === 1 && column === 2 ? 'border-primary/30 bg-primary/10' : 'border-border bg-soft'}`}>
                      <SkeletonBlock className="h-3 w-3/5" />
                      <SkeletonBlock className="h-4 w-4/5" />
                      <SkeletonBlock className="h-3 w-full" />
                    </div>
                  )}
                </div>
              )),
            ])}
          </div>
        </div>
      </div>
    </section>
  )
}

function TeacherTimetablePlaceholder() {
  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-surface">
      <div className="flex flex-wrap items-end justify-between gap-4 p-5 sm:p-6">
        <div className="space-y-2">
          <SkeletonBlock className="h-6 w-64 max-w-full" />
          <SkeletonBlock className="h-4 w-80 max-w-full" />
        </div>
        <div className="space-y-2">
          <SkeletonBlock className="h-3 w-16" />
          <SkeletonBlock className="h-11 w-48 rounded-xl" />
        </div>
      </div>
      <div className="overflow-x-auto">
        <div className="min-w-[1050px] px-4 pb-2">
          <div className="grid" style={{ gridTemplateColumns: 'minmax(5rem, 0.7fr) repeat(6, minmax(10rem, 1fr))' }}>
            {['Time', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map((day) => (
              <div key={day} className="border border-border bg-soft p-3">
                <SkeletonBlock className="h-4 w-20 max-w-full" />
                {day !== 'Time' && <SkeletonBlock className="mt-2 h-3 w-12" />}
              </div>
            ))}
            {[0, 1, 2, 3, 4].flatMap((row) => [
              <div key={`time-${row}`} className="border border-border p-3"><SkeletonBlock className="h-4 w-14" /></div>,
              ...[0, 1, 2, 3, 4, 5].map((column) => (
                <div key={`${row}-${column}`} className="min-h-24 space-y-2 border border-border p-2">
                  {(row + column) % 3 !== 0 && (
                    <div className="space-y-2 rounded-lg border border-border bg-soft p-3">
                      <SkeletonBlock className="h-3 w-2/3" />
                      <SkeletonBlock className="h-4 w-4/5" />
                      <SkeletonBlock className="h-3 w-full" />
                      <SkeletonBlock className="h-3 w-3/4" />
                    </div>
                  )}
                </div>
              )),
            ])}
          </div>
        </div>
      </div>
      <div className="px-5 py-3"><SkeletonBlock className="h-3 w-80 max-w-full" /></div>
    </section>
  )
}

function TeacherExamsPlaceholder() {
  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(18rem,0.8fr)]">
      {[0, 1].map((section) => (
        <section key={section} className="space-y-5 rounded-2xl border border-border bg-surface p-5 sm:p-6">
          <div className="space-y-2">
            <SkeletonBlock className="h-6 w-56 max-w-full" />
            <SkeletonBlock className="h-4 w-60 max-w-full" />
          </div>
          {[0, 1, 2].map((item) => (
            <article key={item} className="space-y-3 rounded-xl bg-soft p-4">
              {section === 1 && <SkeletonBlock className="h-3 w-28" />}
              <SkeletonBlock className="h-5 w-48 max-w-full" />
              <SkeletonBlock className="h-4 w-3/4 max-w-full" />
              <SkeletonBlock className="h-4 w-2/3 max-w-full" />
            </article>
          ))}
        </section>
      ))}
    </div>
  )
}

function ExamsPlaceholder() {
  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-surface">
      <div className="p-5 sm:p-6">
        <SkeletonBlock className="h-6 w-56 max-w-full" />
        <SkeletonBlock className="mt-2 h-4 w-80 max-w-full" />
      </div>
      <div className="overflow-x-auto">
        <div className="min-w-[640px]">
          <div className="grid grid-cols-4 bg-soft">
            {[0, 1, 2, 3].map((item) => (
              <div key={item} className="border border-border p-3"><SkeletonBlock className="h-4 w-20" /></div>
            ))}
          </div>
          {[0, 1, 2, 3].map((row) => (
            <div key={row} className="grid grid-cols-4">
              {[0, 1, 2, 3].map((cell) => (
                <div key={cell} className="border border-border p-4"><SkeletonBlock className="h-4 w-full max-w-36" /></div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function DirectoryPlaceholder() {
  return (
    <section className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
      <div className="space-y-2">
        <SkeletonBlock className="h-6 w-48" />
        <SkeletonBlock className="h-4 w-72 max-w-full" />
      </div>
      <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2, 3, 4, 5].map((item) => (
          <article key={item} className="space-y-3 rounded-xl border border-border bg-soft p-4">
            <SkeletonBlock className="h-5 w-40 max-w-full" />
            <SkeletonBlock className="h-4 w-3/4 max-w-full" />
            <SkeletonBlock className="h-4 w-24" />
          </article>
        ))}
      </div>
    </section>
  )
}

function CoordinatorDirectoryPlaceholder() {
  return (
    <section className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
      <div className="space-y-2">
        <SkeletonBlock className="h-6 w-56 max-w-full" />
        <SkeletonBlock className="h-4 w-80 max-w-full" />
      </div>
      <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2, 3, 4, 5].map((item) => (
          <article key={item} className="space-y-3 rounded-xl border border-border bg-soft p-4">
            <SkeletonBlock className="h-5 w-40 max-w-full" />
            <SkeletonBlock className="h-4 w-3/4 max-w-full" />
            <SkeletonBlock className="h-4 w-28" />
            <SkeletonBlock className="h-4 w-24" />
          </article>
        ))}
      </div>
    </section>
  )
}

function SyllabusPlaceholder() {
  return (
    <div className="space-y-5">
      <section className="space-y-5 rounded-2xl border border-border bg-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-2">
            <SkeletonBlock className="h-6 w-48" />
            <SkeletonBlock className="h-4 w-80 max-w-full" />
          </div>
          <SkeletonBlock className="h-11 w-64 max-w-full rounded-xl" />
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {[0, 1, 2].map((item) => (
            <div key={item} className="space-y-3 rounded-xl bg-soft p-4">
              <SkeletonBlock className="h-3 w-24" />
              <SkeletonBlock className="h-5 w-40 max-w-full" />
              {item === 2 && <SkeletonBlock className="h-2 w-full rounded-full" />}
            </div>
          ))}
        </div>
      </section>
      {[0, 1, 2, 3].map((module) => (
        <section key={module} className="space-y-4 rounded-2xl border border-border bg-surface p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-2">
              <SkeletonBlock className="h-3 w-24" />
              <SkeletonBlock className="h-5 w-48 max-w-full" />
            </div>
            <SkeletonBlock className="h-7 w-24 rounded-full" />
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {[0, 1, 2, 3].map((topic) => (
              <div key={topic} className="flex min-h-12 items-center justify-between gap-3 rounded-xl border border-border p-3">
                <SkeletonBlock className="h-4 w-3/5 max-w-full" />
                <SkeletonBlock className="h-3 w-20 shrink-0" />
              </div>
            ))}
          </div>
          {module === 0 && <SkeletonBlock className="h-24 w-full rounded-xl" />}
        </section>
      ))}
    </div>
  )
}

function CoordinatorSyllabusPlaceholder() {
  return (
    <div className="space-y-5">
      <section className="space-y-5 rounded-2xl border border-border bg-surface p-5 sm:p-6">
        <div className="space-y-2">
          <SkeletonBlock className="h-6 w-64 max-w-full" />
          <SkeletonBlock className="h-4 w-96 max-w-full" />
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {[0, 1, 2].map((item) => (
            <div key={item} className="space-y-3 rounded-xl bg-soft p-4">
              <SkeletonBlock className="h-3 w-32" />
              <SkeletonBlock className="h-8 w-20" />
            </div>
          ))}
        </div>
      </section>
      <section className="overflow-hidden rounded-2xl border border-border bg-surface">
        <div className="overflow-x-auto">
          <div className="min-w-[900px]">
            <div className="grid grid-cols-6 bg-soft">
              {[0, 1, 2, 3, 4, 5].map((column) => (
                <div key={column} className="border border-border p-3"><SkeletonBlock className="h-4 w-24 max-w-full" /></div>
              ))}
            </div>
            {[0, 1, 2, 3, 4].map((row) => (
              <div key={row} className="grid grid-cols-6">
                {[0, 1, 2, 3, 4, 5].map((column) => (
                  <div key={column} className="border border-border p-4"><SkeletonBlock className="h-4 w-full max-w-32" /></div>
                ))}
              </div>
            ))}
          </div>
        </div>
        <div className="px-5 py-3"><SkeletonBlock className="h-3 w-96 max-w-full" /></div>
      </section>
    </div>
  )
}

function LeaveFormPlaceholder() {
  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(18rem,0.8fr)]">
      <section className="space-y-5 rounded-2xl border border-border bg-surface p-5 sm:p-6">
        <div className="space-y-2">
          <SkeletonBlock className="h-6 w-40" />
          <SkeletonBlock className="h-4 w-64 max-w-full" />
        </div>
        <div className="space-y-4">
          <div className="space-y-2"><SkeletonBlock className="h-3 w-24" /><SkeletonBlock className="h-11 w-full rounded-xl" /></div>
          <div className="grid gap-4 sm:grid-cols-2">
            {[0, 1].map((item) => <SkeletonBlock key={item} className="h-16 rounded-xl" />)}
          </div>
          <div className="space-y-2"><SkeletonBlock className="h-3 w-20" /><SkeletonBlock className="h-28 w-full rounded-xl" /></div>
          <SkeletonBlock className="h-11 w-44 rounded-xl" />
        </div>
      </section>
      <section className="space-y-4 rounded-2xl border border-border bg-surface p-5 sm:p-6">
        <SkeletonBlock className="h-6 w-40" />
        {[0, 1].map((item) => (
          <article key={item} className="space-y-3 rounded-xl bg-soft p-4">
            <div className="flex justify-between gap-3"><SkeletonBlock className="h-4 w-32" /><SkeletonBlock className="h-6 w-20 rounded-full" /></div>
            <SkeletonBlock className="h-4 w-3/4 max-w-full" />
            <SkeletonBlock className="h-4 w-full" />
          </article>
        ))}
      </section>
    </div>
  )
}

function LeaveInboxPlaceholder() {
  return (
    <section className="space-y-4">
      <div className="space-y-2">
        <SkeletonBlock className="h-6 w-48" />
        <SkeletonBlock className="h-4 w-80 max-w-full" />
      </div>
      {[0, 1, 2].map((item) => (
        <article key={item} className="space-y-4 rounded-2xl border border-border bg-surface p-5">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-2">
              <SkeletonBlock className="h-3 w-40" />
              <SkeletonBlock className="h-5 w-44 max-w-full" />
            </div>
            <SkeletonBlock className="h-7 w-20 rounded-full" />
          </div>
          <SkeletonBlock className="h-4 w-56 max-w-full" />
          <SkeletonBlock className="h-4 w-3/4 max-w-full" />
          <div className="space-y-2">
            <SkeletonBlock className="h-3 w-48" />
            <SkeletonBlock className="h-20 w-full rounded-xl" />
          </div>
          <div className="flex flex-wrap gap-3">
            <SkeletonBlock className="h-10 w-40 rounded-xl" />
            <SkeletonBlock className="h-10 w-40 rounded-xl" />
          </div>
        </article>
      ))}
    </section>
  )
}

function ExtraClassesPlaceholder() {
  return (
    <div className="space-y-6">
      <section className="space-y-5 rounded-2xl border border-border bg-surface p-5 sm:p-6">
        <div className="space-y-2">
          <SkeletonBlock className="h-6 w-48" />
          <SkeletonBlock className="h-4 w-full max-w-3xl" />
          <SkeletonBlock className="h-4 w-4/5 max-w-2xl" />
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          {[0, 1, 2, 3].map((item) => (
            <div key={item} className="space-y-2">
              <SkeletonBlock className="h-3 w-40 max-w-full" />
              <SkeletonBlock className="h-11 w-full rounded-xl" />
            </div>
          ))}
          <div className="space-y-3 rounded-xl bg-soft p-4 lg:col-span-2">
            <SkeletonBlock className="h-4 w-64 max-w-full" />
            <SkeletonBlock className="h-4 w-full max-w-3xl" />
            <SkeletonBlock className="h-11 w-full rounded-xl" />
          </div>
          <SkeletonBlock className="h-11 w-48 rounded-xl lg:col-span-2" />
        </div>
        <div>
          <SkeletonBlock className="h-5 w-64 max-w-full" />
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {[0, 1, 2, 3].map((item) => (
              <article key={item} className="space-y-3 rounded-xl bg-soft p-4">
                <div className="flex justify-between gap-3"><SkeletonBlock className="h-4 w-36" /><SkeletonBlock className="h-4 w-24" /></div>
                <SkeletonBlock className="h-3 w-4/5 max-w-full" />
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="space-y-4 rounded-2xl border border-border bg-surface p-5 sm:p-6">
        <div className="space-y-2">
          <SkeletonBlock className="h-6 w-56 max-w-full" />
          <SkeletonBlock className="h-4 w-80 max-w-full" />
        </div>
        <div className="overflow-x-auto">
          <div className="min-w-[720px]">
            <div className="grid grid-cols-5 bg-soft">
              {[0, 1, 2, 3, 4].map((column) => (
                <div key={column} className="border border-border p-3"><SkeletonBlock className="h-4 w-24 max-w-full" /></div>
              ))}
            </div>
            {[0, 1, 2, 3, 4].map((row) => (
              <div key={row} className="grid grid-cols-5">
                {[0, 1, 2, 3, 4].map((column) => (
                  <div key={column} className="border border-border p-4"><SkeletonBlock className="h-4 w-full max-w-28" /></div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}

function AccountsPlaceholder() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-3">
          <SkeletonBlock className="h-3 w-36" />
          <SkeletonBlock className="h-8 w-64 max-w-full" />
          <SkeletonBlock className="h-4 w-80 max-w-full" />
        </div>
        <div className="space-y-2 rounded-2xl bg-soft px-4 py-3">
          <SkeletonBlock className="h-3 w-24" />
          <SkeletonBlock className="h-4 w-40" />
        </div>
      </div>
      <section className="space-y-5 rounded-2xl border border-border bg-surface p-5 sm:p-7">
        <div className="space-y-2">
          <SkeletonBlock className="h-6 w-52" />
          <SkeletonBlock className="h-4 w-80 max-w-full" />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {[0, 1, 2].map((item) => (
            <div key={item} className="space-y-2"><SkeletonBlock className="h-3 w-24" /><SkeletonBlock className="h-11 w-full rounded-xl" /></div>
          ))}
        </div>
        <SkeletonBlock className="h-11 w-64 max-w-full rounded-xl" />
      </section>
      <section className="space-y-5 rounded-2xl border border-border bg-surface p-5 sm:p-7">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="space-y-2">
            <SkeletonBlock className="h-6 w-48" />
            <SkeletonBlock className="h-4 w-80 max-w-full" />
          </div>
          <SkeletonBlock className="h-4 w-40" />
        </div>
        <div className="divide-y divide-border">
          {[0, 1, 2].map((item) => (
            <div key={item} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <SkeletonBlock className="h-4 w-64 max-w-full" />
              <div className="flex items-center gap-3">
                <SkeletonBlock className="h-7 w-28 rounded-full" />
                <SkeletonBlock className="h-9 w-28 rounded-lg" />
              </div>
            </div>
          ))}
        </div>
      </section>
      <CoordinatorLeaveInboxPlaceholder />
    </div>
  )
}

function CoordinatorLeaveInboxPlaceholder() {
  return (
    <section className="space-y-5 rounded-2xl border border-border bg-surface p-5 sm:p-7">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-2">
          <SkeletonBlock className="h-6 w-72 max-w-full" />
          <SkeletonBlock className="h-4 w-80 max-w-full" />
        </div>
        <SkeletonBlock className="h-7 w-24 rounded-full" />
      </div>
      {[0, 1].map((item) => (
        <article key={item} className="space-y-3 rounded-xl border border-border bg-soft p-4">
          <div className="flex justify-between gap-3"><SkeletonBlock className="h-5 w-48 max-w-full" /><SkeletonBlock className="h-6 w-20 rounded-full" /></div>
          <SkeletonBlock className="h-4 w-56 max-w-full" />
          <SkeletonBlock className="h-20 w-full rounded-xl" />
          <div className="flex gap-3"><SkeletonBlock className="h-10 w-40 rounded-xl" /><SkeletonBlock className="h-10 w-40 rounded-xl" /></div>
        </article>
      ))}
      <SkeletonBlock className="h-3 w-80 max-w-full" />
    </section>
  )
}

function TimetableImportPlaceholder() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-3">
          <SkeletonBlock className="h-3 w-36" />
          <SkeletonBlock className="h-8 w-64 max-w-full" />
          <SkeletonBlock className="h-4 w-full max-w-2xl" />
        </div>
        <div className="space-y-2 rounded-2xl bg-soft px-4 py-3">
          <SkeletonBlock className="h-3 w-24" />
          <SkeletonBlock className="h-4 w-40" />
        </div>
      </div>
      <section className="space-y-5 rounded-3xl border border-border bg-surface p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-3">
            <SkeletonBlock className="h-3 w-36" />
            <SkeletonBlock className="h-6 w-72 max-w-full" />
            <SkeletonBlock className="h-4 w-full max-w-3xl" />
          </div>
          <SkeletonBlock className="h-10 w-44 rounded-xl" />
        </div>
        <div className="grid gap-4 rounded-2xl bg-soft p-4 sm:grid-cols-3">
          {[0, 1, 2].map((item) => (
            <div key={item} className="space-y-2">
              <SkeletonBlock className="h-4 w-20" />
              <SkeletonBlock className="h-3 w-full" />
              <SkeletonBlock className="h-3 w-4/5" />
            </div>
          ))}
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <div className="min-w-0 flex-1 space-y-2">
            <SkeletonBlock className="h-3 w-64 max-w-full" />
            <SkeletonBlock className="h-12 w-full rounded-xl" />
          </div>
          <SkeletonBlock className="h-12 w-44 rounded-xl" />
        </div>
        <SkeletonBlock className="h-4 w-96 max-w-full" />
      </section>
    </div>
  )
}

function AdminDashboardPlaceholder() {
  return (
    <main className="min-h-screen bg-background px-4 py-6 text-foreground sm:px-8 lg:px-12">
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5">
          <div className="space-y-2">
            <SkeletonBlock className="h-3 w-48" />
            <SkeletonBlock className="h-8 w-64 max-w-full" />
            <SkeletonBlock className="h-4 w-48 max-w-full" />
          </div>
          <div className="flex gap-2">
            {[0, 1, 2].map((item) => <SkeletonBlock key={item} className="h-10 w-28 rounded-lg" />)}
          </div>
        </header>
        <div className="grid gap-4 sm:grid-cols-3">
          {[0, 1, 2].map((item) => (
            <div key={item} className="space-y-3 rounded-2xl border border-border bg-surface p-5">
              <SkeletonBlock className="h-3 w-32" />
              <SkeletonBlock className="h-8 w-16" />
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-2 border-b border-border pb-3">
          {[0, 1, 2, 3].map((item) => <SkeletonBlock key={item} className="h-9 w-28 rounded-lg" />)}
        </div>
        <AdminRequestsContentPlaceholder />
      </div>
    </main>
  )
}

function AdminRequestsContentPlaceholder() {
  return (
    <section className="mt-5 space-y-4 rounded-2xl border border-border bg-surface p-5 sm:p-7">
      <div className="space-y-2">
        <SkeletonBlock className="h-6 w-56 max-w-full" />
        <SkeletonBlock className="h-4 w-full max-w-2xl" />
      </div>
      {[0, 1].map((item) => (
        <article key={item} className="flex flex-wrap items-start justify-between gap-4 rounded-xl border border-border p-5">
          <div className="min-w-0 flex-1 space-y-3">
            <SkeletonBlock className="h-5 w-56 max-w-full" />
            <SkeletonBlock className="h-4 w-72 max-w-full" />
            <SkeletonBlock className="h-4 w-64 max-w-full" />
          </div>
          <div className="flex gap-2">
            <SkeletonBlock className="h-9 w-24 rounded-lg" />
            <SkeletonBlock className="h-9 w-24 rounded-lg" />
          </div>
        </article>
      ))}
    </section>
  )
}

function AdminInstitutesContentPlaceholder() {
  return (
    <section className="mt-5 space-y-4 rounded-2xl border border-border bg-surface p-5 sm:p-7">
      <div className="space-y-2">
        <SkeletonBlock className="h-6 w-48" />
        <SkeletonBlock className="h-4 w-80 max-w-full" />
      </div>
      {[0, 1, 2].map((item) => (
        <article key={item} className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-4">
          <div className="space-y-2">
            <SkeletonBlock className="h-5 w-48 max-w-full" />
            <SkeletonBlock className="h-4 w-80 max-w-full" />
          </div>
          <div className="flex items-center gap-3">
            <SkeletonBlock className="h-7 w-20 rounded-full" />
            <SkeletonBlock className="h-9 w-28 rounded-lg" />
          </div>
        </article>
      ))}
    </section>
  )
}

function AdminStaffContentPlaceholder() {
  return (
    <section className="mt-5 space-y-4 rounded-2xl border border-border bg-surface p-5 sm:p-7">
      <div className="space-y-2">
        <SkeletonBlock className="h-6 w-52" />
        <SkeletonBlock className="h-4 w-80 max-w-full" />
      </div>
      <div className="grid gap-4 rounded-xl bg-soft p-4 sm:grid-cols-4">
        <SkeletonBlock className="h-16 rounded-xl sm:col-span-2" />
        <SkeletonBlock className="h-16 rounded-xl" />
        <SkeletonBlock className="h-16 rounded-xl" />
        <SkeletonBlock className="h-11 w-64 max-w-full rounded-xl sm:col-span-4" />
      </div>
      {[0, 1, 2].map((item) => (
        <div key={item} className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
          <SkeletonBlock className="h-4 w-64 max-w-full" />
          <div className="flex items-center gap-3"><SkeletonBlock className="h-4 w-24" /><SkeletonBlock className="h-7 w-20 rounded-full" /><SkeletonBlock className="h-9 w-20 rounded-lg" /></div>
        </div>
      ))}
    </section>
  )
}

function AdminPasswordResetsContentPlaceholder() {
  return (
    <section className="mt-5 rounded-2xl border border-border bg-surface p-5 sm:p-7">
      <section className="space-y-4 rounded-2xl border border-border bg-surface p-5 sm:p-6">
        <div className="space-y-2">
          <SkeletonBlock className="h-6 w-64 max-w-full" />
          <SkeletonBlock className="h-4 w-96 max-w-full" />
        </div>
        <div className="grid gap-3 rounded-xl bg-soft p-4 sm:grid-cols-[1fr_auto]">
          <div className="space-y-2"><SkeletonBlock className="h-3 w-64 max-w-full" /><SkeletonBlock className="h-11 w-full rounded-xl" /></div>
          <SkeletonBlock className="h-11 w-36 self-end rounded-xl" />
        </div>
        {[0, 1].map((item) => (
          <article key={item} className="flex flex-wrap items-center justify-between gap-4 border-t border-border py-4">
            <div className="space-y-2">
              <SkeletonBlock className="h-5 w-40" />
              <SkeletonBlock className="h-4 w-72 max-w-full" />
              <SkeletonBlock className="h-3 w-48" />
            </div>
            <div className="flex gap-2"><SkeletonBlock className="h-9 w-32 rounded-lg" /><SkeletonBlock className="h-9 w-20 rounded-lg" /></div>
          </article>
        ))}
      </section>
    </section>
  )
}

function AdminContentPlaceholder() {
  return (
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(320px,0.85fr)]">
      <section className="space-y-5 rounded-2xl border border-border bg-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-2"><SkeletonBlock className="h-3 w-28" /><SkeletonBlock className="h-6 w-56 max-w-full" /></div>
          <SkeletonBlock className="h-7 w-28 rounded-lg" />
        </div>
        <div className="space-y-5">
          {[0, 1, 2].map((fieldset) => (
            <div key={fieldset} className="space-y-4 rounded-xl border border-border p-4">
              <SkeletonBlock className="h-4 w-40" />
              <div className="grid gap-4 sm:grid-cols-2">
                {[0, 1, 2, 3].map((field) => <SkeletonBlock key={field} className="h-14 rounded-xl" />)}
              </div>
              {fieldset === 0 && <SkeletonBlock className="h-28 w-full rounded-xl" />}
            </div>
          ))}
        </div>
      </section>
      <aside className="space-y-5 rounded-2xl border border-border bg-surface p-5 sm:p-6">
        <SkeletonBlock className="h-4 w-40" />
        <div className="space-y-4 rounded-xl border border-border bg-soft p-5">
          {[0, 1, 2, 3, 4].map((item) => (
            <div key={item} className="space-y-2 border-b border-border pb-4 last:border-0">
              <SkeletonBlock className="h-4 w-2/3" />
              <SkeletonBlock className="h-3 w-full" />
              <SkeletonBlock className="h-3 w-4/5" />
            </div>
          ))}
        </div>
      </aside>
    </div>
  )
}

function AdminContentPagePlaceholder() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex min-h-16 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <SkeletonBlock className="size-9 rounded-xl" />
            <SkeletonBlock className="h-5 w-36" />
          </div>
          <div className="flex gap-2">
            {[0, 1, 2].map((item) => <SkeletonBlock key={item} className="h-10 w-28 rounded-xl" />)}
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-3">
            <SkeletonBlock className="h-3 w-36" />
            <SkeletonBlock className="h-8 w-64 max-w-full" />
            <SkeletonBlock className="h-4 w-full max-w-3xl" />
          </div>
          <SkeletonBlock className="h-8 w-48 rounded-full" />
        </div>
        <div className="mb-6 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          {[0, 1, 2, 3, 4].map((item) => <SkeletonBlock key={item} className="h-10 rounded-lg" />)}
        </div>
        <AdminContentPlaceholder />
      </div>
    </main>
  )
}

function LandingPlaceholder() {
  return (
    <div>
      <section className="relative isolate w-full overflow-hidden bg-primary text-white">
        <div className="mx-auto grid min-h-[560px] max-w-[1400px] items-center gap-12 px-6 py-16 sm:px-10 lg:min-h-[620px] lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:px-16 lg:py-20">
          <div className="space-y-5">
            <SkeletonBlock className="h-3 w-48 bg-white/20" />
            <SkeletonBlock className="h-12 w-4/5 bg-white/20" />
            <SkeletonBlock className="h-12 w-3/5 bg-white/20" />
            <SkeletonBlock className="h-5 w-full max-w-2xl bg-white/20" />
            <SkeletonBlock className="h-5 w-4/5 max-w-2xl bg-white/20" />
            <div className="flex flex-wrap gap-3 pt-2">
              <SkeletonBlock className="h-12 w-44 rounded-xl bg-white/20" />
              <SkeletonBlock className="h-12 w-44 rounded-xl bg-white/20" />
            </div>
          </div>
          <div className="mx-auto w-full max-w-xl space-y-4 rounded-[1.75rem] border border-white/20 bg-white/10 p-5">
            <div className="flex justify-between gap-4 border-b border-white/10 px-2 pb-4">
              <div className="space-y-2"><SkeletonBlock className="h-3 w-32 bg-white/20" /><SkeletonBlock className="h-4 w-48 bg-white/20" /></div>
              <SkeletonBlock className="h-7 w-16 rounded-full bg-white/20" />
            </div>
            <div className="flex justify-between gap-4 px-2">
              <div className="space-y-2"><SkeletonBlock className="h-3 w-32 bg-white/20" /><SkeletonBlock className="h-6 w-48 bg-white/20" /></div>
              <SkeletonBlock className="size-10 rounded-xl bg-white/20" />
            </div>
            {[0, 1, 2].map((item) => (
              <article key={item} className="grid grid-cols-[3.5rem_1fr] gap-3 rounded-xl border border-white/15 p-3.5">
                <SkeletonBlock className="h-4 w-12 bg-white/20" />
                <div className="space-y-2"><SkeletonBlock className="h-4 w-2/3 bg-white/20" /><SkeletonBlock className="h-3 w-full bg-white/20" /></div>
              </article>
            ))}
            <div className="grid grid-cols-3 gap-2 border-t border-white/10 pt-4">
              {[0, 1, 2].map((item) => <SkeletonBlock key={item} className="h-8 rounded-lg bg-white/20" />)}
            </div>
          </div>
        </div>
        <div className="absolute bottom-6 left-6 flex gap-2 sm:left-10 lg:left-16">
          {[0, 1, 2].map((item) => <SkeletonBlock key={item} className={`h-1.5 rounded-full bg-white/45 ${item === 0 ? 'w-9' : 'w-3'}`} />)}
        </div>
      </section>

      <section className="px-6 py-16 sm:px-10 sm:py-20 lg:px-16 lg:py-24">
        <div className="mx-auto max-w-[1200px]">
          <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
            <div className="space-y-5"><SkeletonBlock className="h-3 w-36" /><SkeletonBlock className="h-12 w-full max-w-md" /><SkeletonBlock className="h-12 w-4/5 max-w-md" /></div>
            <div className="space-y-4 lg:pt-12"><SkeletonBlock className="h-5 w-full" /><SkeletonBlock className="h-5 w-4/5" /><SkeletonBlock className="mt-8 h-px w-full" /></div>
          </div>
          <div className="mt-14 border-t border-border pt-8 sm:mt-16 sm:pt-10">
            <div className="grid gap-8 lg:grid-cols-[0.75fr_1.25fr] lg:gap-12">
              <div className="space-y-4"><SkeletonBlock className="h-3 w-28" /><SkeletonBlock className="h-8 w-64 max-w-full" /><SkeletonBlock className="h-8 w-48 max-w-full" /></div>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {[0, 1, 2, 3].map((item) => (
                  <article key={item} className="flex min-h-[170px] flex-col border border-border bg-surface p-5 sm:min-h-[185px] sm:p-6">
                    <SkeletonBlock className="h-8 w-10" />
                    <div className="mt-auto space-y-3 pt-7"><SkeletonBlock className="h-5 w-36" /><SkeletonBlock className="h-4 w-full" /><SkeletonBlock className="h-4 w-4/5" /></div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {[0, 1].map((section) => (
        <section key={section} className="px-6 py-20 sm:px-10 sm:py-24 lg:px-16 lg:py-28">
          <div className="mx-auto max-w-[1200px]">
              <div className="grid gap-8 border-b border-border pb-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-end lg:gap-20">
                <div className="space-y-5"><SkeletonBlock className="h-3 w-36" /><SkeletonBlock className="h-10 w-full max-w-lg" /><SkeletonBlock className="h-10 w-4/5 max-w-lg" /></div>
                <div className="space-y-4"><SkeletonBlock className="h-5 w-full" /><SkeletonBlock className="h-5 w-4/5" /></div>
              </div>
              {section === 0 ? (
                <div className="mt-5">
                  {[0, 1, 2, 3].map((row) => (
                    <article key={row} className="grid gap-6 border-b border-border py-9 sm:grid-cols-[72px_1fr] sm:gap-8 lg:grid-cols-[90px_1fr_1fr] lg:gap-12 lg:py-12">
                      <div className="flex gap-4 sm:flex-col"><SkeletonBlock className="h-8 w-10" /><SkeletonBlock className="h-3 w-8" /></div>
                      <div className="space-y-3"><SkeletonBlock className="h-3 w-32" /><SkeletonBlock className="h-8 w-56 max-w-full" /><SkeletonBlock className="h-4 w-full max-w-md" /><SkeletonBlock className="h-4 w-4/5 max-w-md" /></div>
                      <div className="space-y-4"><SkeletonBlock className="h-3 w-36" /><div className="grid gap-3 sm:grid-cols-2">{[0, 1, 2, 3].map((item) => <SkeletonBlock key={item} className="h-10 w-full" />)}</div></div>
                    </article>
                  ))}
                  <div className="mt-8 flex justify-between gap-4"><SkeletonBlock className="h-3 w-64" /><SkeletonBlock className="h-px w-16" /></div>
                </div>
              ) : (
                <div className="mt-12 grid gap-10 md:grid-cols-3 md:gap-0">
                  {[0, 1, 2].map((item) => (
                    <article key={item} className="space-y-5 border-border md:border-l md:px-8 first:md:border-l-0 first:md:pl-0 last:md:pr-0">
                      <SkeletonBlock className="h-14 w-16" /><SkeletonBlock className="h-7 w-48 max-w-full" /><SkeletonBlock className="h-4 w-full max-w-sm" /><SkeletonBlock className="h-4 w-4/5 max-w-sm" /><SkeletonBlock className="mt-8 h-px w-10" />
                    </article>
                  ))}
                </div>
              )}
            {section === 1 && <div className="mt-16 border-t border-border pt-6"><SkeletonBlock className="h-3 w-80 max-w-full" /></div>}
          </div>
        </section>
      ))}

      <section className="px-6 py-20 sm:px-10 sm:py-24 lg:px-16 lg:py-28">
        <div className="mx-auto max-w-[1200px]">
          <div className="grid gap-8 border-b border-border pb-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-end lg:gap-20">
            <div className="space-y-5"><SkeletonBlock className="h-3 w-36" /><SkeletonBlock className="h-10 w-full max-w-lg" /><SkeletonBlock className="h-10 w-4/5 max-w-lg" /></div>
            <div className="space-y-4"><SkeletonBlock className="h-5 w-full" /><SkeletonBlock className="h-5 w-4/5" /></div>
          </div>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {[0, 1, 2].map((item) => (
              <article key={item} className="flex min-h-56 flex-col rounded-2xl border border-border bg-surface p-6 sm:p-7">
                <SkeletonBlock className="size-11 rounded-full" /><SkeletonBlock className="mt-7 h-6 w-48 max-w-full" /><SkeletonBlock className="mt-3 h-4 w-full" /><SkeletonBlock className="mt-2 h-4 w-4/5" />
              </article>
            ))}
          </div>
          <div className="mt-6 flex flex-col gap-5 rounded-2xl border border-border bg-soft p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div className="space-y-2"><SkeletonBlock className="h-4 w-full max-w-3xl" /><SkeletonBlock className="h-4 w-4/5 max-w-2xl" /></div>
            <SkeletonBlock className="h-11 w-44 shrink-0 rounded-xl" />
          </div>
        </div>
      </section>
    </div>
  )
}

function PublicPagePlaceholder({ variant = 'public-page' }) {
  return (
    <section className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <SkeletonBlock className="mb-8 h-5 w-32" />
      <div className="rounded-3xl border border-border bg-surface p-7 shadow-sm sm:p-10">
        <SkeletonBlock className="h-4 w-36" />
        <SkeletonBlock className="mt-3 h-10 w-2/3 max-w-full" />
        <div className="mt-6 space-y-6 text-base leading-7">
          {variant !== 'public-faq' && (
            <>
              <SkeletonBlock className="h-4 w-full" />
              <SkeletonBlock className="h-4 w-4/5" />
            </>
          )}
          {variant === 'public-contact' ? (
            <article className="rounded-2xl border border-border bg-soft p-5 sm:p-6">
              <SkeletonBlock className="h-3 w-32" />
              <SkeletonBlock className="mt-3 h-6 w-56 max-w-full" />
              <SkeletonBlock className="mt-3 h-4 w-full" />
              <SkeletonBlock className="mt-2 h-4 w-4/5" />
            </article>
          ) : variant === 'public-faq' ? (
            <div className="space-y-4">
              {[0, 1].map((item) => (
                <div key={item} className="rounded-xl border border-border px-5 py-4">
                  <SkeletonBlock className="h-5 w-3/4 max-w-full" />
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-6">
              {Array.from({ length: variant === 'public-terms' ? 3 : 4 }, (_, item) => (
                <section key={item}>
                  <SkeletonBlock className="h-6 w-56 max-w-full" />
                  <SkeletonBlock className="mt-3 h-4 w-full" />
                  <SkeletonBlock className="mt-2 h-4 w-4/5" />
                </section>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

function FormPlaceholder({ variant }) {
  const isLogin = variant === 'login'
  if (isLogin) {
    return (
      <main className="grid min-h-screen place-items-center bg-background px-5 py-12 text-foreground">
        <section className="w-full max-w-md rounded-3xl border border-border bg-surface p-7 shadow-xl sm:p-9">
          <SkeletonBlock className="h-4 w-32" />
          <SkeletonBlock className="mt-8 h-3 w-28" />
          <SkeletonBlock className="mt-2 h-9 w-64 max-w-full" />
          <SkeletonBlock className="mt-3 h-4 w-full" />
          <SkeletonBlock className="mt-2 h-4 w-4/5" />
          <div className="mt-7 space-y-5">
            {[0, 1].map((item) => (
              <div key={item} className="space-y-2">
                <SkeletonBlock className="h-3 w-20" />
                <SkeletonBlock className="h-11 w-full rounded-xl" />
              </div>
            ))}
            <SkeletonBlock className="h-11 w-full rounded-xl" />
          </div>
          <SkeletonBlock className="mt-4 h-4 w-32" />
        </section>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-background px-5 py-12 text-foreground">
      <div className="mx-auto max-w-3xl">
        <SkeletonBlock className="h-4 w-40" />
        <section className="mt-6 rounded-3xl border border-border bg-surface p-7 shadow-xl sm:p-10">
          <SkeletonBlock className="h-3 w-32" />
          <SkeletonBlock className="mt-2 h-9 w-80 max-w-full" />
          <SkeletonBlock className="mt-3 h-4 w-full max-w-2xl" />
          <SkeletonBlock className="mt-2 h-4 w-4/5 max-w-xl" />
          <div className="mt-7 grid gap-5 sm:grid-cols-2">
            {[0, 1, 2, 3, 4, 5, 6, 7].map((item) => (
              <div key={item} className={`space-y-2 ${item === 7 ? 'sm:col-span-2' : ''}`}>
                <SkeletonBlock className="h-3 w-28" />
                <SkeletonBlock className={item === 7 ? 'h-24 w-full rounded-xl' : 'h-11 w-full rounded-xl'} />
              </div>
            ))}
            <SkeletonBlock className="h-11 w-48 rounded-xl sm:col-span-2" />
          </div>
        </section>
      </div>
    </main>
  )
}

function WorkInProgressPlaceholder({ roleLabel, hasResetPanel = false }) {
  return (
    <main className="relative min-h-screen bg-background px-6 py-12 text-foreground">
      <div className="absolute right-6 top-6 flex gap-2">
        {[0, 1].map((item) => <SkeletonBlock key={item} className="h-10 w-28 rounded-lg" />)}
      </div>
      <div className={`${hasResetPanel ? 'mx-auto max-w-xl pt-8 text-center' : 'grid min-h-[calc(100vh-6rem)] place-items-center text-center'}`}>
        <div className="mx-auto max-w-xl space-y-3">
          <SkeletonBlock className={`mx-auto h-3 ${roleLabel === 'Helpdesk workspace' ? 'w-44' : 'w-40'}`} />
          <SkeletonBlock className="mx-auto h-9 w-64 max-w-full" />
          <SkeletonBlock className="mx-auto h-4 w-full max-w-lg" />
        </div>
      </div>
      {hasResetPanel && (
        <section className="mx-auto mt-10 max-w-5xl space-y-4 rounded-2xl border border-border bg-surface p-5 sm:p-7">
          <div className="space-y-2">
            <SkeletonBlock className="h-6 w-64 max-w-full" />
            <SkeletonBlock className="h-4 w-96 max-w-full" />
          </div>
          {[0, 1].map((item) => (
            <article key={item} className="flex flex-wrap items-center justify-between gap-4 border-t border-border py-4">
              <div className="space-y-2"><SkeletonBlock className="h-5 w-40" /><SkeletonBlock className="h-4 w-72 max-w-full" /><SkeletonBlock className="h-3 w-48" /></div>
              <div className="flex gap-2"><SkeletonBlock className="h-9 w-32 rounded-lg" /><SkeletonBlock className="h-9 w-20 rounded-lg" /></div>
            </article>
          ))}
        </section>
      )}
    </main>
  )
}

function PortalRoutePlaceholder({ roleLabel, navigationCount, content }) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border bg-surface">
        <div className="mx-auto grid min-h-[72px] max-w-[1680px] grid-cols-[1fr_auto_1fr] items-center gap-3 px-4 sm:px-6">
          <SkeletonBlock className="size-10 rounded-xl" />
          <div className="flex items-center gap-2.5">
            <SkeletonBlock className="size-9 rounded-xl" />
            <SkeletonBlock className="h-5 w-28" />
          </div>
          <div className="flex items-center justify-self-end gap-2 sm:gap-3">
            <SkeletonBlock className="size-10 rounded-xl" />
            <div className="hidden space-y-2 sm:block"><SkeletonBlock className="h-3 w-28" /><SkeletonBlock className="h-3 w-24" /></div>
            <SkeletonBlock className="h-10 w-20 rounded-xl" />
          </div>
        </div>
      </header>
      <div className="mx-auto flex min-h-[calc(100vh-72px)] max-w-[1680px]">
        <aside className="hidden w-64 shrink-0 border-r border-border p-4 lg:block">
          <div className="space-y-3 rounded-2xl bg-soft p-4">
            <SkeletonBlock className="h-3 w-20" />
            <SkeletonBlock className="h-4 w-40 max-w-full" />
            {roleLabel.includes('Coordinator') && <SkeletonBlock className="h-10 w-full rounded-xl" />}
          </div>
          <div className="mt-5 space-y-2">
            <SkeletonBlock className="mb-3 h-3 w-24" />
            {Array.from({ length: navigationCount }, (_, item) => (
              <SkeletonBlock key={item} className="h-11 w-full rounded-xl" />
            ))}
          </div>
          <SkeletonBlock className="mt-8 h-3 w-40 max-w-full" />
        </aside>
        <main className="min-w-0 flex-1">
          <div className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            {content}
          </div>
        </main>
      </div>
    </div>
  )
}

export function PageLoadingPlaceholder({ variant = 'dashboard' }) {
  const placeholders = {
    dashboard: <DashboardPlaceholder />,
    'student-dashboard': <StudentDashboardPlaceholder />,
    'teacher-dashboard': <TeacherDashboardPlaceholder />,
    'coordinator-dashboard': <CoordinatorDashboardPlaceholder />,
    timetable: <PortalPagePlaceholder><TimetablePlaceholder /></PortalPagePlaceholder>,
    'student-timetable': <PortalPagePlaceholder><TimetablePlaceholder /></PortalPagePlaceholder>,
    'teacher-timetable': <PortalPagePlaceholder hasToday><TeacherTimetablePlaceholder /></PortalPagePlaceholder>,
    exams: <PortalPagePlaceholder><ExamsPlaceholder /></PortalPagePlaceholder>,
    'student-exams': <PortalPagePlaceholder><ExamsPlaceholder /></PortalPagePlaceholder>,
    'teacher-exams': <PortalPagePlaceholder hasToday><TeacherExamsPlaceholder /></PortalPagePlaceholder>,
    directory: <PortalPagePlaceholder><DirectoryPlaceholder /></PortalPagePlaceholder>,
    'student-teachers': <PortalPagePlaceholder><DirectoryPlaceholder /></PortalPagePlaceholder>,
    'coordinator-teachers': <PortalPagePlaceholder hasToday hasProgram><CoordinatorDirectoryPlaceholder /></PortalPagePlaceholder>,
    syllabus: <PortalPagePlaceholder hasToday><SyllabusPlaceholder /></PortalPagePlaceholder>,
    'teacher-syllabus': <PortalPagePlaceholder hasToday><SyllabusPlaceholder /></PortalPagePlaceholder>,
    'coordinator-syllabus': <PortalPagePlaceholder hasToday hasProgram><CoordinatorSyllabusPlaceholder /></PortalPagePlaceholder>,
    'leave-form': <PortalPagePlaceholder hasToday><LeaveFormPlaceholder /></PortalPagePlaceholder>,
    'leave-inbox': <PortalPagePlaceholder hasToday hasProgram><LeaveInboxPlaceholder /></PortalPagePlaceholder>,
    'teacher-leaves': <PortalPagePlaceholder hasToday hasProgram><LeaveInboxPlaceholder /></PortalPagePlaceholder>,
    'my-leave': <PortalPagePlaceholder hasToday hasProgram><LeaveFormPlaceholder /></PortalPagePlaceholder>,
    'extra-classes': <PortalPagePlaceholder hasToday hasProgram><ExtraClassesPlaceholder /></PortalPagePlaceholder>,
    accounts: <AccountsPlaceholder />,
    'timetable-import': <TimetableImportPlaceholder />,
    'admin-dashboard': <AdminDashboardPlaceholder />,
    'admin-requests': <AdminRequestsContentPlaceholder />,
    'admin-institutes': <AdminInstitutesContentPlaceholder />,
    'admin-staff': <AdminStaffContentPlaceholder />,
    'admin-password-resets': <AdminPasswordResetsContentPlaceholder />,
    'admin-content': <AdminContentPagePlaceholder />,
    'admin-content-view': <AdminContentPlaceholder />,
    landing: <LandingPlaceholder />,
    'public-page': <PublicPagePlaceholder />,
    'public-contact': <PublicPagePlaceholder variant="public-contact" />,
    'public-faq': <PublicPagePlaceholder variant="public-faq" />,
    'public-privacy': <PublicPagePlaceholder variant="public-privacy" />,
    'public-terms': <PublicPagePlaceholder variant="public-terms" />,
    login: <FormPlaceholder variant="login" />,
    registration: <FormPlaceholder variant="registration" />,
    'admin-wip': <WorkInProgressPlaceholder roleLabel="Admin workspace" hasResetPanel />,
    helpdesk: <WorkInProgressPlaceholder roleLabel="Helpdesk workspace" hasResetPanel />,
  }
  const portalRoutes = {
    'student-portal-route': { roleLabel: 'Student portal', navigationCount: 4, view: placeholders['student-dashboard'] },
    'teacher-portal-route': { roleLabel: 'Teacher portal', navigationCount: 5, view: placeholders['teacher-dashboard'] },
    'coordinator-portal-route': { roleLabel: 'Batch coordinator', navigationCount: 7, view: placeholders['coordinator-dashboard'] },
    'coordinator-workspace': { roleLabel: 'Batch coordinator', navigationCount: 7, view: placeholders['coordinator-dashboard'] },
    'coordinator-teaching-workspace': { roleLabel: 'Coordinator · teaching', navigationCount: 5, view: placeholders['teacher-dashboard'] },
    'institute-portal-route': { roleLabel: 'Institute administrator', navigationCount: 2, view: placeholders.accounts },
  }
  const portalRoute = portalRoutes[variant]
  const placeholder = portalRoute
    ? <PortalRoutePlaceholder {...portalRoute} content={portalRoute.view} />
    : placeholders[variant] ?? <DashboardPlaceholder />

  return (
    <div role="status" aria-label="Loading page content">
      <span className="sr-only">Loading page content…</span>
      <div aria-hidden="true">{placeholder}</div>
    </div>
  )
}
