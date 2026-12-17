import { useState } from 'react'
import { Loader2, ScanLine, Sparkles } from 'lucide-react'
import { AI_DEMO_STAGES } from '../../data/landingMockData'
import { CivicNetworkCanvas } from './CivicNetworkCanvas'

const SAMPLE_PROMPTS = [
  'A streetlight is not working near a public park.',
  'Major water main leak flooding the sidewalk on 5th Avenue.',
  'Deep pothole causing traffic slowdown outside the school.',
  'Overflowing recycling bins at Central Park East Gate.',
]

function analyzeDemoReport(text) {
  const lower = text.toLowerCase()

  if (lower.includes('water') || lower.includes('leak') || lower.includes('drain')) {
    return {
      keywords: ['water', 'leak', 'drain', 'flooding'].filter((k) =>
        lower.includes(k)
      ),
      category: 'Water and Drainage',
      priority: 'Critical',
      department: 'Water and Drainage',
      structuredTitle: 'Water supply / drainage leak reported',
    }
  }

  if (lower.includes('pothole') || lower.includes('road') || lower.includes('sidewalk')) {
    return {
      keywords: ['pothole', 'road', 'traffic', 'school', 'sidewalk'].filter((k) =>
        lower.includes(k)
      ),
      category: 'Roads & Potholes',
      priority: lower.includes('school') ? 'High' : 'Medium',
      department: 'Roads and Infrastructure',
      structuredTitle: 'Roadway surface hazard reported',
    }
  }

  if (lower.includes('bin') || lower.includes('trash') || lower.includes('waste') || lower.includes('recycling')) {
    return {
      keywords: ['recycling', 'bins', 'overflowing', 'waste'].filter((k) =>
        lower.includes(k)
      ),
      category: 'Sanitation',
      priority: 'Medium',
      department: 'Sanitation',
      structuredTitle: 'Public waste collection overflow',
    }
  }

  return {
    keywords: ['streetlight', 'not working', 'park'].filter((k) =>
      lower.includes(k)
    ),
    category: 'Street Lighting',
    priority: 'High',
    department: 'Street Lighting',
    structuredTitle: 'Non-functional streetlight near public park',
  }
}

export function AIDemo() {
  const [activeStageIdx, setActiveStageIdx] = useState(0)
  const [reportText, setReportText] = useState(SAMPLE_PROMPTS[0])
  const [isScanning, setIsScanning] = useState(false)
  const [scanResult, setScanResult] = useState(() =>
    analyzeDemoReport(SAMPLE_PROMPTS[0])
  )

  const stage = AI_DEMO_STAGES[activeStageIdx]

  function handleRunScan(nextText = reportText) {
    if (isScanning) return
    setIsScanning(true)
    setTimeout(() => {
      setScanResult(analyzeDemoReport(nextText))
      setIsScanning(false)
    }, 550)
  }

  return (
    <section
      id="ai-experience"
      className="landing-section landing-section-dark landing-network-section"
      aria-labelledby="ai-demo-heading"
    >
      <CivicNetworkCanvas variant="dark" density="low" />
      <div className="landing-container reveal-block">
        <div className="landing-section-header dark-header">
          <span className="section-eyebrow">
            AI-POWERED EXPERIENCE · ILLUSTRATIVE DEMO
          </span>
          <h2 id="ai-demo-heading">
            Interactive AI report scanner &amp; structured triage
          </h2>
          <p>
            Test the local illustrative report scanner or explore the five
            interpretation stages below. (Local demonstration only—no live AI
            backend is connected.)
          </p>
        </div>

        {/* Interactive Report Scanner */}
        <div className="ai-scanner-card depth-card is-selected">
          <div className="ai-scanner-input-col">
            <div className="ai-scanner-label-row">
              <label htmlFor="ai-demo-input">
                Citizen Report Input (Illustrative)
              </label>
              <span className="ai-demo-disclaimer">Local Demo Only</span>
            </div>

            <textarea
              id="ai-demo-input"
              rows={3}
              value={reportText}
              onChange={(e) => setReportText(e.target.value)}
              placeholder="Describe a civic issue..."
            />

            <div className="ai-sample-chips">
              {SAMPLE_PROMPTS.map((sample) => (
                <button
                  key={sample}
                  type="button"
                  className={`ai-sample-chip ${
                    reportText === sample ? 'active' : ''
                  }`}
                  onClick={() => {
                    setReportText(sample)
                    handleRunScan(sample)
                  }}
                >
                  {sample.slice(0, 34)}…
                </button>
              ))}
            </div>

            <button
              type="button"
              className="landing-btn-primary ai-scan-btn"
              onClick={() => handleRunScan(reportText)}
              disabled={isScanning || !reportText.trim()}
            >
              {isScanning ? (
                <>
                  <Loader2 size={17} className="spin-icon" aria-hidden="true" />
                  <span>Scanning Report...</span>
                </>
              ) : (
                <>
                  <ScanLine size={17} aria-hidden="true" />
                  <span>Scan Report (Demo)</span>
                </>
              )}
            </button>
          </div>

          <div
            className={`ai-scanner-output-col ${isScanning ? 'scanning' : ''}`}
            aria-live="polite"
          >
            {isScanning && <div className="ai-scan-laser" aria-hidden="true" />}
            <div className="ai-scan-meta-row">
              <span className="ai-output-badge">
                <Sparkles size={13} aria-hidden="true" />
                <span>Structured Preview</span>
              </span>
              <div className="ai-detected-tags">
                {(scanResult.keywords.length > 0
                  ? scanResult.keywords
                  : ['civic issue']
                ).map((kw) => (
                  <span key={kw} className="ai-keyword-pill">
                    #{kw}
                  </span>
                ))}
              </div>
            </div>

            <div className="ai-structured-grid">
              <div>
                <span>Structured Title</span>
                <strong>{scanResult.structuredTitle}</strong>
              </div>
              <div>
                <span>Identified Category</span>
                <strong>{scanResult.category}</strong>
              </div>
              <div>
                <span>Suggested Priority</span>
                <strong>{scanResult.priority}</strong>
              </div>
              <div>
                <span>Suggested Department</span>
                <strong>{scanResult.department}</strong>
              </div>
            </div>
          </div>
        </div>

        {/* 5-Stage Pipeline Explorer */}
        <div className="ai-demo-shell">
          <div
            className="ai-stages-sidebar"
            role="tablist"
            aria-label="AI processing stages"
          >
            {AI_DEMO_STAGES.map((item, idx) => {
              const isActive = idx === activeStageIdx
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`ai-stage-tab depth-card ${
                    isActive ? 'active is-selected' : ''
                  }`}
                  onClick={() => setActiveStageIdx(idx)}
                >
                  <span className="ai-stage-num">{item.step}</span>
                  <div className="ai-stage-tab-text">
                    <strong>{item.label}</strong>
                    <span>{item.badge}</span>
                  </div>
                </button>
              )
            })}
          </div>

          <div
            className="ai-stage-output depth-card is-selected"
            role="tabpanel"
          >
            <div className="ai-output-header">
              <span className="ai-output-badge">
                <Sparkles size={14} aria-hidden="true" />
                <span>{stage.badge} (Illustrative)</span>
              </span>
              <span className="ai-step-counter">
                Stage {stage.step} of {AI_DEMO_STAGES.length}
              </span>
            </div>

            <h3>{stage.label}</h3>

            <div className="ai-output-card">
              <p>{stage.content}</p>
            </div>

            <p className="ai-output-detail">{stage.detail}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
