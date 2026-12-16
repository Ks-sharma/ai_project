import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import {
  FileText,
  Clock,
  Activity,
  CheckCircle2,
  PlusCircle,
  Search,
  SearchX,
  Inbox,
  Eye,
  MapPin,
  Calendar,
  X,
  RotateCcw,
  Copy,
  Check,
} from 'lucide-react'
import { MainLayout } from '../components/MainLayout'
import { getCitizenUser } from '../utils/sessionUser'
import {
  getIssueSummaryCounts,
  ISSUE_CATEGORIES,
  ISSUE_STATUS_META,
} from '../data/myIssuesMock'
import { useCitizenIssues } from '../hooks/useCitizenIssues'

const VALID_STATUSES = new Set([
  'all',
  'reported',
  'in_progress',
  'resolved',
  'rejected',
  'withdrawn',
])

export function MyIssues() {
  const citizenUser = getCitizenUser()
  const { issues, isLoading, error, reload } = useCitizenIssues()
  const categoryOptions = useMemo(
    () =>
      Array.from(
        new Set([...ISSUE_CATEGORIES, ...issues.map((issue) => issue.category)])
      ),
    [issues]
  )
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()

  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [copiedId, setCopiedId] = useState('')
  const copyTimerRef = useRef(null)

  const paramStatus = searchParams.get('status')
  const statusFilter = VALID_STATUSES.has(paramStatus) ? paramStatus : 'all'

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current)
      }
    }
  }, [])

  const summaryCounts = useMemo(
    () => getIssueSummaryCounts(issues),
    [issues]
  )

  const statusFilterOptions = useMemo(
    () => [
      { value: 'all', label: 'All', count: summaryCounts.total },
      { value: 'reported', label: 'Reported', count: summaryCounts.reported },
      {
        value: 'in_progress',
        label: 'In Progress',
        count: summaryCounts.inProgress,
      },
      { value: 'resolved', label: 'Resolved', count: summaryCounts.resolved },
      { value: 'rejected', label: 'Rejected', count: summaryCounts.rejected },
      { value: 'withdrawn', label: 'Withdrawn', count: summaryCounts.withdrawn },
    ],
    [summaryCounts]
  )

  const filteredIssues = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()

    return issues.filter((issue) => {
      const matchesQuery =
        !query ||
        issue.title.toLowerCase().includes(query) ||
        issue.id.toLowerCase().includes(query)

      const matchesStatus =
        statusFilter === 'all' ||
        issue.status === statusFilter ||
        (statusFilter === 'reported' &&
          (issue.status === 'awaiting_review' ||
            issue.status === 'under_review')) ||
        (statusFilter === 'in_progress' && issue.status === 'assigned')

      const matchesCategory =
        categoryFilter === 'all' || issue.category === categoryFilter

      return matchesQuery && matchesStatus && matchesCategory
    })
  }, [issues, searchQuery, statusFilter, categoryFilter])

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    statusFilter !== 'all' ||
    categoryFilter !== 'all'

  function handleStatusSelect(nextStatus) {
    if (nextStatus === 'all') {
      setSearchParams({}, { replace: true })
    } else {
      setSearchParams({ status: nextStatus }, { replace: true })
    }
  }

  function handleResetFilters() {
    setSearchQuery('')
    setCategoryFilter('all')
    setSearchParams({}, { replace: true })
  }

  async function handleCopyTrackingId(event, trackingId) {
    event.stopPropagation()
    try {
      await navigator.clipboard.writeText(trackingId)
      setCopiedId(trackingId)
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current)
      }
      copyTimerRef.current = setTimeout(() => {
        setCopiedId('')
      }, 2000)
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  }

  function handleRowKeyDown(event, issueId) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      navigate(`/issues/${issueId}`)
    }
  }

  return (
    <MainLayout user={citizenUser}>
      <div className="dashboard-content">
        {/* Live region for clipboard copy feedback */}
        <span className="sr-only" aria-live="polite">
          {copiedId ? `Tracking ID ${copiedId} copied to clipboard.` : ''}
        </span>

        {/* Page Heading & Prominent Action */}
        <section className="welcome-banner" aria-label="My Issues header">
          <div>
            <span className="welcome-eyebrow">CITIZEN REPORTS</span>
            <h1>My Issues</h1>
            <p>
              Track, filter, and review all civic issues you have submitted.
            </p>
          </div>

          <Link to="/report" className="quick-action-btn">
            <PlusCircle size={18} aria-hidden="true" />
            <span>Report an Issue</span>
          </Link>
        </section>

        {/* Summary Counts */}
        <section className="stats-grid" aria-label="Issue summary counts">
          <article className="stat-card">
            <div className="stat-card-header">
              <span className="stat-label">Total</span>
              <span className="stat-icon-badge tone-navy" aria-hidden="true">
                <FileText size={19} />
              </span>
            </div>
            <strong className="stat-value">{summaryCounts.total}</strong>
            <span className="stat-caption">All submitted reports</span>
          </article>

          <article className="stat-card">
            <div className="stat-card-header">
              <span className="stat-label">Reported</span>
              <span className="stat-icon-badge tone-amber" aria-hidden="true">
                <Clock size={19} />
              </span>
            </div>
            <strong className="stat-value">{summaryCounts.reported}</strong>
            <span className="stat-caption">Awaiting team assignment</span>
          </article>

          <article className="stat-card">
            <div className="stat-card-header">
              <span className="stat-label">In Progress</span>
              <span className="stat-icon-badge tone-teal" aria-hidden="true">
                <Activity size={19} />
              </span>
            </div>
            <strong className="stat-value">{summaryCounts.inProgress}</strong>
            <span className="stat-caption">Currently being addressed</span>
          </article>

          <article className="stat-card">
            <div className="stat-card-header">
              <span className="stat-label">Resolved</span>
              <span
                className="stat-icon-badge tone-emerald"
                aria-hidden="true"
              >
                <CheckCircle2 size={19} />
              </span>
            </div>
            <strong className="stat-value">{summaryCounts.resolved}</strong>
            <span className="stat-caption">Completed resolutions</span>
          </article>
        </section>

        {/* Search, Filters & Issue List */}
        <section className="issues-panel" aria-labelledby="my-issues-list-title">
          <div className="issues-toolbar">
            <div className="issues-toolbar-top">
              <div>
                <h2 id="my-issues-list-title">Submitted Issues</h2>
                <p>
                  Showing {filteredIssues.length} of {issues.length} reports
                </p>
              </div>

              <div className="issues-controls-row">
                <div className="issue-search-box">
                  <label htmlFor="issue-search" className="sr-only">
                    Search by issue title or tracking ID
                  </label>
                  <Search
                    size={16}
                    className="issue-search-icon"
                    aria-hidden="true"
                  />
                  <input
                    id="issue-search"
                    type="text"
                    placeholder="Search by title or ID (e.g. CL-2048)"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      className="issue-search-clear"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search"
                    >
                      <X size={14} aria-hidden="true" />
                    </button>
                  )}
                </div>

                <div className="issue-category-wrap">
                  <label htmlFor="category-filter" className="sr-only">
                    Filter by category
                  </label>
                  <select
                    id="category-filter"
                    className="issue-category-select"
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                  >
                    <option value="all">All Categories</option>
                    {categoryOptions.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="issues-filter-bar">
              <div
                className="status-filter-group"
                role="group"
                aria-label="Filter by status"
              >
                {statusFilterOptions.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    className={`status-filter-pill ${
                      statusFilter === option.value ? 'active' : ''
                    }`}
                    onClick={() => handleStatusSelect(option.value)}
                    aria-pressed={statusFilter === option.value}
                  >
                    <span>{option.label}</span>
                    <span className="pill-count">{option.count}</span>
                  </button>
                ))}
              </div>

              {hasActiveFilters && (
                <button
                  type="button"
                  className="reset-filters-btn"
                  onClick={handleResetFilters}
                >
                  <RotateCcw size={14} aria-hidden="true" />
                  <span>Reset filters</span>
                </button>
              )}
            </div>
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
          ) : issues.length === 0 ? (
            <div className="issues-empty-state" role="status">
              <span className="empty-state-icon" aria-hidden="true">
                <Inbox size={26} />
              </span>
              <h3>You haven&apos;t reported any civic issues yet</h3>
              <p>
                Submit your first report to track municipal progress and receive
                status updates.
              </p>
              <Link to="/report" className="quick-action-btn">
                <PlusCircle size={17} aria-hidden="true" />
                <span>Report an Issue</span>
              </Link>
            </div>
          ) : filteredIssues.length === 0 ? (
            <div className="issues-empty-state" role="status">
              <span className="empty-state-icon" aria-hidden="true">
                <SearchX size={26} />
              </span>
              <h3>No matching issues found</h3>
              <p>
                No submitted issues match your current search or filter
                selection.
              </p>
              <button
                type="button"
                className="empty-reset-btn"
                onClick={handleResetFilters}
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <>
              {/* Desktop & Tablet Table */}
              <div className="issues-table-wrap">
                <table className="issues-table">
                  <thead>
                    <tr>
                      <th scope="col">Issue Title</th>
                      <th scope="col">Tracking ID</th>
                      <th scope="col">Category</th>
                      <th scope="col">Location</th>
                      <th scope="col">Date Submitted</th>
                      <th scope="col">Status</th>
                      <th scope="col" className="text-right">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredIssues.map((issue) => {
                      const statusInfo = ISSUE_STATUS_META[issue.status] || {
                        label: issue.status,
                        className: 'status-reported',
                      }
                      const isCopied = copiedId === issue.id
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
                            <span className="issue-title-text">
                              {issue.title}
                            </span>
                          </td>
                          <td>
                            <div className="tracking-id-group">
                              <span className="tracking-id-chip">
                                {issue.id}
                              </span>
                              <button
                                type="button"
                                className={`copy-id-btn ${
                                  isCopied ? 'copied' : ''
                                }`}
                                onClick={(e) =>
                                  handleCopyTrackingId(e, issue.id)
                                }
                                aria-label={`Copy tracking ID ${issue.id}`}
                                title="Copy tracking ID"
                              >
                                {isCopied ? (
                                  <Check size={13} aria-hidden="true" />
                                ) : (
                                  <Copy size={13} aria-hidden="true" />
                                )}
                              </button>
                            </div>
                          </td>
                          <td>
                            <span className="category-pill">
                              {issue.category}
                            </span>
                          </td>
                          <td className="issue-location-cell">
                            {issue.location}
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
                {filteredIssues.map((issue) => {
                  const statusInfo = ISSUE_STATUS_META[issue.status] || {
                    label: issue.status,
                    className: 'status-reported',
                  }
                  const isCopied = copiedId === issue.id
                  return (
                    <article key={issue.id} className="issue-mobile-card">
                      <div className="issue-mobile-top">
                        <div className="tracking-id-group">
                          <span className="tracking-id-chip">{issue.id}</span>
                          <button
                            type="button"
                            className={`copy-id-btn ${
                              isCopied ? 'copied' : ''
                            }`}
                            onClick={(e) => handleCopyTrackingId(e, issue.id)}
                            aria-label={`Copy tracking ID ${issue.id}`}
                          >
                            {isCopied ? (
                              <Check size={13} aria-hidden="true" />
                            ) : (
                              <Copy size={13} aria-hidden="true" />
                            )}
                            <span>{isCopied ? 'Copied' : 'Copy'}</span>
                          </button>
                        </div>
                        <span className={`status-badge ${statusInfo.className}`}>
                          {statusInfo.label}
                        </span>
                      </div>
                      <h3>{issue.title}</h3>
                      <div>
                        <span className="category-pill">{issue.category}</span>
                      </div>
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
