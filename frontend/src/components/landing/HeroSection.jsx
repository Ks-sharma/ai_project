import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  FileText,
  Sparkles,
  Users,
} from 'lucide-react'
import { CivicNetworkCanvas } from './CivicNetworkCanvas'

const FLOATING_CARDS = [
  {
    id: 'fc-1',
    icon: FileText,
    badge: 'Demo · Reported',
    title: 'Streetlight outage near Oakwood Park',
    meta: 'Ward 2 · Street Lighting',
    className: 'float-card-1',
  },
  {
    id: 'fc-2',
    icon: Building2,
    badge: 'Demo · Assigned',
    title: 'Routed to Water & Drainage',
    meta: 'Priority: High · CL-3104',
    className: 'float-card-2',
  },
  {
    id: 'fc-3',
    icon: Clock,
    badge: 'Demo · Under Review',
    title: 'Crosswalk repainting scheduled',
    meta: 'Civic Triage Desk',
    className: 'float-card-3',
  },
  {
    id: 'fc-4',
    icon: CheckCircle2,
    badge: 'Demo · Resolved',
    title: 'Park bench repaired · Riverside Trail',
    meta: 'Parks & Public Spaces',
    className: 'float-card-4',
  },
]

export function HeroSection() {
  const targetRef = useRef({ x: 50, y: 40, rx: 0, ry: 0 })
  const currentRef = useRef({ x: 50, y: 40, rx: 0, ry: 0 })
  const rafRef = useRef(null)
  const [pointer, setPointer] = useState({ x: 50, y: 40, rx: 0, ry: 0 })
  const [scrollY, setScrollY] = useState(0)

  useEffect(() => {
    function onScroll() {
      setScrollY(Math.min(280, window.scrollY || 0))
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current)
      }
    }
  }, [])

  function startInterpolation() {
    if (rafRef.current) return

    function step() {
      const c = currentRef.current
      const t = targetRef.current
      const ease = 0.12

      c.x += (t.x - c.x) * ease
      c.y += (t.y - c.y) * ease
      c.rx += (t.rx - c.rx) * ease
      c.ry += (t.ry - c.ry) * ease

      setPointer({ x: c.x, y: c.y, rx: c.rx, ry: c.ry })

      const dist =
        Math.abs(t.x - c.x) +
        Math.abs(t.y - c.y) +
        Math.abs(t.rx - c.rx) +
        Math.abs(t.ry - c.ry)

      if (dist > 0.04) {
        rafRef.current = requestAnimationFrame(step)
      } else {
        rafRef.current = null
      }
    }

    rafRef.current = requestAnimationFrame(step)
  }

  function handlePointerMove(event) {
    if (
      window.matchMedia('(pointer: coarse)').matches ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return
    }
    const rect = event.currentTarget.getBoundingClientRect()
    const xPct = ((event.clientX - rect.left) / rect.width) * 100
    const yPct = ((event.clientY - rect.top) / rect.height) * 100
    targetRef.current = {
      x: xPct,
      y: yPct,
      rx: (xPct - 50) / 50,
      ry: (yPct - 50) / 50,
    }
    startInterpolation()
  }

  return (
    <section
      id="home"
      className="hero-section"
      onMouseMove={handlePointerMove}
      aria-label="CivicLens Hero"
    >
      <CivicNetworkCanvas
        variant="hero"
        density="high"
        networkStyle="city"
      />

      {/* Desktop cursor spotlight */}
      <div
        className="hero-spotlight"
        style={{
          background: `radial-gradient(640px circle at ${pointer.x}% ${pointer.y}%, rgba(64, 197, 184, 0.16), transparent 60%)`,
        }}
        aria-hidden="true"
      />

      {/* Layer 1: Distant city skyline */}
      <div
        className="hero-parallax-layer layer-skyline-far"
        style={{
          transform: `translate3d(${pointer.rx * -6}px, ${scrollY * 0.16}px, 0)`,
        }}
        aria-hidden="true"
      >
        <svg viewBox="0 0 1440 420" fill="none" preserveAspectRatio="none">
          <path
            d="M0 420V250H90V195H180V265H260V145H350V275H440V180H540V255H630V115H740V245H830V190H930V270H1020V135H1130V240H1240V165H1340V260H1440V420H0Z"
            fill="rgba(255, 255, 255, 0.035)"
          />
        </svg>
      </div>

      {/* Layer 2: Mid-ground buildings & lit windows */}
      <div
        className="hero-parallax-layer layer-skyline-mid"
        style={{
          transform: `translate3d(${pointer.rx * -12}px, ${scrollY * 0.11}px, 0)`,
        }}
        aria-hidden="true"
      >
        <svg viewBox="0 0 1440 380" fill="none" preserveAspectRatio="none">
          <g
            fill="rgba(14, 34, 56, 0.65)"
            stroke="rgba(131, 220, 212, 0.14)"
            strokeWidth="1.2"
          >
            <rect x="80" y="210" width="95" height="170" />
            <rect x="210" y="165" width="110" height="215" />
            <rect x="480" y="185" width="120" height="195" />
            <rect x="780" y="150" width="115" height="230" />
            <rect x="1080" y="175" width="130" height="205" />
            <rect x="1260" y="205" width="100" height="175" />
          </g>
          <g fill="rgba(64, 197, 184, 0.25)">
            <rect x="235" y="190" width="12" height="16" rx="2" />
            <rect x="260" y="190" width="12" height="16" rx="2" />
            <rect x="235" y="220" width="12" height="16" rx="2" />
            <rect x="805" y="178" width="14" height="18" rx="2" />
            <rect x="835" y="178" width="14" height="18" rx="2" />
            <rect x="1110" y="205" width="14" height="18" rx="2" />
          </g>
        </svg>
      </div>

      {/* Layer 3: Foreground roads, streetlights, trees & glowing network */}
      <div
        className="hero-parallax-layer layer-skyline-near"
        style={{
          transform: `translate3d(${pointer.rx * -20}px, ${scrollY * 0.06}px, 0)`,
        }}
        aria-hidden="true"
      >
        <svg viewBox="0 0 1440 340" fill="none" preserveAspectRatio="none">
          {/* Glowing civic network arcs */}
          <g stroke="rgba(64, 197, 184, 0.34)" strokeWidth="1.4">
            <path d="M130 250C310 155 480 185 670 120" strokeDasharray="5 5" />
            <path d="M670 120C860 175 1040 115 1270 180" strokeDasharray="5 5" />
            <circle cx="130" cy="250" r="5" fill="#40c5b8" />
            <circle cx="130" cy="250" r="12" fill="rgba(64, 197, 184, 0.18)" />
            <circle cx="670" cy="120" r="6" fill="#40c5b8" />
            <circle cx="670" cy="120" r="14" fill="rgba(64, 197, 184, 0.2)" />
            <circle cx="1270" cy="180" r="5" fill="#40c5b8" />
            <circle cx="1270" cy="180" r="12" fill="rgba(64, 197, 184, 0.18)" />
          </g>
          {/* Foreground road & streetlights */}
          <rect x="0" y="295" width="1440" height="45" fill="rgba(9, 21, 35, 0.85)" />
          <line
            x1="0"
            y1="316"
            x2="1440"
            y2="316"
            stroke="rgba(64, 197, 184, 0.28)"
            strokeWidth="2"
            strokeDasharray="28 22"
          />
          <g stroke="rgba(227, 237, 243, 0.28)" strokeWidth="2">
            <line x1="290" y1="235" x2="290" y2="295" />
            <line x1="940" y1="235" x2="940" y2="295" />
          </g>
          <circle cx="290" cy="232" r="4" fill="#40c5b8" />
          <circle cx="940" cy="232" r="4" fill="#40c5b8" />
        </svg>
      </div>

      <div className="landing-container hero-grid">
        <div className="hero-copy-col">
          <span className="hero-eyebrow">
            <Sparkles size={14} aria-hidden="true" />
            <span>AI-POWERED CIVIC INTELLIGENCE PLATFORM</span>
          </span>

          <h1>
            Making Every <span>Civic Voice</span> Count.
          </h1>

          <p className="hero-subtitle">
            CivicLens connects citizens and municipal governments in one
            transparent platform—turning neighborhood reports into structured
            insights, faster department routing, and visible resolution.
          </p>

          <div className="hero-cta-row">
            <Link to="/login?role=citizen" className="landing-btn-primary">
              <span>Report an Issue</span>
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
            <a href="#city-explorer" className="landing-btn-ghost">
              <span>Explore the Platform</span>
            </a>
          </div>

          <div className="hero-role-entry">
            <Link to="/login?role=citizen" className="hero-role-pill">
              <Users size={15} aria-hidden="true" />
              <span>Citizen Portal</span>
            </Link>
            <Link to="/login?role=government" className="hero-role-pill">
              <Building2 size={15} aria-hidden="true" />
              <span>Government Official Portal</span>
            </Link>
          </div>
        </div>

        {/* Layer 4: Floating Glass-Style Interface Panels */}
        <div
          className="hero-visual-col"
          style={{
            transform: `translate3d(${pointer.rx * 12}px, ${pointer.ry * 10}px, 0)`,
          }}
        >
          <div
            className="hero-visual-stage"
            aria-label="Illustrative civic activity preview"
          >
            <div className="hero-center-orb" aria-hidden="true" />
            {FLOATING_CARDS.map((card) => {
              const Icon = card.icon
              return (
                <div
                  key={card.id}
                  className={`hero-float-card depth-card ${card.className}`}
                >
                  <div className="float-card-top">
                    <span className="float-card-icon" aria-hidden="true">
                      <Icon size={15} />
                    </span>
                    <span className="float-card-badge">{card.badge}</span>
                  </div>
                  <strong>{card.title}</strong>
                  <span>{card.meta}</span>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
