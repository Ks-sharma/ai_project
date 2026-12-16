import { Link } from 'react-router-dom'
import { Landmark, MapPin, CheckCircle2 } from 'lucide-react'
import { CivicSkylineIllustration } from './CivicSkylineIllustration'

/**
 * Shared split-screen authentication layout used by Login and Citizen Registration.
 */
export function AuthLayout({
  panelLabel = 'CivicLens overview',
  formLabel = 'Authentication',
  eyebrow,
  headlineStart,
  headlineAccent,
  description,
  features = [],
  footerText = 'Making every neighbourhood better.',
  children,
}) {
  return (
    <main className="login-page">
      <section className="visual-panel" aria-label={panelLabel}>
        <div className="visual-content">
          <Link className="brand" to="/">
            <span className="brand-icon" aria-hidden="true">
              <Landmark size={24} />
            </span>
            <span>CivicLens</span>
          </Link>

          <div className="hero-content">
            <span className="eyebrow">
              <span className="live-dot" aria-hidden="true" />
              {eyebrow}
            </span>

            <h1>
              {headlineStart}
              <br />
              <span>{headlineAccent}</span>
            </h1>

            <p>{description}</p>

            {features.length > 0 && (
              <ul className="hero-features">
                {features.map((feature) => (
                  <li key={feature}>
                    <CheckCircle2 size={18} aria-hidden="true" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="visual-footer">
            <MapPin size={16} aria-hidden="true" />
            <span>{footerText}</span>
          </div>
        </div>

        <CivicSkylineIllustration />
        <div className="visual-decoration decoration-one" aria-hidden="true" />
        <div className="visual-decoration decoration-two" aria-hidden="true" />
      </section>

      <section className="form-panel" aria-label={formLabel}>
        <div className="form-container">
          <Link className="mobile-brand" to="/">
            <span className="brand-icon" aria-hidden="true">
              <Landmark size={21} />
            </span>
            <span>CivicLens</span>
          </Link>

          {children}
        </div>
      </section>
    </main>
  )
}
