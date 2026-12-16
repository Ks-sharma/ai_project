import { ShieldCheck } from 'lucide-react'
import { TRUST_PILLARS } from '../../data/landingMockData'

export function TrustSection() {
  return (
    <section
      id="about"
      className="landing-section landing-section-dark"
      aria-labelledby="trust-heading"
    >
      <div className="landing-container reveal-block">
        <div className="trust-grid">
          <div className="trust-copy">
            <span className="section-eyebrow">TRANSPARENCY &amp; TRUST</span>
            <h2 id="trust-heading">
              Accountability built into every step of civic governance
            </h2>
            <p>
              Civic trust grows when residents can see what happens after they
              speak up—and when municipal teams have structured, reliable
              workflows to act on every report.
            </p>
            <div className="trust-seal">
              <ShieldCheck size={20} aria-hidden="true" />
              <span>
                Designed for open communication, clear ownership, and
                data-informed city operations.
              </span>
            </div>
          </div>

          <div className="trust-pillars-grid">
            {TRUST_PILLARS.map((pillar, idx) => (
              <article key={pillar.title} className="trust-pillar-card depth-card">
                <span className="trust-pillar-num">0{idx + 1}</span>
                <h3>{pillar.title}</h3>
                <p>{pillar.description}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
