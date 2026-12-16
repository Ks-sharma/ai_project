import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Users,
} from 'lucide-react'

const ROLE_CONTENT = {
  citizen: {
    badge: 'FOR RESIDENTS',
    title: 'Empowering citizens to report and track neighborhood issues',
    description:
      'Submit civic reports in plain language, attach photos, and follow every update from review to completion.',
    points: [
      'Submit civic issues with street and landmark details',
      'Upload supporting photographs (JPG, PNG, WEBP)',
      'Track reported issues with dedicated tracking IDs',
      'View chronological progress and official remarks',
      'Interact with the shared CivicLens AI assistant',
    ],
    ctaLabel: 'Open Citizen Login',
    ctaTo: '/login?role=citizen',
    secondaryLabel: 'Create Citizen Account',
    secondaryTo: '/register',
    previewTitle: 'Citizen Portal Preview (Illustrative)',
    previewItems: [
      { label: 'CL-2048 · Broken streetlight', status: 'In Progress' },
      { label: 'CL-2041 · Maple St pothole', status: 'Reported' },
      { label: 'CL-2035 · Park recycling bin', status: 'Resolved' },
    ],
  },
  government: {
    badge: 'FOR MUNICIPAL OFFICIALS',
    title: 'Giving city teams municipality-wide visibility and triage control',
    description:
      'Review incoming reports, prioritize urgent safety hazards, assign departments, and monitor ward analytics.',
    points: [
      'View municipality-wide issues in one unified queue',
      'Review and prioritize complaints (Low to Critical)',
      'Assign responsible municipal departments & staff',
      'Manage structured workflow status & resolution notes',
      'Monitor ward, category, and department analytics',
    ],
    ctaLabel: 'Open Government Login',
    ctaTo: '/login?role=government',
    secondaryLabel: null,
    secondaryTo: null,
    previewTitle: 'Government Portal Preview (Illustrative)',
    previewItems: [
      { label: 'CL-3104 · Water main leak', status: 'Critical' },
      { label: 'CL-3098 · Collapsed drain cover', status: 'Overdue' },
      { label: 'Ward 2 · Oakwood Distribution', status: 'Active' },
    ],
  },
}

export function RoleExperience() {
  const [activeTab, setActiveTab] = useState('citizen')
  const [selectedPreviewIdx, setSelectedPreviewIdx] = useState(0)
  const data = ROLE_CONTENT[activeTab]

  return (
    <section
      className="landing-section landing-section-light"
      aria-labelledby="role-exp-heading"
    >
      <div className="landing-container reveal-block">
        <div className="landing-section-header">
          <span className="section-eyebrow">DUAL-PORTAL EXPERIENCE</span>
          <h2 id="role-exp-heading">
            Built for both citizens and municipal officials
          </h2>
          <p>
            Switch between the Citizen and Government Official experiences to
            see how each role collaborates on CivicLens.
          </p>
        </div>

        <div
          className="role-tabs-bar"
          role="tablist"
          aria-label="Select portal experience"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'citizen'}
            className={`role-tab-btn ${
              activeTab === 'citizen' ? 'active' : ''
            }`}
            onClick={() => {
              setActiveTab('citizen')
              setSelectedPreviewIdx(0)
            }}
          >
            <Users size={17} aria-hidden="true" />
            <span>Citizen Experience</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'government'}
            className={`role-tab-btn ${
              activeTab === 'government' ? 'active' : ''
            }`}
            onClick={() => {
              setActiveTab('government')
              setSelectedPreviewIdx(0)
            }}
          >
            <Building2 size={17} aria-hidden="true" />
            <span>Government Official Experience</span>
          </button>
        </div>

        <div className="role-exp-panel" role="tabpanel">
          <div className="role-exp-copy">
            <span className="section-eyebrow">{data.badge}</span>
            <h3>{data.title}</h3>
            <p>{data.description}</p>

            <ul className="role-exp-list">
              {data.points.map((pt) => (
                <li key={pt}>
                  <CheckCircle2 size={17} aria-hidden="true" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>

            <div className="role-exp-actions">
              <Link to={data.ctaTo} className="landing-btn-primary">
                <span>{data.ctaLabel}</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
              {data.secondaryTo && (
                <Link to={data.secondaryTo} className="landing-btn-outline">
                  {data.secondaryLabel}
                </Link>
              )}
            </div>
          </div>

          <div className="role-exp-mockup depth-card is-selected">
            <div className="mockup-header">
              <span className="mockup-dot" aria-hidden="true" />
              <span className="mockup-dot" aria-hidden="true" />
              <span className="mockup-dot" aria-hidden="true" />
              <strong>{data.previewTitle}</strong>
            </div>
            <div className="mockup-body">
              {data.previewItems.map((item, idx) => (
                <button
                  key={item.label}
                  type="button"
                  className={`mockup-row mockup-row-btn ${
                    selectedPreviewIdx === idx ? 'active' : ''
                  }`}
                  onClick={() => setSelectedPreviewIdx(idx)}
                  aria-pressed={selectedPreviewIdx === idx}
                >
                  <span>{item.label}</span>
                  <span className="mockup-pill">{item.status}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
