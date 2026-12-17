import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  FileText,
  Clock,
  Activity,
  CheckCircle2,
  XCircle,
  Building2,
  ArrowRight,
  Eye,
  AlertTriangle,
  MapPin,
  TrendingUp,
  UserCheck,
  RefreshCw,
} from 'lucide-react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts'
import { GovernmentLayout } from '../components/GovernmentLayout'
import {
  GOVERNMENT_DEPARTMENT_CATALOG,
  GOV_PRIORITY_META,
  GOV_STATUS_META,
  MOCK_MUNICIPALITY,
  getAttentionIssues,
  getDepartmentWorkload,
  getGovernmentKpiStats,
  getRecentOfficialActivity,
  getWardDistribution,
} from '../data/governmentDashboardMock'
import {
  GOV_PROFILE_EVENT,
  getGovernmentProfile,
} from '../services/governmentProfileService'
import { computeIssueTrendSeries } from '../utils/governmentAnalytics'
import { getGovernmentIssues } from '../services/governmentIssueService'
import { getGovernmentUser } from '../utils/sessionUser'

const KPI_ICONS = {
  total: FileText,
  awaiting_review: Clock,
  in_progress: Activity,
  resolved: CheckCircle2,
  rejected: XCircle,
}

function getActivityIcon(action) {
  const lower = action.toLowerCase()
  if (lower.includes('resolv')) return CheckCircle2
  if (lower.includes('assign')) return UserCheck
  if (lower.includes('review')) return Eye
  return RefreshCw
}

export function GovernmentDashboard() {
  const [official, setOfficial] = useState(() => {
    const sessionOfficial = getGovernmentUser()
    const profile = getGovernmentProfile()
    return {
      ...profile,
      ...sessionOfficial,
      name: sessionOfficial.name || profile.name,
      initials: sessionOfficial.initials || profile.initials,
      title: profile.title,
      municipalityName: profile.municipalityName,
    }
  })
  const issues = getGovernmentIssues()

  useEffect(() => {
    function handleGovProfileUpdated(event) {
      setOfficial(event?.detail || getGovernmentProfile())
    }

    window.addEventListener(GOV_PROFILE_EVENT, handleGovProfileUpdated)
    return () => {
      window.removeEventListener(GOV_PROFILE_EVENT, handleGovProfileUpdated)
    }
  }, [])
  const kpiStats = getGovernmentKpiStats(issues)
  const wardDistribution = getWardDistribution(issues)
  const departmentWorkload = getDepartmentWorkload(issues)
  const attentionIssues = getAttentionIssues(issues)
  const trendResult = computeIssueTrendSeries(issues, 'all')
  const recentOfficialActivity = getRecentOfficialActivity(issues, 6)
  const maxWardCount = Math.max(...wardDistribution.map((w) => w.count), 1)

  return (
    <GovernmentLayout official={official}>
      <div className="dashboard-content">
        {/* Welcome & Municipality Context */}
        <section
          className="welcome-banner gov-welcome-banner"
          aria-label="Government overview header"
        >
          <div>
            <div className="gov-context-row">
              <span className="welcome-eyebrow">MUNICIPAL OPERATIONS</span>
              <span className="gov-scope-pill">
                <Building2 size={13} aria-hidden="true" />
                <span>
                  {official.municipalityName
                    ? `Viewing issues across ${official.municipalityName}`
                    : 'Issue data for your assigned service area'}
                </span>
              </span>
            </div>
            <h1>Good morning, {official.name}</h1>
            <p>Municipality-wide civic issue overview.</p>
          </div>

          <Link to="/government/issues" className="quick-action-btn">
            <span>View All Issues</span>
            <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </section>

        {/* KPI Cards */}
        <section
          className={
            kpiStats.length === 5 ? 'gov-summary-grid-5' : 'stats-grid'
          }
          aria-label="Municipality KPI statistics"
        >
          {kpiStats.map((stat) => {
            const Icon = KPI_ICONS[stat.id] || FileText
            const targetUrl =
              stat.id === 'total'
                ? '/government/issues'
                : `/government/issues?status=${encodeURIComponent(stat.id)}`
            return (
              <article key={stat.id} className="stat-card stat-card-link">
                <Link
                  to={targetUrl}
                  className="stat-card-anchor"
                  aria-label={`${stat.label}: ${stat.value}. View matching issues`}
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
              </article>
            )
          })}
        </section>

        {/* Trend Chart + Ward-Wise Distribution */}
        <div className="gov-analytics-grid">
          <section
            className="gov-panel"
            aria-labelledby="issue-trend-heading"
          >
            <div className="gov-panel-header">
              <div>
                <h2 id="issue-trend-heading">Issue Trend</h2>
                <p>
                  Monthly issues reported vs. resolved from current municipal
                  records
                </p>
              </div>
              <span className="gov-panel-icon" aria-hidden="true">
                <TrendingUp size={18} />
              </span>
            </div>

            {trendResult.series.length === 0 ? (
              <div className="details-empty-inline">
                <TrendingUp size={18} aria-hidden="true" />
                <span>
                  No dated issue records are available to plot a trend yet.
                </span>
              </div>
            ) : (
              <div className="gov-chart-wrap">
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart
                    data={trendResult.series}
                    margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis
                      dataKey="label"
                      tick={{ fill: '#5d6e7f', fontSize: 12 }}
                      axisLine={{ stroke: '#cbd5e1' }}
                      tickLine={false}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fill: '#5d6e7f', fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: 10,
                        border: '1px solid #e2e8f0',
                        fontSize: 12,
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
                    <Bar
                      dataKey="reported"
                      name="Issues Received"
                      fill="#122b45"
                      radius={[4, 4, 0, 0]}
                      barSize={18}
                    />
                    <Bar
                      dataKey="resolved"
                      name="Issues Resolved"
                      fill="#159e96"
                      radius={[4, 4, 0, 0]}
                      barSize={18}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </section>

          <section
            className="gov-panel"
            aria-labelledby="ward-dist-heading"
          >
            <div className="gov-panel-header">
              <div>
                <h2 id="ward-dist-heading">Ward-Wise Distribution</h2>
                <p>Report volume across {MOCK_MUNICIPALITY.region}</p>
              </div>
              <span className="gov-panel-icon" aria-hidden="true">
                <MapPin size={18} />
              </span>
            </div>

            {wardDistribution.length === 0 ? (
              <div className="details-empty-inline">
                <MapPin size={18} aria-hidden="true" />
                <span>No ward distribution data is available yet.</span>
              </div>
            ) : (
              <ul className="ward-list">
                {wardDistribution.map((item) => {
                  const widthPercent = Math.round(
                    (item.count / maxWardCount) * 100
                  )
                  return (
                    <li key={item.ward} className="ward-row">
                      <div className="ward-row-top">
                        <span className="ward-name">{item.ward}</span>
                        <span className="ward-count">
                          {item.count} {item.count === 1 ? 'report' : 'reports'}
                        </span>
                      </div>
                      <div className="ward-bar-track" aria-hidden="true">
                        <div
                          className="ward-bar-fill"
                          style={{ width: `${widthPercent}%` }}
                        />
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>
        </div>

        {/* Department Overview */}
        <section className="gov-panel" aria-labelledby="dept-overview-heading">
          <div className="gov-panel-header">
            <div>
              <h2 id="dept-overview-heading">Department Overview</h2>
              <p>Active workload and resolution progress by municipal unit</p>
            </div>
            <Link to="/government/departments" className="view-all-link">
              <span>All Departments</span>
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>

          <div className="dept-grid">
            {departmentWorkload.map((dept) => {
              const deptMeta = GOVERNMENT_DEPARTMENT_CATALOG.find(
                (item) => item.name === dept.department
              )
              const deptTarget = deptMeta
                ? `/government/departments/${deptMeta.id}`
                : '/government/departments'
              return (
                <article
                  key={dept.department}
                  className="dept-card dept-card-link"
                >
                  <Link to={deptTarget} className="dept-card-anchor">
                    <div className="dept-card-top">
                      <h3>{dept.department}</h3>
                      <span className="dept-rate-pill">
                        {dept.resolutionRate}% resolved
                      </span>
                    </div>
                    <div className="dept-metrics">
                      <span>
                        <strong>{dept.active}</strong> active
                      </span>
                      <span>
                        <strong>{dept.resolved}</strong> resolved
                      </span>
                      <span>
                        <strong>{dept.total}</strong> total
                      </span>
                    </div>
                    <div className="dept-bar-track" aria-hidden="true">
                      <div
                        className="dept-bar-fill"
                        style={{ width: `${dept.resolutionRate}%` }}
                      />
                    </div>
                  </Link>
                </article>
              )
            })}
          </div>
        </section>

        {/* Bottom Grid: Issues Requiring Attention + Recent Official Activity */}
        <div className="gov-bottom-grid">
          <section
            className="issues-panel"
            aria-labelledby="attention-issues-heading"
          >
            <div className="issues-panel-header">
              <div>
                <h2 id="attention-issues-heading">
                  Issues Requiring Attention
                </h2>
                <p>High-priority and overdue municipal reports</p>
              </div>
              <Link to="/government/issues" className="view-all-link">
                <span>View All Issues</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>

            {attentionIssues.length === 0 ? (
              <div className="details-empty-inline">
                <CheckCircle2 size={18} aria-hidden="true" />
                <span>
                  No critical, high-priority, or overdue issues require
                  immediate attention.
                </span>
              </div>
            ) : (
              <>
                {/* Desktop & Tablet Table */}
                <div className="issues-table-wrap">
              <table className="issues-table gov-attention-table">
                <thead>
                  <tr>
                    <th scope="col">Issue Title</th>
                    <th scope="col">Tracking ID</th>
                    <th scope="col">Ward</th>
                    <th scope="col">Category</th>
                    <th scope="col">Priority</th>
                    <th scope="col">Status</th>
                    <th scope="col" className="text-right">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {attentionIssues.map((issue) => {
                    const statusInfo = GOV_STATUS_META[issue.status] || {
                      label: issue.status,
                      className: 'status-reported',
                    }
                    const priorityInfo = GOV_PRIORITY_META[issue.priority] || {
                      label: issue.priority,
                      className: 'priority-medium',
                    }
                    return (
                      <tr key={issue.id}>
                        <td>
                          <div className="issue-title-cell">
                            <span className="issue-title-text">
                              {issue.title}
                            </span>
                            {issue.overdue && (
                              <span className="overdue-tag">
                                <AlertTriangle size={11} aria-hidden="true" />
                                Overdue
                              </span>
                            )}
                          </div>
                        </td>
                        <td>
                          <span className="tracking-id-chip">{issue.id}</span>
                        </td>
                        <td className="issue-location-cell">{issue.ward}</td>
                        <td>
                          <span className="category-pill">
                            {issue.category}
                          </span>
                        </td>
                        <td>
                          <span
                            className={`priority-badge ${priorityInfo.className}`}
                          >
                            {priorityInfo.label}
                          </span>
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
                            to={`/government/issues/${issue.id}`}
                            className="view-details-btn"
                            aria-label={`View ${issue.id}`}
                          >
                            <Eye size={14} aria-hidden="true" />
                            <span>View</span>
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
              {attentionIssues.map((issue) => {
                const statusInfo = GOV_STATUS_META[issue.status] || {
                  label: issue.status,
                  className: 'status-reported',
                }
                const priorityInfo = GOV_PRIORITY_META[issue.priority] || {
                  label: issue.priority,
                  className: 'priority-medium',
                }
                return (
                  <article key={issue.id} className="issue-mobile-card">
                    <div className="issue-mobile-top">
                      <div className="tracking-id-group">
                        <span className="tracking-id-chip">{issue.id}</span>
                        <span
                          className={`priority-badge ${priorityInfo.className}`}
                        >
                          {priorityInfo.label}
                        </span>
                      </div>
                      <span className={`status-badge ${statusInfo.className}`}>
                        {statusInfo.label}
                      </span>
                    </div>
                    <h3>{issue.title}</h3>
                    <div className="issue-mobile-meta">
                      <span>{issue.ward}</span>
                      <span>{issue.category}</span>
                      {issue.overdue && (
                        <span className="overdue-tag">
                          <AlertTriangle size={11} aria-hidden="true" />
                          Overdue
                        </span>
                      )}
                    </div>
                    <Link
                      to={`/government/issues/${issue.id}`}
                      className="view-details-btn mobile-details-btn"
                    >
                      <Eye size={15} aria-hidden="true" />
                      <span>View Issue</span>
                    </Link>
                  </article>
                )
              })}
            </div>
              </>
            )}
          </section>

          {/* Recent Official Activity */}
          <section
            className="gov-panel"
            aria-labelledby="recent-activity-heading"
          >
            <div className="gov-panel-header">
              <div>
                <h2 id="recent-activity-heading">Recent Official Activity</h2>
                <p>Latest administrative actions across departments</p>
              </div>
            </div>

            {recentOfficialActivity.length === 0 ? (
              <div className="details-empty-inline">
                <RefreshCw size={18} aria-hidden="true" />
                <span>No official activity events recorded yet.</span>
              </div>
            ) : (
              <ul className="gov-activity-list">
                {recentOfficialActivity.map((act) => {
                  const ActIcon = getActivityIcon(act.action)
                  const actorMeta = [act.official, act.department]
                    .filter(Boolean)
                    .join(' · ')
                  return (
                    <li key={act.id} className="gov-activity-item">
                      <span className="gov-activity-icon" aria-hidden="true">
                        <ActIcon size={15} />
                      </span>
                      <div className="gov-activity-body">
                        <div className="gov-activity-top">
                          <strong>
                            {act.action} · {act.trackingId}
                          </strong>
                          {act.timestamp && <span>{act.timestamp}</span>}
                        </div>
                        {actorMeta && (
                          <span className="gov-activity-meta">{actorMeta}</span>
                        )}
                        {act.detail && <p>{act.detail}</p>}
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>
        </div>
      </div>
    </GovernmentLayout>
  )
}
