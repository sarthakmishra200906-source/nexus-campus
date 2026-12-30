import { useEffect, useState } from 'react'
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
  const carouselSlides = heroSlides.length > 0 ? heroSlides : defaultSiteConfig.landing.hero.slides
  const [activeIndex, setActiveIndex] = useState(0)
  const currentIndex = activeIndex % carouselSlides.length
  const activeSlide = carouselSlides[currentIndex]

  useEffect(() => {
    if (carouselSlides.length < 2) return undefined

    const timerId = window.setTimeout(() => {
      setActiveIndex((index) => (index + 1) % carouselSlides.length)
    }, activeSlide.interval ?? 5000)

    return () => window.clearTimeout(timerId)
  }, [activeSlide.interval, carouselSlides.length, currentIndex])

  return (
    <section
      aria-label="Campus highlights"
      data-mode={mode}
      className="w-full"
    >
      <div
        role="group"
        aria-roledescription="carousel"
        className={`relative isolate min-h-[calc(100svh-4rem)] overflow-hidden ${theme.heroGradient} ${theme.heroText}`}
      >
        {activeSlide.image ? (
          <img
            src={activeSlide.image}
            alt={activeSlide.alt ?? ''}
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <div
            aria-hidden="true"
            className={`absolute inset-0 overflow-hidden ${theme.heroGradient}`}
          >
            <div className={`absolute -right-16 -top-32 size-96 rounded-full border ${theme.heroDecorationBorder}`} />
            <div className={`absolute -right-8 -top-24 size-80 rounded-full border ${theme.heroDecorationBorder}`} />
            <div className={`absolute -bottom-48 right-1/4 size-[28rem] rounded-full blur-3xl ${theme.heroGlow}`} />
          </div>
        )}

        <div
          aria-hidden="true"
          className={`absolute inset-0 ${theme.heroOverlay}`}
        />

        <div
          aria-hidden="true"
          className={`absolute inset-x-0 bottom-0 z-[1] h-48 bg-gradient-to-t to-transparent ${theme.heroFade}`}
        />

        <div className="relative z-10 flex min-h-[calc(100svh-4rem)] items-center px-6 py-16 sm:px-12 lg:px-20">
          <div className="max-w-2xl">
            <p className={`mb-4 text-sm font-semibold uppercase tracking-[0.2em] ${theme.heroAccent}`}>
              {content.eyebrow}
            </p>
            <h1 className={`text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl ${theme.heroText}`}>
              {activeSlide.title}
            </h1>
            <p className={`mt-5 max-w-xl text-base leading-7 sm:text-lg ${theme.heroBody}`}>
              {activeSlide.description}
            </p>
          </div>
        </div>

        {!activeSlide.image && (
          <div className={`absolute right-5 top-5 z-10 rounded-xl border px-4 py-3 text-sm font-medium backdrop-blur-sm sm:right-8 sm:top-8 ${theme.heroImageNote}`}>
            Image {currentIndex + 1} coming soon
          </div>
        )}
      </div>
    </section>
  )
}
