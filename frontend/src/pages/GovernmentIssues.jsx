import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  FileText,
  Clock,
  Activity,
  CheckCircle2,
  AlertOctagon,
  AlertTriangle,
  Building2,
  Search,
  SearchX,
  RotateCcw,
  Eye,
  X,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
} from 'lucide-react'
import { GovernmentLayout } from '../components/GovernmentLayout'
import {
  GOV_PRIORITY_META,
  GOV_STATUS_FILTER_OPTIONS,
  GOV_STATUS_META,
  MOCK_GOVERNMENT_OFFICIAL,
  MOCK_MUNICIPALITY,
  filterAndSortGovernmentIssues,
  getAllIssuesSummaryCards,
  getGovernmentFilterOptions,
  paginateItems,
} from '../data/governmentDashboardMock'
import { getGovernmentIssues } from '../services/governmentIssueService'
import { isDevPreviewActive } from '../utils/devPreview'
import { getGovernmentUser } from '../utils/sessionUser'

const SUMMARY_ICONS = {
  total: FileText,
  awaiting_review: Clock,
  in_progress: Activity,
  resolved: CheckCircle2,
  high_critical: AlertOctagon,
}

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'highest_priority', label: 'Highest Priority' },
  { value: 'overdue_first', label: 'Overdue First' },
]

const PAGE_SIZE_OPTIONS = [5, 10, 20]

export function GovernmentIssues() {
  const issues = getGovernmentIssues()
  const isDemo = import.meta.env.DEV && isDevPreviewActive('government')
  const sessionOfficial = getGovernmentUser()
  const activeOfficial = sessionOfficial.name
    ? { ...MOCK_GOVERNMENT_OFFICIAL, ...sessionOfficial }
    : MOCK_GOVERNMENT_OFFICIAL
  const [searchParams, setSearchParams] = useSearchParams()

  const validStatuses = useMemo(
    () => new Set(GOV_STATUS_FILTER_OPTIONS.map((opt) => opt.value)),
    []
  )

  const paramStatus = searchParams.get('status')
  const statusFilter =
    paramStatus && validStatuses.has(paramStatus) ? paramStatus : 'all'
  const priorityFilter = searchParams.get('priority') || 'all'
  const departmentFilter = searchParams.get('department') || 'all'

  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [wardFilter, setWardFilter] = useState('all')
  const [sortBy, setSortBy] = useState('newest')
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(5)

  const summaryCards = useMemo(
    () => getAllIssuesSummaryCards(issues),
    [issues]
  )

  const filterOptions = useMemo(
    () => getGovernmentFilterOptions(issues),
    [issues]
  )

  const filteredIssues = useMemo(
    () =>
      filterAndSortGovernmentIssues(issues, {
        searchQuery,
        status: statusFilter,
        priority: priorityFilter,
        category: categoryFilter,
        ward: wardFilter,
        department: departmentFilter,
        sortBy,
      }),
    [
      issues,
      searchQuery,
      statusFilter,
      priorityFilter,
      categoryFilter,
      wardFilter,
      departmentFilter,
      sortBy,
    ]
  )

  const {
    pageItems,
    safePage,
    totalPages,
    totalItems,
    startItem,
    endItem,
  } = useMemo(
    () => paginateItems(filteredIssues, currentPage, pageSize),
    [filteredIssues, currentPage, pageSize]
  )

  const activeFilterCount = [
    searchQuery.trim() !== '',
    statusFilter !== 'all',
    priorityFilter !== 'all',
    categoryFilter !== 'all',
    wardFilter !== 'all',
    departmentFilter !== 'all',
  ].filter(Boolean).length

  function handleFilterChange(setter, value, paramKey) {
    setCurrentPage(1)
    if (paramKey) {
      const next = new URLSearchParams(searchParams)
      if (!value || value === 'all') {
        next.delete(paramKey)
      } else {
        next.set(paramKey, value)
      }
      setSearchParams(next, { replace: true })
      return
    }
    if (setter) {
      setter(value)
    }
  }

  function handleSortChange(value) {
    setSortBy(value)
    setCurrentPage(1)
  }

  function handlePageSizeChange(nextSize) {
    setPageSize(Number(nextSize))
    setCurrentPage(1)
  }

  function handleClearAllFilters() {
    setSearchQuery('')
    setCategoryFilter('all')
    setWardFilter('all')
    setCurrentPage(1)
    if (searchParams.toString()) {
      setSearchParams({}, { replace: true })
    }
  }

  return (
    <GovernmentLayout official={activeOfficial}>
      <div className="dashboard-content">
        {/* Page Header */}
        <section
          className="welcome-banner gov-welcome-banner"
          aria-label="All Municipal Issues header"
        >
          <div>
            <div className="gov-context-row">
              <span className="welcome-eyebrow">MUNICIPAL ISSUE QUEUE</span>
              <span className="gov-scope-pill">
                <Building2 size={13} aria-hidden="true" />
                <span>{MOCK_MUNICIPALITY.name}</span>
              </span>
              {isDemo && (
                <span className="gov-demo-pill">Illustrative Demo Data</span>
              )}
            </div>
            <h1>All Municipal Issues</h1>
            <p>
              Monitor, review and manage civic reports across your
              municipality.
            </p>
          </div>
        </section>

        {/* Five Dynamic Summary Cards */}
        <section
          className="gov-summary-grid-5"
          aria-label="Municipal issue summary statistics"
        >
          {summaryCards.map((card) => {
            const Icon = SUMMARY_ICONS[card.id] || FileText
            return (
              <article
                key={card.id}
                className="stat-card gov-summary-card"
                tabIndex={0}
              >
                <div className="stat-card-header">
                  <span className="stat-label">{card.label}</span>
                  <span
                    className={`stat-icon-badge tone-${card.tone}`}
                    aria-hidden="true"
                  >
                    <Icon size={19} />
                  </span>
                </div>
                <strong className="stat-value">{card.value}</strong>
                <span className="stat-caption">{card.caption}</span>
              </article>
            )
          })}
        </section>

        {/* Search, Advanced Filters, Sorting & Table */}
        <section
          className="issues-panel gov-issues-panel"
          aria-labelledby="gov-all-issues-title"
        >
          <div className="issues-toolbar gov-issues-toolbar">
            <div className="issues-toolbar-top">
              <div>
                <h2 id="gov-all-issues-title">Municipal Issue Registry</h2>
                <p>
                  {totalItems === 0
                    ? '0 matching issues'
                    : `Showing ${startItem}–${endItem} of ${totalItems} matching issues`}
                </p>
              </div>

              <div className="gov-toolbar-actions">
                {activeFilterCount > 0 && (
                  <span className="gov-active-filter-chip">
                    <SlidersHorizontal size={13} aria-hidden="true" />
                    <span>
                      {activeFilterCount} active{' '}
                      {activeFilterCount === 1 ? 'filter' : 'filters'}
                    </span>
                  </span>
                )}

                {activeFilterCount > 0 && (
                  <button
                    type="button"
                    className="reset-filters-btn"
                    onClick={handleClearAllFilters}
                  >
                    <RotateCcw size={14} aria-hidden="true" />
                    <span>Clear all filters</span>
                  </button>
                )}
              </div>
            </div>

            {/* Search & Sort Row */}
            <div className="gov-search-sort-row">
              <div className="issue-search-box gov-search-box">
                <label htmlFor="gov-issue-search" className="sr-only">
                  Search by issue title, tracking ID, or description
                </label>
                <Search
                  size={16}
                  className="issue-search-icon"
                  aria-hidden="true"
                />
                <input
                  id="gov-issue-search"
                  type="text"
                  placeholder="Search by title, tracking ID (e.g. CL-3104), or description..."
                  value={searchQuery}
                  onChange={(e) =>
                    handleFilterChange(setSearchQuery, e.target.value)
                  }
                />
                {searchQuery && (
                  <button
                    type="button"
                    className="issue-search-clear"
                    onClick={() => handleFilterChange(setSearchQuery, '')}
                    aria-label="Clear search query"
                  >
                    <X size={14} aria-hidden="true" />
                  </button>
                )}
              </div>

              <div className="gov-sort-wrap">
                <label htmlFor="gov-sort-select" className="gov-filter-label">
                  Sort by
                </label>
                <select
                  id="gov-sort-select"
                  className="issue-category-select"
                  value={sortBy}
                  onChange={(e) => handleSortChange(e.target.value)}
                >
                  {SORT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Five Combined Filters */}
            <div className="gov-filters-grid">
              <div className="gov-filter-field">
                <label htmlFor="gov-filter-status" className="gov-filter-label">
                  Status
                </label>
                <select
                  id="gov-filter-status"
                  className="issue-category-select"
                  value={statusFilter}
                  onChange={(e) =>
                    handleFilterChange(null, e.target.value, 'status')
                  }
                >
                  <option value="all">All Statuses</option>
                  {GOV_STATUS_FILTER_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="gov-filter-field">
                <label
                  htmlFor="gov-filter-priority"
                  className="gov-filter-label"
                >
                  Priority
                </label>
                <select
                  id="gov-filter-priority"
                  className="issue-category-select"
                  value={priorityFilter}
                  onChange={(e) =>
                    handleFilterChange(null, e.target.value, 'priority')
                  }
                >
                  <option value="all">All Priorities</option>
                  {filterOptions.priorities.map((pr) => (
                    <option key={pr} value={pr}>
                      {GOV_PRIORITY_META[pr]?.label || pr}
                    </option>
                  ))}
                </select>
              </div>

              <div className="gov-filter-field">
                <label
                  htmlFor="gov-filter-category"
                  className="gov-filter-label"
                >
                  Category
                </label>
                <select
                  id="gov-filter-category"
                  className="issue-category-select"
                  value={categoryFilter}
                  onChange={(e) =>
                    handleFilterChange(setCategoryFilter, e.target.value)
                  }
                >
                  <option value="all">All Categories</option>
                  {filterOptions.categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="gov-filter-field">
                <label htmlFor="gov-filter-ward" className="gov-filter-label">
                  Ward
                </label>
                <select
                  id="gov-filter-ward"
                  className="issue-category-select"
                  value={wardFilter}
                  onChange={(e) =>
                    handleFilterChange(setWardFilter, e.target.value)
                  }
                >
                  <option value="all">All Wards</option>
                  {filterOptions.wards.map((ward) => (
                    <option key={ward} value={ward}>
                      {ward}
                    </option>
                  ))}
                </select>
              </div>

              <div className="gov-filter-field">
                <label htmlFor="gov-filter-dept" className="gov-filter-label">
                  Department
                </label>
                <select
                  id="gov-filter-dept"
                  className="issue-category-select"
                  value={departmentFilter}
                  onChange={(e) =>
                    handleFilterChange(null, e.target.value, 'department')
                  }
                >
                  <option value="all">All Departments</option>
                  {filterOptions.departments.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Empty State or Data View */}
          {pageItems.length === 0 ? (
            <div className="issues-empty-state" role="status">
              <span className="empty-state-icon" aria-hidden="true">
                <SearchX size={26} />
              </span>
              <h3>No matching municipal issues</h3>
              <p>
                No reports match your current search or filter criteria. Clear
                filters to view all municipality records.
              </p>
              <button
                type="button"
                className="empty-reset-btn"
                onClick={handleClearAllFilters}
              >
                Clear all filters
              </button>
            </div>
          ) : (
            <>
              {/* Desktop & Tablet Responsive Table */}
              <div className="issues-table-wrap">
                <table className="issues-table gov-all-issues-table">
                  <thead>
                    <tr>
                      <th scope="col">Issue Title</th>
                      <th scope="col">Tracking ID</th>
                      <th scope="col">Ward</th>
                      <th scope="col">Category</th>
                      <th scope="col">Department</th>
                      <th scope="col">Priority</th>
                      <th scope="col">Status</th>
                      <th scope="col">Reported Date</th>
                      <th scope="col" className="text-right">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {pageItems.map((issue) => {
                      const statusInfo = GOV_STATUS_META[issue.status] || {
                        label: issue.status,
                        className: 'status-reported',
                      }
                      const priorityInfo = GOV_PRIORITY_META[
                        issue.priority
                      ] || {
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
                          <td className="gov-dept-cell">{issue.department}</td>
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
                          <td className="issue-date-cell">
                            {issue.submittedAt}
                          </td>
                          <td className="text-right">
                            <Link
                              to={`/government/issues/${issue.id}`}
                              className="view-details-btn"
                              aria-label={`View details for ${issue.id}`}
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

              {/* Mobile Card Layout */}
              <div className="issues-mobile-list">
                {pageItems.map((issue) => {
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
                        <span>{issue.submittedAt}</span>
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
                        <span>View Details</span>
                      </Link>
                    </article>
                  )
                })}
              </div>

              {/* Pagination Bar */}
              <div
                className="gov-pagination-bar"
                role="navigation"
                aria-label="Issues pagination"
              >
                <div className="gov-page-size-wrap">
                  <label htmlFor="gov-page-size" className="gov-filter-label">
                    Rows per page
                  </label>
                  <select
                    id="gov-page-size"
                    className="issue-category-select gov-page-size-select"
                    value={pageSize}
                    onChange={(e) => handlePageSizeChange(e.target.value)}
                  >
                    {PAGE_SIZE_OPTIONS.map((size) => (
                      <option key={size} value={size}>
                        {size}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="gov-pagination-controls">
                  <span className="gov-page-indicator">
                    Page <strong>{safePage}</strong> of{' '}
                    <strong>{totalPages}</strong> ({totalItems} total)
                  </span>

                  <div className="gov-page-buttons">
                    <button
                      type="button"
                      className="gov-page-btn"
                      onClick={() => setCurrentPage(safePage - 1)}
                      disabled={safePage <= 1}
                      aria-label="Previous page"
                    >
                      <ChevronLeft size={16} aria-hidden="true" />
                      <span>Previous</span>
                    </button>
                    <button
                      type="button"
                      className="gov-page-btn"
                      onClick={() => setCurrentPage(safePage + 1)}
                      disabled={safePage >= totalPages}
                      aria-label="Next page"
                    >
                      <span>Next</span>
                      <ChevronRight size={16} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}
        </section>
      </div>
    </GovernmentLayout>
  )
}
