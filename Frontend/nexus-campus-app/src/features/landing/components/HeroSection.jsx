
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
        className={`relative isolate min-h-[420px] overflow-hidden sm:min-h-[460px] lg:min-h-[480px] ${theme.heroGradient} ${theme.heroText}`}
      >
        {activeSlide.image && (
          <img
            src={activeSlide.image}
            alt={activeSlide.alt ?? ''}
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}

        {/* Background decoration */}
        <div
          aria-hidden="true"
          className="absolute inset-0 overflow-hidden"
        >
          <div className="absolute -right-24 -top-32 h-[440px] w-[440px] rounded-full border border-white/10" />
          <div className="absolute -right-12 -top-20 h-[340px] w-[340px] rounded-full border border-white/10" />
          <div className="absolute bottom-0 right-[12%] h-64 w-64 rounded-full bg-[#D6A85F]/10 blur-3xl" />
          <div className="absolute bottom-0 left-0 h-px w-full bg-white/10" />
        </div>

        {/* Image overlay */}
        <div
          aria-hidden="true"
          className={`absolute inset-0 ${theme.heroOverlay}`}
        />

        <div className="relative z-10 mx-auto flex min-h-[420px] max-w-[1280px] items-center px-6 py-16 sm:min-h-[460px] sm:px-10 lg:min-h-[480px] lg:px-16">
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

            <div className="mt-9 flex items-center gap-3">
              <span className="h-[2px] w-12 bg-[#D6A85F]" />
              <span className="text-xs font-medium uppercase tracking-[0.18em] text-white/65">
                Nexus Campus
              </span>
            </div>
          </div>
        </div>

        {/* Carousel indicators */}
        {carouselSlides.length > 1 && (
          <div className="absolute bottom-7 right-6 z-20 flex items-center gap-2 sm:right-10 lg:right-16">
            {carouselSlides.map((slide, index) => (
              <button
                key={slide.title ?? index}
                type="button"
                aria-label={`Show slide ${index + 1}`}
                aria-current={index === currentIndex ? 'true' : undefined}
                onClick={() => setActiveIndex(index)}
                className={`h-1.5 rounded-full transition-all duration-300 ${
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
