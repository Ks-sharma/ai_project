import { useState } from 'react'
import {
  AlertCircle,
  Clock,
  EyeOff,
  Layers,
  SearchX,
  CheckCircle2,
} from 'lucide-react'
import { CIVIC_PROBLEMS } from '../../data/landingMockData'

const PROBLEM_ICONS = {
  unreported: AlertCircle,
  fragmented: Layers,
  transparency: EyeOff,
  slow: Clock,
  tracking: SearchX,
}

export function CivicProblems() {
  const [selectedId, setSelectedId] = useState(CIVIC_PROBLEMS[0].id)

  return (
    <section
      className="landing-section landing-section-soft"
      aria-labelledby="problems-heading"
    >
      <div className="landing-container reveal-block">
        <div className="landing-section-header">
          <span className="section-eyebrow">THE CIVIC CHALLENGE</span>
          <h2 id="problems-heading">
            Why everyday city issues stay unresolved for too long
          </h2>
          <p>
            Select any challenge below to see how CivicLens addresses it with
            structured, transparent workflows.
          </p>
        </div>

        <div className="problems-grid">
          {CIVIC_PROBLEMS.map((item) => {
            const Icon = PROBLEM_ICONS[item.id] || AlertCircle
            const isSelected = selectedId === item.id
            return (
              <article
                key={item.id}
                className={`problem-card depth-card ${
                  isSelected ? 'is-selected' : ''
                }`}
              >
                <button
                  type="button"
                  className="problem-card-btn"
                  onClick={() => setSelectedId(isSelected ? '' : item.id)}
                  aria-expanded={isSelected}
                >
                  <span className="problem-icon" aria-hidden="true">
                    <Icon size={20} />
                  </span>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                  {isSelected && item.solution && (
                    <div className="problem-solution-box">
                      <CheckCircle2 size={14} aria-hidden="true" />
                      <span>{item.solution}</span>
                    </div>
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
