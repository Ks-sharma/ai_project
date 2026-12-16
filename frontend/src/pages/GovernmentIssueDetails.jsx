import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  Calendar,
  Clock,
  Loader2,
  MapPin,
  RotateCcw,
  SearchX,
  UserCheck,
} from 'lucide-react'
import { GovernmentLayout } from '../components/GovernmentLayout'
import { IssueInformation } from '../components/government/IssueInformation'
import { IssueEvidence } from '../components/government/IssueEvidence'
import { IssueLocation } from '../components/government/IssueLocation'
import { IssueTriagePanel } from '../components/government/IssueTriagePanel'
import { IssueActivityTimeline } from '../components/government/IssueActivityTimeline'
import { WithdrawalReviewCard } from '../components/government/WithdrawalReviewCard'
import {
  GOV_PRIORITY_META,
  GOV_STATUS_META,
  MOCK_GOVERNMENT_OFFICIAL,
} from '../data/governmentDashboardMock'
import { fetchGovernmentIssueById } from '../services/governmentIssueService'
import { isDevPreviewActive } from '../utils/devPreview'

export function GovernmentIssueDetails() {
  const { issueId } = useParams()
  const isDemo = import.meta.env.DEV && isDevPreviewActive('government')

  const [issue, setIssue] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [retryToken, setRetryToken] = useState(0)

  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        const data = await fetchGovernmentIssueById(issueId)
        if (!cancelled) {
          setIssue(data)
          setError('')
          setIsLoading(false)
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : 'Unable to load issue details.'
          )
          setIssue(null)
          setIsLoading(false)
        }
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [issueId, retryToken])

  function handleRetry() {
    setIsLoading(true)
    setError('')
    setRetryToken((prev) => prev + 1)
  }

  const statusInfo = issue
    ? GOV_STATUS_META[issue.status] || {
        label: issue.status,
        className: 'status-reported',
      }
    : null

  const priorityInfo = issue
    ? GOV_PRIORITY_META[issue.priority] || {
        label: issue.priority,
        className: 'priority-medium',
      }
    : null

  return (
    <GovernmentLayout official={MOCK_GOVERNMENT_OFFICIAL}>
      <div className="dashboard-content">
        {/* Top Navigation */}
        <nav className="details-nav-bar" aria-label="Government issue navigation">
          <div className="details-nav-links">
            <Link to="/government/issues" className="details-back-link">
              <ArrowLeft size={16} aria-hidden="true" />
              <span>Back to All Issues</span>
            </Link>
          </div>

          {isDemo && (
            <span className="gov-demo-pill">
              Development Preview · Mock Triage Data
            </span>
          )}
        </nav>

        {/* Loading State */}
        {isLoading && (
          <section className="details-state-card" aria-busy="true">
            <Loader2 size={28} className="spin-icon" aria-hidden="true" />
            <h2>Loading municipal issue...</h2>
            <p>Fetching issue details and triage controls for {issueId}.</p>
          </section>
        )}

        {/* Error State */}
        {!isLoading && error && (
          <section className="details-state-card" role="alert">
            <span className="state-icon-circle error" aria-hidden="true">
              <AlertCircle size={26} />
            </span>
            <h2>Unable to Load Issue</h2>
            <p>{error}</p>
            <div className="details-state-actions">
              <button
                type="button"
                className="quick-action-btn"
                onClick={handleRetry}
              >
                <RotateCcw size={16} aria-hidden="true" />
                <span>Try Again</span>
              </button>
              <Link to="/government/issues" className="report-secondary-btn">
                Back to All Issues
              </Link>
            </div>
          </section>
        )}

        {/* Missing / Not-Found State */}
        {!isLoading && !error && !issue && (
          <section className="details-state-card" role="status">
            <span className="state-icon-circle" aria-hidden="true">
              <SearchX size={26} />
            </span>
            <h2>Issue Not Found</h2>
            <p>
              No municipal issue matching tracking ID{' '}
              <strong>{issueId}</strong> was found in{' '}
              {MOCK_GOVERNMENT_OFFICIAL.municipalityName}.
            </p>
            <div className="details-state-actions">
              <Link to="/government/issues" className="quick-action-btn">
                Back to All Issues
              </Link>
              <Link to="/government/dashboard" className="report-secondary-btn">
                Government Dashboard
              </Link>
            </div>
          </section>
        )}

        {/* Loaded Issue Details & Triage Workspace */}
        {!isLoading && !error && issue && (
          <>
            {/* Issue Header Card */}
            <section
              className="details-hero-card"
              aria-labelledby="gov-issue-title"
            >
              <div className="details-hero-top">
                <div className="details-badges-row">
                  <span className="tracking-id-chip">{issue.id}</span>
                  <span className="category-pill">{issue.category}</span>
                  <span
                    className={`priority-badge ${priorityInfo.className}`}
                    aria-label={`Priority: ${priorityInfo.label}`}
                  >
                    {priorityInfo.label}
                  </span>
                </div>
                <span
                  className={`status-badge ${statusInfo.className}`}
                  aria-label={`Status: ${statusInfo.label}`}
                >
                  {statusInfo.label}
                </span>
              </div>

              <h1 id="gov-issue-title">{issue.title}</h1>

              <div className="details-meta-strip">
                <span>
                  <Building2 size={15} aria-hidden="true" />
                  {issue.municipalityName}
                </span>
                <span>
                  <MapPin size={15} aria-hidden="true" />
                  {issue.ward}
                </span>
                <span>
                  <UserCheck size={15} aria-hidden="true" />
                  {issue.department}
                  {issue.assignedOfficial ? ` · ${issue.assignedOfficial}` : ''}
                </span>
                <span>
                  <Calendar size={15} aria-hidden="true" />
                  Reported {issue.submittedAt}
                </span>
                {issue.lastUpdatedAt && (
                  <span>
                    <Clock size={15} aria-hidden="true" />
                    Updated {issue.lastUpdatedAt}
                  </span>
                )}
              </div>
            </section>

            {/* Hybrid Two-Column Layout */}
            <div className="gov-triage-grid">
              {/* Left Column: Issue Information, Evidence, Location, Activity Timeline */}
              <div className="issue-details-main">
                <IssueInformation issue={issue} />
                <IssueEvidence
                  photos={issue.photos}
                  extraEvidence={issue.extraEvidence}
                />
                <IssueLocation issue={issue} />
                <IssueActivityTimeline activities={issue.activities} />
              </div>

              {/* Right Column: Withdrawal Review (if requested) + Interactive Triage Panel */}
              <aside
                className="gov-triage-side"
                aria-label="Official triage controls"
              >
                <WithdrawalReviewCard
                  issue={issue}
                  onIssueUpdated={(updated) => setIssue(updated)}
                />
                <IssueTriagePanel
                  key={`${issue.id}-${issue.lastUpdatedAt || issue.status}`}
                  issue={issue}
                  onIssueUpdated={(updated) => setIssue(updated)}
                />
              </aside>
            </div>
          </>
        )}
      </div>
    </GovernmentLayout>
  )
}
