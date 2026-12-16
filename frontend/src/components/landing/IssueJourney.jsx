import { useState } from 'react'
import {
  CheckCircle2,
  Clock,
  Eye,
  FileText,
  UserCheck,
  Wrench,
} from 'lucide-react'
import { ISSUE_JOURNEY_STAGES } from '../../data/landingMockData'
import { CivicNetworkCanvas } from './CivicNetworkCanvas'

const JOURNEY_ICONS = {
  reported: FileText,
  under_review: Eye,
  assigned: UserCheck,
  in_progress: Wrench,
  resolved: CheckCircle2,
}

export function IssueJourney() {
  const [selectedIdx, setSelectedIdx] = useState(0)
  const activeStage = ISSUE_JOURNEY_STAGES[selectedIdx]
  const ActiveIcon = JOURNEY_ICONS[activeStage.id] || FileText
  const progressWidth = ((selectedIdx + 1) / ISSUE_JOURNEY_STAGES.length) * 100

  return (
    <section
      className="landing-section landing-section-light landing-network-section"
      aria-labelledby="issue-journey-heading"
    >
      <CivicNetworkCanvas
        variant="light"
        density="low"
        networkStyle="sequential"
      />
      <div className="landing-container reveal-block">
        <div className="landing-section-header">
          <span className="section-eyebrow">
            INTERACTIVE ISSUE LIFECYCLE · ILLUSTRATIVE
          </span>
          <h2 id="issue-journey-heading">
            Follow a civic issue from report to resolution
          </h2>
          <p>
            Select any stage in the lifecycle to see how CivicLens coordinates
            transparent handoffs between citizens and city departments.
          </p>
        </div>

        <div className="journey-track-shell">
          <div className="journey-line-bg" aria-hidden="true">
            <div
              className="journey-line-fill"
              style={{ width: `${progressWidth}%` }}
            />
          </div>

          <div
            className="journey-nodes-grid"
            role="tablist"
            aria-label="Issue lifecycle stages"
          >
            {ISSUE_JOURNEY_STAGES.map((stage, idx) => {
              const Icon = JOURNEY_ICONS[stage.id] || FileText
              const isSelected = idx === selectedIdx
              const isCompleted = idx < selectedIdx

              return (
                <button
                  key={stage.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={`journey-node-btn depth-card ${
                    isSelected ? 'active is-selected' : ''
                  } ${isCompleted ? 'completed' : ''}`}
                  onClick={() => setSelectedIdx(idx)}
                >
                  <span className="journey-node-icon" aria-hidden="true">
                    <Icon size={18} />
                  </span>
                  <strong>{stage.label}</strong>
                  <span>{stage.actor}</span>
                </button>
              )
            })}
          </div>
        </div>

        <div
          className="journey-detail-card depth-card is-selected"
          role="tabpanel"
          aria-live="polite"
        >
          <div className="journey-detail-left">
            <div className="journey-detail-badges">
              <span className="journey-stage-pill">{activeStage.label}</span>
              <span className="journey-time-pill">
                <Clock size={12} aria-hidden="true" />
                <span>{activeStage.sampleTime}</span>
              </span>
            </div>
            <h3>{activeStage.summary}</h3>
            <p>{activeStage.detail}</p>
          </div>

          <div className="journey-detail-right" aria-hidden="true">
            <span className="journey-detail-emblem">
              <ActiveIcon size={28} />
            </span>
            <span>Handled by</span>
            <strong>{activeStage.actor}</strong>
          </div>
        </div>
      </div>
    </section>
  )
}
