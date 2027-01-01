import AboutSection from '../components/AboutSection.jsx'
import FeatureSection from '../components/FeatureSection.jsx'
import HeroSection from '../components/HeroSection.jsx'
import WhyUsSection from '../components/WhyUsSection.jsx'
import PaymentSection from '../components/PaymentSection.jsx'
import { defaultSiteConfig } from '../../../config/siteConfig.js'

export default function LandingPage({ mode, theme, content = defaultSiteConfig.landing }) {
  return (
    <>
      <HeroSection mode={mode} theme={theme} content={content.hero} />
      <AboutSection mode={mode} theme={theme} content={content.about} />
      <FeatureSection mode={mode} theme={theme} content={content.features} />
      <WhyUsSection mode={mode} theme={theme} content={content.whyUs} />
      <PaymentSection mode={mode} theme={theme} content={content.payment} />
    </>
  )
}
