import { Link, useNavigate } from 'react-router-dom'
import {
  FileText,
  Clock,
  Activity,
  CheckCircle2,
  PlusCircle,
  Eye,
  MapPin,
  Calendar,
  ArrowRight,
  Inbox,
} from 'lucide-react'
import { MainLayout } from '../components/MainLayout'
import {
  STATUS_META,
  getDashboardStats,
  getRecentIssues,
} from '../data/citizenDashboardMock'
import { getCitizenProfile } from '../services/citizenProfileService'
import { useCitizenIssues } from '../hooks/useCitizenIssues'

const STAT_ICONS = {
  total: FileText,
  reported: Clock,
  in_progress: Activity,
  resolved: CheckCircle2,
}

export function CitizenDashboard() {
  const navigate = useNavigate()
  const citizenUser = getCitizenProfile()
  const { issues, isLoading, error, reload } = useCitizenIssues()
  const dashboardStats = getDashboardStats(issues)
  const recentIssues = getRecentIssues(issues, 5)

  function handleRowKeyDown(event, issueId) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      navigate(`/issues/${issueId}`)
    }
  }

  return (
    <MainLayout user={citizenUser}>
      <div className="dashboard-content">
        {/* Welcome & Quick Action */}
        <section className="welcome-banner" aria-label="Welcome summary">
          <div>
            <span className="welcome-eyebrow">CITIZEN DASHBOARD</span>
            <h1>Good morning, {citizenUser.name}</h1>
            <p>Here&apos;s what&apos;s happening in your community.</p>
          </div>

          <Link to="/report" className="quick-action-btn">
            <PlusCircle size={18} aria-hidden="true" />
            <span>Report a New Issue</span>
          </Link>
        </section>

        {/* Four Interactive Statistics Cards */}
        <section className="stats-grid" aria-label="Issue report statistics">
          {dashboardStats.map((stat) => {
            const Icon = STAT_ICONS[stat.id] || FileText
            return (
              <Link
                key={stat.id}
                to={stat.route}
                className="stat-card stat-card-interactive"
                aria-label={`${stat.label}: ${stat.value}. View matching issues.`}
              >
                <div className="stat-card-header">
                  <span className="stat-label">{stat.label}</span>
                  <span
                    className={`stat-icon-badge tone-${stat.tone}`}
                    aria-hidden="true"
                  >
                    <Icon size={19} />
                  </span>
                </div>
                <strong className="stat-value">{stat.value}</strong>
                <span className="stat-caption">{stat.caption}</span>
              </Link>
            )
          })}
        </section>

        {/* Recent Issues Table / Mobile List */}
        <section className="issues-panel" aria-labelledby="recent-issues-title">
          <div className="issues-panel-header">
            <div>
              <h2 id="recent-issues-title">Recent Issues</h2>
              <p>Latest community reports submitted from your account</p>
            </div>
            <Link to="/issues" className="view-all-link">
              <span>View all issues</span>
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>

          {error ? (
            <div className="issues-empty-state" role="alert">
              <h3>Reports could not be loaded</h3>
              <p>{error}</p>
              <button type="button" className="quick-action-btn" onClick={reload}>
                Try again
              </button>
            </div>
          ) : isLoading ? (
            <div className="issues-empty-state" role="status">Loading your reports…</div>
          ) : recentIssues.length === 0 ? (
            <div className="issues-empty-state" role="status">
              <span className="empty-state-icon" aria-hidden="true">
                <Inbox size={26} />
              </span>
              <h3>No civic issues reported yet</h3>
              <p>
                When you submit a report, its live tracking status and recent
                updates will appear here.
              </p>
              <Link to="/report" className="quick-action-btn">
                <PlusCircle size={17} aria-hidden="true" />
                <span>Report a New Issue</span>
              </Link>
            </div>
          ) : (
            <>
              {/* Desktop & Tablet Table */}
              <div className="issues-table-wrap">
                <table className="issues-table">
                  <thead>
                    <tr>
                      <th scope="col">Issue Title</th>
                      <th scope="col">Category</th>
                      <th scope="col">Submission Date</th>
                      <th scope="col">Status</th>
                      <th scope="col" className="text-right">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentIssues.map((issue) => {
                      const statusInfo = STATUS_META[issue.status] || {
                        label: issue.status,
                        className: 'status-reported',
                      }
                      return (
                        <tr
                          key={issue.id}
                          className="issue-row-interactive"
                          tabIndex={0}
                          role="button"
                          aria-label={`View details for ${issue.title}`}
                          onClick={() => navigate(`/issues/${issue.id}`)}
                          onKeyDown={(e) => handleRowKeyDown(e, issue.id)}
                        >
                          <td>
                            <div className="issue-title-cell">
                              <span className="issue-title-text">
                                {issue.title}
                              </span>
                              <span className="issue-meta-sub">
                                {issue.id} · {issue.location}
                              </span>
                            </div>
                          </td>
                          <td>
                            <span className="category-pill">
                              {issue.category}
                            </span>
                          </td>
                          <td className="issue-date-cell">
                            {issue.submittedAt}
                          </td>
                          <td>
                            <span
                              className={`status-badge ${statusInfo.className}`}
                            >
                              {statusInfo.label}
                            </span>
                          </td>
                          <td className="text-right">
                            <Link
                              to={`/issues/${issue.id}`}
                              className="view-details-btn"
                              onClick={(e) => e.stopPropagation()}
                              aria-label={`View details for ${issue.title}`}
                            >
                              <Eye size={15} aria-hidden="true" />
                              <span>View details</span>
                            </Link>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Card List */}
              <div className="issues-mobile-list">
                {recentIssues.map((issue) => {
                  const statusInfo = STATUS_META[issue.status] || {
                    label: issue.status,
                    className: 'status-reported',
                  }
                  return (
                    <article key={issue.id} className="issue-mobile-card">
                      <div className="issue-mobile-top">
                        <span className="category-pill">{issue.category}</span>
                        <span className={`status-badge ${statusInfo.className}`}>
                          {statusInfo.label}
                        </span>
                      </div>
                      <h3>{issue.title}</h3>
                      <div className="issue-mobile-meta">
                        <span>
                          <MapPin size={13} aria-hidden="true" />
                          {issue.location}
                        </span>
                        <span>
                          <Calendar size={13} aria-hidden="true" />
                          {issue.submittedAt}
                        </span>
                      </div>
                      <Link
                        to={`/issues/${issue.id}`}
                        className="view-details-btn mobile-details-btn"
                      >
                        <Eye size={15} aria-hidden="true" />
                        <span>View details</span>
                      </Link>
                    </article>
                  )
                })}
              </div>
            </>
          )}
        </section>
      </div>
    </MainLayout>
  )
}
