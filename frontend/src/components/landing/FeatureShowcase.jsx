import { useState } from 'react'
import {
  BarChart3,
  Building2,
  ChevronDown,
  Eye,
  Globe,
  MessageSquare,
  Sparkles,
  Users,
} from 'lucide-react'
import { PLATFORM_FEATURES } from '../../data/landingMockData'

const FEATURE_ICONS = {
  'ai-understanding': Sparkles,
  'transparent-tracking': Eye,
  'dept-management': Building2,
  'muni-visibility': Globe,
  analytics: BarChart3,
  communication: Users,
  assistant: MessageSquare,
}

export function FeatureShowcase() {
  const [expandedId, setExpandedId] = useState(PLATFORM_FEATURES[0].id)

  return (
    <section
      id="features"
      className="landing-section landing-section-light"
      aria-labelledby="features-heading"
    >
      <div className="landing-container reveal-block">
        <div className="landing-section-header">
          <span className="section-eyebrow">PLATFORM CAPABILITIES</span>
          <h2 id="features-heading">
            Everything cities need for transparent issue resolution
          </h2>
          <p>
            Select any capability below to explore how CivicLens supports
            citizens and municipal operations end to end.
          </p>
        </div>

        <div className="features-grid">
          {PLATFORM_FEATURES.map((feat) => {
            const Icon = FEATURE_ICONS[feat.id] || Sparkles
            const isExpanded = expandedId === feat.id

            return (
              <article
                key={feat.id}
                className={`feature-card depth-card ${
                  isExpanded ? 'expanded is-selected' : ''
                }`}
              >
                <button
                  type="button"
                  className="feature-card-trigger"
                  onClick={() =>
                    setExpandedId(isExpanded ? '' : feat.id)
                  }
                  aria-expanded={isExpanded}
                >
                  <div className="feature-card-head">
                    <span className="feature-icon" aria-hidden="true">
                      <Icon size={19} />
                    </span>
                    <ChevronDown
                      size={18}
                      className={`feature-chevron ${
                        isExpanded ? 'rotated' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </div>
                  <h3>{feat.title}</h3>
                  <p>{feat.summary}</p>
                  {isExpanded && (
                    <div className="feature-details-box">{feat.details}</div>
                  )}
                </button>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
