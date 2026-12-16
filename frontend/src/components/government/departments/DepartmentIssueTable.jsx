import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Eye,
  Inbox,
  Loader2,
} from 'lucide-react'
import {
  GOVERNMENT_DEPARTMENTS,
  GOV_PRIORITY_META,
  GOV_STATUS_META,
} from '../../../data/governmentDashboardMock'
import { assignIssueDepartment } from '../../../services/governmentIssueService'

export function DepartmentIssueTable({
  issues,
  currentDepartmentName,
  onIssueReassigned,
}) {
  const [reassigningId, setReassigningId] = useState('')
  const [feedback, setFeedback] = useState({ type: '', message: '' })

  async function handleDepartmentChange(issueId, nextDepartment) {
    if (!nextDepartment || nextDepartment === currentDepartmentName) return
    if (reassigningId) return

    setFeedback({ type: '', message: '' })
    setReassigningId(issueId)

    try {
      const result = await assignIssueDepartment(issueId, nextDepartment)
      setFeedback({
        type: 'success',
        message: result.isDemo
          ? `Demo: ${issueId} reassigned to ${nextDepartment} in this session.`
          : `${issueId} reassigned to ${nextDepartment}.`,
      })
      if (onIssueReassigned) {
        onIssueReassigned()
      }
    } catch (err) {
      setFeedback({
        type: 'error',
        message:
          err instanceof Error ? err.message : 'Unable to reassign issue.',
      })
    } finally {
      setReassigningId('')
    }
  }

  return (
    <section
      className="issues-panel gov-issues-panel"
      aria-labelledby="dept-issues-heading"
    >
      <div className="issues-panel-header">
        <div>
          <h2 id="dept-issues-heading">Assigned Issues</h2>
          <p>
            Issues currently routed to {currentDepartmentName} ({issues.length})
          </p>
        </div>
      </div>

      {feedback.message && (
        <div className="dept-feedback-wrap">
          <div
            className={
              feedback.type === 'error'
                ? 'form-error-banner'
                : 'triage-success-banner'
            }
            role={feedback.type === 'error' ? 'alert' : 'status'}
          >
            {feedback.type === 'error' ? (
              <AlertCircle size={16} aria-hidden="true" />
            ) : (
              <CheckCircle2 size={16} aria-hidden="true" />
            )}
            <span>{feedback.message}</span>
          </div>
        </div>
      )}

      {issues.length === 0 ? (
        <div className="issues-empty-state" role="status">
          <span className="empty-state-icon" aria-hidden="true">
            <Inbox size={26} />
          </span>
          <h3>No issues currently assigned</h3>
          <p>
            All issues for {currentDepartmentName} have been reassigned or none
            are currently in this queue.
          </p>
          <Link to="/government/issues" className="quick-action-btn">
            Browse All Municipal Issues
          </Link>
        </div>
      ) : (
        <>
          {/* Desktop & Tablet Table */}
          <div className="issues-table-wrap">
            <table className="issues-table gov-dept-issues-table">
              <thead>
                <tr>
                  <th scope="col">Tracking ID</th>
                  <th scope="col">Issue Title</th>
                  <th scope="col">Ward</th>
                  <th scope="col">Priority</th>
                  <th scope="col">Status</th>
                  <th scope="col">Submitted</th>
                  <th scope="col">Official</th>
                  <th scope="col">Reassign Dept</th>
                  <th scope="col" className="text-right">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody>
                {issues.map((issue) => {
                  const statusInfo = GOV_STATUS_META[issue.status] || {
                    label: issue.status,
                    className: 'status-reported',
                  }
                  const priorityInfo = GOV_PRIORITY_META[issue.priority] || {
                    label: issue.priority,
                    className: 'priority-medium',
                  }
                  const isBusy = reassigningId === issue.id

                  return (
                    <tr key={issue.id}>
                      <td>
                        <span className="tracking-id-chip">{issue.id}</span>
                      </td>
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
                      <td className="issue-location-cell">{issue.ward}</td>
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
                      <td className="issue-date-cell">{issue.submittedAt}</td>
                      <td className="gov-dept-cell">
                        {issue.assignedOfficial || 'Unassigned'}
                      </td>
                      <td>
                        <div className="dept-reassign-cell">
                          <label
                            htmlFor={`reassign-${issue.id}`}
                            className="sr-only"
                          >
                            Reassign department for {issue.id}
                          </label>
                          <select
                            id={`reassign-${issue.id}`}
                            className="dept-reassign-select"
                            value={issue.department}
                            disabled={Boolean(reassigningId)}
                            onChange={(e) =>
                              handleDepartmentChange(issue.id, e.target.value)
                            }
                          >
                            {GOVERNMENT_DEPARTMENTS.map((deptName) => (
                              <option key={deptName} value={deptName}>
                                {deptName}
                              </option>
                            ))}
                          </select>
                          {isBusy && (
                            <Loader2
                              size={14}
                              className="spin-icon"
                              aria-hidden="true"
                            />
                          )}
                        </div>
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
            {issues.map((issue) => {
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
                    <span>{issue.submittedAt}</span>
                    <span>{issue.assignedOfficial || 'Unassigned'}</span>
                  </div>

                  <div className="dept-mobile-reassign">
                    <label
                      htmlFor={`mobile-reassign-${issue.id}`}
                      className="gov-filter-label"
                    >
                      Reassign Department
                    </label>
                    <select
                      id={`mobile-reassign-${issue.id}`}
                      className="issue-category-select"
                      value={issue.department}
                      disabled={Boolean(reassigningId)}
                      onChange={(e) =>
                        handleDepartmentChange(issue.id, e.target.value)
                      }
                    >
                      {GOVERNMENT_DEPARTMENTS.map((deptName) => (
                        <option key={deptName} value={deptName}>
                          {deptName}
                        </option>
                      ))}
                    </select>
                  </div>

                  <Link
                    to={`/government/issues/${issue.id}`}
                    className="view-details-btn mobile-details-btn"
                  >
                    <Eye size={15} aria-hidden="true" />
                    <span>View Issue Details</span>
                  </Link>
                </article>
              )
            })}
          </div>
        </>
      )}
    </section>
  )
}
