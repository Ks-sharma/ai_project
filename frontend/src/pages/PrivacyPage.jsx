import { Link } from 'react-router-dom'
import { ArrowLeft, Landmark, ShieldCheck } from 'lucide-react'

export function PrivacyPage() {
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
        <h1>Privacy Policy</h1>
        <p className="legal-updated">Effective Date: December 2026</p>

        <section>
          <h2>1. Information We Collect</h2>
          <p>
            When you register as a citizen, CivicLens collects your full name,
            email address, and phone number to create and secure your account
            and keep you updated on civic issue reports.
          </p>
        </section>

        <section>
          <h2>2. How We Use Your Information</h2>
          <p>
            Your contact details are used strictly for authentication, issue
            status notifications, and service communication. CivicLens does not
            sell personal information to third parties.
          </p>
        </section>

        <section>
          <h2>3. Password &amp; Credential Protection</h2>
          <p>
            Passwords are never stored in browser localStorage and are
            transmitted only to the authentication service for secure
            server-side verification and hashing.
          </p>
        </section>

        <section>
          <h2>4. Your Choices</h2>
          <p>
            You may request updates or removal of your citizen account details
            once backend account management is connected.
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
          <span>CivicLens — Protecting citizen privacy</span>
        </div>
      </article>
    </main>
  )
}
