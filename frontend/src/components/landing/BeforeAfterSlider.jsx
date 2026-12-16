import { useState } from 'react'
import { MoveHorizontal } from 'lucide-react'
import { CivicNetworkCanvas } from './CivicNetworkCanvas'

export function BeforeAfterSlider() {
  const [position, setPosition] = useState(50)

  function handleKeyDown(event) {
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      setPosition((prev) => Math.max(5, prev - 5))
    } else if (event.key === 'ArrowRight') {
      event.preventDefault()
      setPosition((prev) => Math.min(95, prev + 5))
    }
  }

  return (
    <section
      className="landing-section landing-section-soft landing-network-section"
      aria-labelledby="before-after-heading"
    >
      <CivicNetworkCanvas variant="light" density="low" />
      <div className="landing-container reveal-block">
        <div className="landing-section-header">
          <span className="section-eyebrow">ILLUSTRATIVE TRANSFORMATION</span>
          <h2 id="before-after-heading">
            See the impact of resolved civic issues
          </h2>
          <p>
            Drag the slider or use the keyboard arrow keys to compare an
            unreported neighborhood hazard before and after municipal
            resolution.
          </p>
        </div>

        <div className="ba-wrapper depth-card">
          <div className="ba-stage">
            {/* AFTER LAYER (Restored, well-lit street) */}
            <div className="ba-layer ba-after" aria-hidden="true">
              <svg viewBox="0 0 900 400" fill="none" preserveAspectRatio="xMidYMid slice">
                <rect width="900" height="400" fill="#102942" />
                {/* Warm/teal glow from working streetlights */}
                <circle cx="240" cy="140" r="110" fill="rgba(64, 197, 184, 0.22)" />
                <circle cx="650" cy="140" r="110" fill="rgba(64, 197, 184, 0.22)" />
                {/* Clean roadway */}
                <rect x="0" y="290" width="900" height="110" fill="#1e3a56" />
                <line x1="40" y1="345" x2="860" y2="345" stroke="#40c5b8" strokeWidth="4" strokeDasharray="36 24" />
                {/* Working streetlights */}
                <line x1="240" y1="140" x2="240" y2="290" stroke="#9cb2c4" strokeWidth="6" />
                <circle cx="240" cy="140" r="10" fill="#40c5b8" />
                <line x1="650" y1="140" x2="650" y2="290" stroke="#9cb2c4" strokeWidth="6" />
                <circle cx="650" cy="140" r="10" fill="#40c5b8" />
                {/* Clean park bench */}
                <rect x="390" y="255" width="120" height="14" rx="4" fill="#40c5b8" />
                <rect x="405" y="269" width="10" height="21" fill="#9cb2c4" />
                <rect x="485" y="269" width="10" height="21" fill="#9cb2c4" />
              </svg>
              <span className="ba-tag ba-tag-after">
                After · Resolved &amp; Illuminated
              </span>
            </div>

            {/* BEFORE LAYER (Dark street, pothole, broken light) */}
            <div
              className="ba-layer ba-before"
              style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
              aria-hidden="true"
            >
              <svg viewBox="0 0 900 400" fill="none" preserveAspectRatio="xMidYMid slice">
                <rect width="900" height="400" fill="#091523" />
                {/* Dim, unlit roadway */}
                <rect x="0" y="290" width="900" height="110" fill="#132234" />
                <line x1="40" y1="345" x2="860" y2="345" stroke="#334155" strokeWidth="4" strokeDasharray="36 24" />
                {/* Pothole hazard */}
                <ellipse cx="470" cy="348" rx="68" ry="18" fill="#060e18" stroke="#b92b2b" strokeWidth="2.5" />
                {/* Broken unlit streetlights */}
                <line x1="240" y1="140" x2="240" y2="290" stroke="#475569" strokeWidth="6" />
                <circle cx="240" cy="140" r="9" fill="#334155" />
                <line x1="650" y1="140" x2="650" y2="290" stroke="#475569" strokeWidth="6" />
                <circle cx="650" cy="140" r="9" fill="#334155" />
                {/* Damaged bench */}
                <rect x="390" y="260" width="120" height="12" rx="3" fill="#475569" transform="rotate(-6 390 260)" />
              </svg>
              <span className="ba-tag ba-tag-before">
                Before · Unlit &amp; Hazardous
              </span>
            </div>

            {/* Divider line & handle */}
            <div
              className="ba-divider"
              style={{ left: `${position}%` }}
              aria-hidden="true"
            >
              <span className="ba-handle">
                <MoveHorizontal size={18} />
              </span>
            </div>

            {/* Accessible range control */}
            <input
              type="range"
              min={5}
              max={95}
              value={position}
              onChange={(e) => setPosition(Number(e.target.value))}
              onKeyDown={handleKeyDown}
              className="ba-range-input"
              aria-label="Compare before and after civic resolution"
            />
          </div>
        </div>
      </div>
    </section>
  )
}
