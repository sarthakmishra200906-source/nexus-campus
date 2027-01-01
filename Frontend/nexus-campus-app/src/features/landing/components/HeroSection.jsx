import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getTheme } from '../../../shared/theme.js'
import { defaultSiteConfig } from '../../../config/siteConfig.js'

export default function HeroSection({
  mode = 'dark',
  theme: themeOverrides,
  content = defaultSiteConfig.landing.hero,
  slides,
}) {
  const theme = getTheme(mode, themeOverrides)
  const heroSlides = slides ?? content.slides
  const carouselSlides = heroSlides.length > 0
    ? heroSlides
    : defaultSiteConfig.landing.hero.slides

  const [activeIndex, setActiveIndex] = useState(0)
  const currentIndex = activeIndex % carouselSlides.length
  const activeSlide = carouselSlides[currentIndex]

  useEffect(() => {
    if (carouselSlides.length < 2) return undefined

    const timerId = window.setTimeout(() => {
      setActiveIndex((index) => (index + 1) % carouselSlides.length)
    }, activeSlide.interval ?? 8500)

    return () => window.clearTimeout(timerId)
  }, [activeSlide.interval, carouselSlides.length, currentIndex])

  return (
    <section aria-label="Campus highlights" data-mode={mode} className="w-full">
      <div
        role="group"
        aria-roledescription="carousel"
        aria-label="Campus highlights"
        className={`relative isolate overflow-hidden ${theme.heroGradient} ${theme.heroText}`}
      >
        {activeSlide.image && (
          <img
            src={activeSlide.image}
            alt={activeSlide.alt ?? ''}
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}

        <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
          <div className="absolute -right-24 -top-32 h-[440px] w-[440px] rounded-full border border-white/10" />
          <div className="absolute -right-12 -top-20 h-[340px] w-[340px] rounded-full border border-white/10" />
          <div className="absolute bottom-0 right-[12%] h-64 w-64 rounded-full bg-[#D6A85F]/10 blur-3xl" />
          <div className="absolute bottom-0 left-0 h-px w-full bg-white/10" />
        </div>
        <div aria-hidden="true" className={`absolute inset-0 ${theme.heroOverlay}`} />

        <div className="relative z-10 mx-auto grid min-h-[560px] max-w-[1400px] items-center gap-12 px-6 py-16 sm:px-10 lg:min-h-[620px] lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:px-16 lg:py-20">
          <div className="max-w-3xl">
            <p className={`mb-5 text-xs font-semibold uppercase tracking-[0.24em] sm:text-sm ${theme.heroAccent}`}>
              {content.eyebrow}
            </p>

            <h1 className={`max-w-3xl text-4xl font-semibold leading-[1.12] tracking-tight sm:text-5xl lg:text-6xl ${theme.heroText}`}>
              {activeSlide.title}
            </h1>

            <p className={`mt-6 max-w-2xl text-base leading-7 sm:text-lg sm:leading-8 ${theme.heroBody}`}>
              {activeSlide.description}
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link
                to={content.primaryAction.to}
                className="inline-flex min-h-12 items-center justify-center rounded-xl bg-[#E7C98F] px-5 py-3 text-sm font-semibold text-[#153D37] transition hover:bg-[#F0D9A9] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                {content.primaryAction.label}
              </Link>
              <Link
                to={content.secondaryAction.to}
                className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/25 px-5 py-3 text-sm font-semibold text-white transition hover:border-white/60 hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                {content.secondaryAction.label}
              </Link>
            </div>
          </div>

          <div className="mx-auto w-full max-w-xl">
            <div className="rounded-[1.75rem] border border-white/20 bg-[#102B28]/75 p-4 shadow-2xl shadow-black/20 backdrop-blur sm:p-5">
              <div className="flex items-center justify-between gap-4 border-b border-white/10 px-2 pb-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/60">Workspace preview</p>
                  <p className="mt-1 text-sm font-semibold text-white">A sample campus day</p>
                </div>
                <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-medium text-white/70">
                  SAMPLE
                </span>
              </div>

              <div className="mt-4 flex items-center justify-between px-2">
                <div>
                  <p className="text-xs font-medium text-white/60">MONDAY · WEEK VIEW</p>
                  <p className="mt-1 font-serif text-xl text-white">Your day, at a glance</p>
                </div>
                <div aria-hidden="true" className="grid size-10 place-items-center rounded-xl bg-[#D6A85F]/15 text-[#E7C98F]">
                  <svg viewBox="0 0 24 24" className="size-5" fill="none">
                    <rect x="3.5" y="5" width="17" height="15.5" rx="2" stroke="currentColor" strokeWidth="1.6" />
                    <path d="M7.5 3.5v3M16.5 3.5v3M4 9.5h16M8 13h2m4 0h2M8 16h2" stroke="currentColor" strokeLinecap="round" strokeWidth="1.6" />
                  </svg>
                </div>
              </div>

              <div className="mt-4 space-y-2.5">
                {[
                  ['09:00', 'Data structures', 'B.Tech · CSE · Room 204'],
                  ['11:15', 'Applied mathematics', 'B.Sc. · Section A · Room 108'],
                  ['14:00', 'Laboratory session', 'B.Tech · CSE · Lab 2'],
                ].map(([time, title, detail], index) => (
                  <article
                    key={title}
                    className={`grid grid-cols-[3.5rem_1fr] gap-3 rounded-xl border p-3.5 ${
                      index === 0
                        ? 'border-[#E7C98F]/30 bg-[#E7C98F]/10'
                        : 'border-white/10 bg-white/[0.04]'
                    }`}
                  >
                    <p className="pt-0.5 text-xs font-semibold text-[#E7C98F]">{time}</p>
                    <div>
                      <h2 className="text-sm font-semibold text-white">{title}</h2>
                      <p className="mt-1 text-xs leading-5 text-white/60">{detail}</p>
                    </div>
                  </article>
                ))}
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 border-t border-white/10 pt-4">
                {['Classes', 'Exams', 'Progress'].map((label) => (
                  <span key={label} className="rounded-lg bg-white/[0.05] px-2 py-2 text-center text-xs font-medium text-white/70">
                    {label}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {carouselSlides.length > 1 && (
          <div className="absolute bottom-6 left-6 z-20 flex items-center gap-2 sm:left-10 lg:left-16">
            {carouselSlides.map((slide, index) => (
              <button
                key={slide.id ?? slide.title ?? index}
                type="button"
                aria-label={`Show slide ${index + 1}`}
                aria-pressed={index === currentIndex}
                onClick={() => setActiveIndex(index)}
                className={`h-1.5 rounded-full transition-all duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white ${
                  index === currentIndex
                    ? 'w-9 bg-[#D6A85F]'
                    : 'w-3 bg-white/45 hover:bg-white/75'
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
