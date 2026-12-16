import { Link } from 'react-router-dom'
import { Landmark } from 'lucide-react'

export function LandingFooter() {
  return (
    <footer className="landing-footer">
      <div className="landing-container landing-footer-grid">
        <div className="footer-brand-col">
          <a href="#home" className="landing-brand">
            <span className="brand-icon landing-brand-icon" aria-hidden="true">
              <Landmark size={20} />
            </span>
            <span>CivicLens</span>
          </a>
          <p>
            AI-powered civic issue reporting and municipal governance platform.
          </p>
        </div>

        <div className="footer-links-col">
          <strong>Platform</strong>
          <a href="#home">Home</a>
          <a href="#how-it-works">How It Works</a>
          <a href="#features">Features</a>
          <a href="#ai-experience">AI Experience</a>
          <a href="#faq">FAQ</a>
        </div>

        <div className="footer-links-col">
          <strong>Access</strong>
          <Link to="/login?role=citizen">Citizen Login</Link>
          <Link to="/login?role=government">Government Login</Link>
          <Link to="/register">Citizen Registration</Link>
        </div>

        <div className="footer-links-col">
          <strong>Legal</strong>
          <Link to="/terms">Terms &amp; Conditions</Link>
          <Link to="/privacy">Privacy Policy</Link>
        </div>
      </div>

      <div className="landing-container landing-footer-bottom">
        <span>© 2026 CivicLens. Built for transparent civic engagement.</span>
        <span>Frontend demonstration mode · Illustrative data</span>
      </div>
    </footer>
  )
}
