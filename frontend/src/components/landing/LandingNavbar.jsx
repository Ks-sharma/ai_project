import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Landmark, Menu, X } from 'lucide-react'

const NAV_LINKS = [
  { href: '#home', label: 'Home' },
  { href: '#how-it-works', label: 'How It Works' },
  { href: '#features', label: 'Features' },
  { href: '#ai-experience', label: 'AI Experience' },
  { href: '#about', label: 'About' },
]

export function LandingNavbar() {
  const [scrolled, setScrolled] = useState(false)
  const [scrollProgress, setScrollProgress] = useState(0)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    function handleScroll() {
      const top = window.scrollY || document.documentElement.scrollTop
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight
      setScrolled(top > 24)
      setScrollProgress(
        docHeight > 0 ? Math.min(100, Math.max(0, (top / docHeight) * 100)) : 0
      )
    }

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <header className={`landing-navbar ${scrolled ? 'scrolled' : ''}`}>
      <div
        className="landing-scroll-progress"
        style={{ width: `${scrollProgress}%` }}
        aria-hidden="true"
      />
      <div className="landing-container landing-nav-inner">
        <a href="#home" className="landing-brand">
          <span className="brand-icon landing-brand-icon" aria-hidden="true">
            <Landmark size={21} />
          </span>
          <span>CivicLens</span>
        </a>

        <nav className="landing-nav-links" aria-label="Landing navigation">
          {NAV_LINKS.map((item) => (
            <a key={item.href} href={item.href} className="landing-nav-link">
              {item.label}
            </a>
          ))}
        </nav>

        <div className="landing-nav-actions">
          <Link to="/login?role=citizen" className="landing-nav-login">
            Citizen Login
          </Link>
          <Link to="/login?role=government" className="landing-nav-gov">
            Government Login
          </Link>
          <Link to="/register" className="landing-nav-cta">
            Get Started
          </Link>
        </div>

        <button
          type="button"
          className="landing-mobile-toggle"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? (
            <X size={22} aria-hidden="true" />
          ) : (
            <Menu size={22} aria-hidden="true" />
          )}
        </button>
      </div>

      {mobileOpen && (
        <div className="landing-mobile-drawer">
          <nav aria-label="Mobile landing navigation">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="landing-mobile-link"
                onClick={() => setMobileOpen(false)}
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="landing-mobile-actions">
            <Link
              to="/login?role=citizen"
              className="landing-btn-secondary"
              onClick={() => setMobileOpen(false)}
            >
              Citizen Login
            </Link>
            <Link
              to="/login?role=government"
              className="landing-btn-secondary"
              onClick={() => setMobileOpen(false)}
            >
              Government Login
            </Link>
            <Link
              to="/register"
              className="landing-btn-primary"
              onClick={() => setMobileOpen(false)}
            >
              Get Started
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}
