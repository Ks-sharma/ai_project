import { useState } from 'react'
import {
  Building2,
  CheckCircle2,
  FileText,
  Sparkles,
  Wrench,
} from 'lucide-react'
import { WORKFLOW_STAGES } from '../../data/landingMockData'
import { CivicNetworkCanvas } from './CivicNetworkCanvas'

const STAGE_ICONS = {
  report: FileText,
  understand: Sparkles,
  assign: Building2,
  action: Wrench,
  track: CheckCircle2,
}

export function HowItWorks() {
  const [activeIndex, setActiveIndex] = useState(0)
  const activeStage = WORKFLOW_STAGES[activeIndex]
  const ActiveIcon = STAGE_ICONS[activeStage.id] || FileText
  const progressPct = ((activeIndex + 1) / WORKFLOW_STAGES.length) * 100

  return (
    <section
      id="how-it-works"
      className="landing-section landing-section-dark landing-network-section"
      aria-labelledby="how-it-works-heading"
    >
      <CivicNetworkCanvas
        variant="dark"
        density="medium"
        networkStyle="directional"
      />
      <div className="landing-container reveal-block">
        <div className="landing-section-header dark-header">
          <span className="section-eyebrow">HOW CIVICLENS WORKS</span>
          <h2 id="how-it-works-heading">
            Five structured stages from report to resolution
          </h2>
          <p>
            Explore each step of the CivicLens workflow to see how citizen
            voices turn into accountable municipal action.
          </p>
        </div>

        {/* 5-Stage Timeline Selector */}
        <div className="workflow-timeline-wrap">
          <div className="workflow-track" aria-hidden="true">
            <div
              className="workflow-track-fill"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <div
            className="workflow-steps-row"
            role="tablist"
            aria-label="CivicLens workflow stages"
          >
            {WORKFLOW_STAGES.map((stage, idx) => {
              const Icon = STAGE_ICONS[stage.id] || FileText
              const isActive = idx === activeIndex
              const isCompleted = idx < activeIndex
              return (
                <button
                  key={stage.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`workflow-step-btn depth-card ${
                    isActive ? 'active is-selected' : ''
                  } ${isCompleted ? 'completed' : ''}`}
                  onClick={() => setActiveIndex(idx)}
                >
                  <span className="workflow-step-circle" aria-hidden="true">
                    <Icon size={17} />
                  </span>
                  <span className="workflow-step-num">{stage.step}</span>
                  <strong>{stage.title}</strong>
                </button>
              )
            })}
          </div>
        </div>

        {/* Active Stage Detail Card */}
        <div
          className="workflow-stage-panel"
          role="tabpanel"
          aria-label={activeStage.title}
        >
          <div className="workflow-stage-left">
            <span className="workflow-demo-tag">{activeStage.demoTag}</span>
            <h3>
              {activeStage.step}. {activeStage.title} — {activeStage.subtitle}
            </h3>
            <p>{activeStage.description}</p>
          </div>

          <div className="workflow-stage-visual" aria-hidden="true">
            <div className="workflow-visual-badge">
              <ActiveIcon size={30} />
            </div>
            <div className="workflow-visual-meta">
              <span>Stage {activeIndex + 1} of 5</span>
              <strong>{activeStage.title}</strong>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
