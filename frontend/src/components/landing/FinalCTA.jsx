import { Link } from 'react-router-dom'
import { ArrowRight, Building2, Users } from 'lucide-react'
import { CivicNetworkCanvas } from './CivicNetworkCanvas'

export function FinalCTA() {
  return (
    <section
      className="final-cta-section"
      aria-labelledby="final-cta-heading"
    >
      <CivicNetworkCanvas
        variant="cta"
        density="high"
        networkStyle="atmospheric"
      />
      <div className="final-cta-glow" aria-hidden="true" />
      <svg
        className="final-cta-skyline"
        viewBox="0 0 1440 160"
        fill="none"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M0 160V110H140V80H260V120H410V65H540V115H700V55H840V110H1000V75H1160V120H1310V90H1440V160H0Z"
          fill="rgba(255, 255, 255, 0.04)"
        />
      </svg>
      <div className="landing-container reveal-block final-cta-inner">
        <span className="section-eyebrow">START WITH CIVICLENS</span>
        <h2 id="final-cta-heading">
          Better Cities Begin With Voices That Are Heard.
        </h2>
        <p>
          Join citizens reporting neighborhood issues and municipal officials
          coordinating transparent resolutions.
        </p>

        <div className="final-cta-actions">
          <Link to="/login?role=citizen" className="landing-btn-primary">
            <Users size={17} aria-hidden="true" />
            <span>Citizen Portal</span>
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <Link to="/login?role=government" className="landing-btn-ghost">
            <Building2 size={17} aria-hidden="true" />
            <span>Government Portal</span>
          </Link>
          <a href="#city-explorer" className="landing-btn-text">
            Explore Platform
          </a>
        </div>
      </div>
    </section>
  )
}
