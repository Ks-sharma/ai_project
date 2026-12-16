import { Link } from 'react-router-dom'
import { ArrowLeft, Landmark, ShieldCheck } from 'lucide-react'

export function TermsPage() {
  return (
    <main className="legal-page">
      <header className="legal-header">
        <div className="legal-header-inner">
          <Link className="brand" to="/">
            <span className="brand-icon" aria-hidden="true">
              <Landmark size={22} />
            </span>
            <span>CivicLens</span>
          </Link>
          <Link className="legal-back-link" to="/register">
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Back to Registration</span>
          </Link>
        </div>
      </header>

      <article className="legal-content">
        <span className="welcome-label">CIVICLENS LEGAL</span>
        <h1>Terms and Conditions</h1>
        <p className="legal-updated">Effective Date: December 2026</p>

        <section>
          <h2>1. Citizen Account Eligibility</h2>
          <p>
            Public registration on CivicLens is intended for citizens reporting
            and tracking local civic issues. Government official accounts are
            provisioned and approved separately by a CivicLens administrator.
          </p>
        </section>

        <section>
          <h2>2. Accurate Information &amp; Account Security</h2>
          <p>
            You agree to provide accurate contact information during
            registration and to keep your login credentials confidential. You
            are responsible for activity conducted under your account.
          </p>
        </section>

        <section>
          <h2>3. Responsible Civic Reporting</h2>
          <p>
            Submissions should reflect genuine community or infrastructure
            concerns. Abusive, fraudulent, or misleading reports may result in
            account suspension.
          </p>
        </section>

        <section>
          <h2>4. Service Availability</h2>
          <p>
            CivicLens may update or maintain platform features to improve
            reliability and community responsiveness.
          </p>
        </section>

        <div className="legal-footer-actions">
          <Link to="/register" className="login-button legal-cta">
            Return to Citizen Registration
          </Link>
          <Link to="/" className="text-button">
            Already have an account? Sign in
          </Link>
        </div>

        <div className="security-footer legal-security">
          <ShieldCheck size={15} aria-hidden="true" />
          <span>CivicLens — Transparent civic engagement</span>
        </div>
      </article>
    </main>
  )
}
