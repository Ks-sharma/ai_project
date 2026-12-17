import { useEffect } from 'react'
import { LandingNavbar } from '../components/landing/LandingNavbar'
import { HeroSection } from '../components/landing/HeroSection'
import { CityExplorer } from '../components/landing/CityExplorer'
import { CivicProblems } from '../components/landing/CivicProblems'
import { HowItWorks } from '../components/landing/HowItWorks'
import { IssueJourney } from '../components/landing/IssueJourney'
import { RoleExperience } from '../components/landing/RoleExperience'
import { AIDemo } from '../components/landing/AIDemo'
import { CivicNetworkExplorer } from '../components/landing/CivicNetworkExplorer'
import { BeforeAfterSlider } from '../components/landing/BeforeAfterSlider'
import { FeatureShowcase } from '../components/landing/FeatureShowcase'
import { TrustSection } from '../components/landing/TrustSection'
import { FAQSection } from '../components/landing/FAQSection'
import { FinalCTA } from '../components/landing/FinalCTA'
import { LandingFooter } from '../components/landing/LandingFooter'
import '../styles/landing.css'

export function LandingPage() {
  useEffect(() => {
    const blocks = document.querySelectorAll('.reveal-block')
    if (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      typeof IntersectionObserver === 'undefined'
    ) {
      blocks.forEach((el) => el.classList.add('is-visible'))
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            observer.unobserve(entry.target)
          }
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    )

    blocks.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])

  return (
    <div className="landing-page">
      <LandingNavbar />
      <main>
        <HeroSection />
        <CityExplorer />
        <CivicProblems />
        <HowItWorks />
        <IssueJourney />
        <RoleExperience />
        <AIDemo />
        <CivicNetworkExplorer />
        <BeforeAfterSlider />
        <FeatureShowcase />
        <TrustSection />
        <FAQSection />
        <FinalCTA />
      </main>
      <LandingFooter />
    </div>
  )
}
