import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Building2,
  Clock,
  Search,
  SearchX,
  UserCheck,
  X,
} from 'lucide-react'
import { GovernmentLayout } from '../components/GovernmentLayout'
import { DepartmentIssueTable } from '../components/government/departments/DepartmentIssueTable'
import {
  MOCK_GOVERNMENT_OFFICIAL,
  MOCK_MUNICIPALITY,
  getDepartmentById,
  getDepartmentDirectoryStats,
} from '../data/governmentDashboardMock'
import { getDemoGovernmentIssues } from '../services/governmentIssueService'
import { isDevPreviewActive } from '../utils/devPreview'

export function GovernmentDepartmentDetails() {
  const { departmentId } = useParams()
  const isDemo = import.meta.env.DEV && isDevPreviewActive('government')
  const [, setRefreshTick] = useState(0)
  const [officerSearch, setOfficerSearch] = useState('')

  const departmentMeta = getDepartmentById(departmentId)
  const allIssues = getDemoGovernmentIssues()

  const deptStats = useMemo(() => {
    if (!departmentMeta) return null
    const allStats = getDepartmentDirectoryStats(allIssues)
    return allStats.find((d) => d.id === departmentMeta.id) || null
  }, [departmentMeta, allIssues])

  const deptIssues = useMemo(() => {
    if (!departmentMeta) return []
    return allIssues.filter((i) => i.department === departmentMeta.name)
  }, [departmentMeta, allIssues])

  const recentDeptActivities = useMemo(() => {
    if (!departmentMeta) return []
    const events = []
    for (const issue of deptIssues) {
      if (!Array.isArray(issue.activities)) continue
      for (const act of issue.activities) {
        if (act.department === departmentMeta.name) {
          events.push({
            ...act,
            issueId: issue.id,
            issueTitle: issue.title,
          })
        }
      }
    }
    return events.slice(0, 8)
  }, [departmentMeta, deptIssues])

  return (
    <GovernmentLayout official={MOCK_GOVERNMENT_OFFICIAL}>
      <div className="dashboard-content">
        <nav className="details-nav-bar" aria-label="Department navigation">
          <div className="details-nav-links">
            <Link to="/government/departments" className="details-back-link">
              <ArrowLeft size={16} aria-hidden="true" />
              <span>Back to Municipal Departments</span>
            </Link>
          </div>
          {isDemo && (
            <span className="gov-demo-pill">Illustrative Demo Data</span>
          )}
        </nav>

        {!departmentMeta || !deptStats ? (
          <section className="details-state-card" role="status">
            <span className="state-icon-circle" aria-hidden="true">
              <SearchX size={26} />
            </span>
            <h2>Department Not Found</h2>
            <p>
              No municipal department matching identifier{' '}
              <strong>{departmentId}</strong> was found in{' '}
              {MOCK_MUNICIPALITY.name}.
            </p>
            <div className="details-state-actions">
              <Link to="/government/departments" className="quick-action-btn">
                Back to Municipal Departments
              </Link>
              <Link to="/government/dashboard" className="report-secondary-btn">
                Government Dashboard
              </Link>
            </div>
          </section>
        ) : (
          <>
            {/* Department Header */}
            <section
              className="details-hero-card"
              aria-labelledby="dept-detail-title"
            >
              <div className="gov-context-row">
                <span className="welcome-eyebrow">MUNICIPAL DEPARTMENT</span>
                <span className="gov-scope-pill">
                  <Building2 size={13} aria-hidden="true" />
                  <span>{MOCK_MUNICIPALITY.name}</span>
                </span>
              </div>

              <h1 id="dept-detail-title">{deptStats.name}</h1>
              <p className="details-status-explanation">
                {deptStats.description}
              </p>

              <div className="dept-detail-metrics-grid">
                <div className="dept-detail-metric">
                  <span>Total Assigned</span>
                  <strong>{deptStats.total}</strong>
                </div>
                <div className="dept-detail-metric">
                  <span>Active / Unresolved</span>
                  <strong>{deptStats.active}</strong>
                </div>
                <div className="dept-detail-metric">
                  <span>Resolved</span>
                  <strong>{deptStats.resolved}</strong>
                </div>
                <div className="dept-detail-metric">
                  <span>Rejected</span>
                  <strong>{deptStats.rejected}</strong>
                </div>
                <div className="dept-detail-metric">
                  <span>Resolution Rate</span>
                  <strong>
                    {deptStats.resolutionRate !== null
                      ? `${deptStats.resolutionRate}%`
                      : '—'}
                  </strong>
                </div>
              </div>
            </section>

            {/* Assigned Issues Table with Reassignment */}
            <DepartmentIssueTable
              issues={deptIssues}
              currentDepartmentName={deptStats.name}
              onIssueReassigned={() => setRefreshTick((prev) => prev + 1)}
            />

            {/* Assigned Officers */}
            <section
              className="gov-panel"
              aria-labelledby="dept-officers-heading"
            >
              <div className="gov-panel-header gov-officers-header">
                <div>
                  <h2 id="dept-officers-heading">Assigned Officers</h2>
                  <p>
                    Illustrative municipal roster associated with {deptStats.name}
                  </p>
                </div>
                <div className="gov-officers-search">
                  <Search size={15} aria-hidden="true" />
                  <input
                    type="search"
                    value={officerSearch}
                    onChange={(e) => setOfficerSearch(e.target.value)}
                    placeholder="Search roster officer..."
                    aria-label="Search department officers"
                  />
                  {officerSearch && (
                    <button
                      type="button"
                      className="gov-officers-clear-btn"
                      onClick={() => setOfficerSearch('')}
                      aria-label="Clear officer search"
                    >
                      <X size={14} aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>

              {(() => {
                const roster = Array.isArray(deptStats.officers)
                  ? deptStats.officers
                  : []
                const q = officerSearch.trim().toLowerCase()
                const filteredOfficers = q
                  ? roster.filter(
                      (off) =>
                        off.name.toLowerCase().includes(q) ||
                        off.title.toLowerCase().includes(q)
                    )
                  : roster

                if (roster.length === 0) {
                  return (
                    <div className="details-empty-inline">
                      <UserCheck size={18} aria-hidden="true" />
                      <span>
                        No department-assigned officers are listed in the demo
                        roster for {deptStats.name}.
                      </span>
                    </div>
                  )
                }

                if (filteredOfficers.length === 0) {
                  return (
                    <div className="details-empty-inline">
                      <SearchX size={18} aria-hidden="true" />
                      <span>
                        No officers match &ldquo;{officerSearch.trim()}&rdquo;.
                      </span>
                    </div>
                  )
                }

                return (
                  <div className="gov-officers-grid">
                    {filteredOfficers.map((off) => (
                      <article key={off.id} className="gov-officer-card">
                        <div className="gov-officer-top">
                          <span className="gov-officer-avatar" aria-hidden="true">
                            {off.name
                              .split(/\s+/)
                              .map((part) => part[0])
                              .join('')
                              .slice(0, 2)
                              .toUpperCase()}
                          </span>
                          <div>
                            <h3>{off.name}</h3>
                            <p>{off.title}</p>
                          </div>
                        </div>
                        <div className="gov-officer-stats">
                          <div>
                            <span>Assigned</span>
                            <strong>{off.assignedCount}</strong>
                          </div>
                          <div>
                            <span>Active</span>
                            <strong>{off.activeCount}</strong>
                          </div>
                          <div>
                            <span>Resolved</span>
                            <strong>{off.resolvedCount}</strong>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                )
              })()}
            </section>

            {/* Recent Department Activity */}
            <section
              className="gov-panel"
              aria-labelledby="dept-activity-heading"
            >
              <div className="gov-panel-header">
                <div>
                  <h2 id="dept-activity-heading">Recent Department Activity</h2>
                  <p>
                    Recorded official actions associated with {deptStats.name}
                  </p>
                </div>
                <span className="gov-panel-icon" aria-hidden="true">
                  <Clock size={18} />
                </span>
              </div>

              {recentDeptActivities.length === 0 ? (
                <div className="details-empty-inline">
                  <Clock size={18} aria-hidden="true" />
                  <span>
                    No recorded department activity events are available for
                    these issues yet.
                  </span>
                </div>
              ) : (
                <ul className="gov-activity-list">
                  {recentDeptActivities.map((act) => (
                    <li
                      key={`${act.issueId}-${act.id}`}
                      className="gov-activity-item"
                    >
                      <span className="gov-activity-icon" aria-hidden="true">
                        <Clock size={15} />
                      </span>
                      <div className="gov-activity-body">
                        <div className="gov-activity-top">
                          <strong>
                            {act.eventType} · {act.issueId}
                          </strong>
                          <span>{act.timestamp}</span>
                        </div>
                        <span className="gov-activity-meta">
                          {act.official || deptStats.name}
                        </span>
                        {act.remarks && <p>{act.remarks}</p>}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        )}
      </div>
    </GovernmentLayout>
  )
}
