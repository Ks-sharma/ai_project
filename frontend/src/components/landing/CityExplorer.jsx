import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, MapPin } from 'lucide-react'
import { CITY_HOTSPOTS } from '../../data/landingMockData'
import { CivicNetworkCanvas } from './CivicNetworkCanvas'

export function CityExplorer() {
  const [activeId, setActiveId] = useState(CITY_HOTSPOTS[0].id)
  const activeSpot =
    CITY_HOTSPOTS.find((spot) => spot.id === activeId) || CITY_HOTSPOTS[0]

  return (
    <section
      id="city-explorer"
      className="landing-section landing-section-light landing-network-section"
      aria-labelledby="city-explorer-heading"
    >
      <CivicNetworkCanvas
        variant="light"
        density="low"
        networkStyle="infrastructure"
      />
      <div className="landing-container reveal-block">
        <div className="landing-section-header">
          <span className="section-eyebrow">INTERACTIVE CITY EXPLORER</span>
          <h2 id="city-explorer-heading">
            Explore how CivicLens covers every corner of your city
          </h2>
          <p>
            Select roads, buildings, water infrastructure, waste zones, parks,
            or street lighting to see how CivicLens routes neighborhood reports.
          </p>
        </div>

        <div className="city-explorer-grid">
          {/* Interactive City SVG Stage */}
          <div className="city-map-stage">
            <svg
              className="city-map-svg"
              viewBox="0 0 800 440"
              fill="none"
              aria-hidden="true"
            >
              <rect width="800" height="440" rx="16" fill="#0f243b" />
              <g stroke="rgba(131, 220, 212, 0.12)" strokeWidth="1">
                <line x1="0" y1="300" x2="800" y2="300" />
                <line x1="0" y1="350" x2="800" y2="350" />
                <line x1="160" y1="220" x2="80" y2="440" />
                <line x1="380" y1="220" x2="350" y2="440" />
                <line x1="600" y1="220" x2="660" y2="440" />
              </g>

              {/* Clickable/highlightable City Buildings */}
              <g
                stroke={
                  activeId === 'buildings'
                    ? '#40c5b8'
                    : 'rgba(227, 237, 243, 0.18)'
                }
                strokeWidth={activeId === 'buildings' ? '2.2' : '1.4'}
                fill={
                  activeId === 'buildings'
                    ? 'rgba(64, 197, 184, 0.14)'
                    : 'rgba(255,255,255,0.03)'
                }
              >
                <rect x="70" y="180" width="90" height="120" rx="4" />
                <rect x="195" y="130" width="115" height="170" rx="4" />
                <rect x="500" y="115" width="95" height="185" rx="4" />
                <rect x="625" y="165" width="105" height="135" rx="4" />
              </g>

              {/* Park greenway */}
              <rect
                x="335"
                y="200"
                width="145"
                height="52"
                rx="24"
                fill={
                  activeId === 'parks'
                    ? 'rgba(64, 197, 184, 0.25)'
                    : 'rgba(64, 197, 184, 0.11)'
                }
                stroke={
                  activeId === 'parks' ? '#40c5b8' : 'rgba(64, 197, 184, 0.3)'
                }
                strokeWidth={activeId === 'parks' ? '2' : '1.2'}
              />

              {/* Streetlight pole */}
              <g stroke="#40c5b8" strokeWidth="2.2">
                <line x1="656" y1="196" x2="656" y2="295" />
                <circle
                  cx="656"
                  cy="192"
                  r={activeId === 'lighting' ? '9' : '5'}
                  fill="#40c5b8"
                />
              </g>

              {/* Connecting network lines from CivicLens Hub (400, 90) to active hotspot */}
              <g>
                <line
                  x1="400"
                  y1="72"
                  x2={activeSpot.svgX}
                  y2={activeSpot.svgY}
                  stroke="#40c5b8"
                  strokeWidth="2.4"
                  strokeDasharray="6 4"
                  className="flow-dash-line"
                />
                <circle cx="400" cy="72" r="8" fill="#159e96" />
                <circle
                  cx="400"
                  cy="72"
                  r="16"
                  fill="rgba(64, 197, 184, 0.2)"
                />
              </g>
            </svg>

            {/* Interactive Hotspots */}
            {CITY_HOTSPOTS.map((spot) => {
              const isActive = spot.id === activeId
              return (
                <button
                  key={spot.id}
                  type="button"
                  className={`city-hotspot depth-card ${
                    isActive ? 'active is-selected' : ''
                  }`}
                  style={{ left: spot.x, top: spot.y }}
                  onClick={() => setActiveId(spot.id)}
                  aria-pressed={isActive}
                  aria-label={`Inspect ${spot.label}`}
                >
                  <span className="hotspot-pulse" aria-hidden="true" />
                  <MapPin size={14} aria-hidden="true" />
                  <span className="hotspot-label">{spot.label}</span>
                </button>
              )
            })}
          </div>

          {/* Active Hotspot Details Panel */}
          <div
            className="city-info-panel depth-card is-selected"
            role="region"
            aria-live="polite"
          >
            <span className="city-info-dept">{activeSpot.department}</span>
            <h3>{activeSpot.label}</h3>
            <div className="city-info-example">
              <span>Illustrative Civic Issue</span>
              <strong>{activeSpot.issueExample}</strong>
            </div>
            <p>{activeSpot.howCivicLensHelps}</p>

            <div className="city-hotspot-pills">
              {CITY_HOTSPOTS.map((spot) => (
                <button
                  key={spot.id}
                  type="button"
                  className={`city-pill-btn ${
                    spot.id === activeId ? 'active' : ''
                  }`}
                  onClick={() => setActiveId(spot.id)}
                  aria-pressed={spot.id === activeId}
                >
                  {spot.label}
                </button>
              ))}
            </div>

            <Link to="/login?role=citizen" className="landing-btn-primary">
              <span>Report in This Category</span>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
