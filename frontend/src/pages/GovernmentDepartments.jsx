import { useMemo, useState } from 'react'
import { Search, SearchX, ShieldAlert, X, RotateCcw } from 'lucide-react'
import { GovernmentLayout } from '../components/GovernmentLayout'
import { DepartmentSummaryCards } from '../components/government/departments/DepartmentSummaryCards'
import { DepartmentCard } from '../components/government/departments/DepartmentCard'
import {
  getDepartmentDirectoryStats,
  getDepartmentSummaryTotals,
} from '../data/governmentDashboardMock'
import { getGovernmentIssues } from '../services/governmentIssueService'

const WORKLOAD_FILTERS = [
  { value: 'all', label: 'All Departments' },
  { value: 'has_active', label: 'Has Active Issues' },
  { value: 'high_workload', label: 'High Workload (3+)' },
]

export function GovernmentDepartments() {
  const issues = getGovernmentIssues()

  const [searchQuery, setSearchQuery] = useState('')
  const [workloadFilter, setWorkloadFilter] = useState('all')

  const departmentStats = useMemo(
    () => getDepartmentDirectoryStats(issues),
    [issues]
  )

  const summaryTotals = useMemo(
    () => getDepartmentSummaryTotals(departmentStats),
    [departmentStats]
  )

  const filteredDepartments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return departmentStats.filter((dept) => {
      const matchesSearch =
        !q ||
        dept.name.toLowerCase().includes(q) ||
        dept.description.toLowerCase().includes(q)

      const matchesWorkload =
        workloadFilter === 'all' ||
        (workloadFilter === 'has_active' && dept.active > 0) ||
        (workloadFilter === 'high_workload' && dept.total >= 3)

      return matchesSearch && matchesWorkload
    })
  }, [departmentStats, searchQuery, workloadFilter])

  const hasFilters = searchQuery.trim() !== '' || workloadFilter !== 'all'

  return (
    <GovernmentLayout>
      <div className="dashboard-content">
        {/* Header */}
        <section
          className="welcome-banner gov-welcome-banner"
          aria-label="Municipal Departments header"
        >
          <div>
            <div className="gov-context-row">
              <span className="welcome-eyebrow">SERVICE UNITS</span>
            </div>
            <h1>Municipal Departments</h1>
            <p>
              Overview of municipal service departments, civic responsibilities,
              and current issue workloads.
            </p>
          </div>
        </section>

        {/* Governance Notice (No create/delete controls for government officials) */}
        <div className="dept-governance-note" role="note">
          <ShieldAlert size={16} aria-hidden="true" />
          <span>
            Department structure is centrally managed by municipal
            administrators.
          </span>
        </div>

        {/* Summary Cards */}
        <DepartmentSummaryCards totals={summaryTotals} />

        {/* Search & Workload Filter */}
        <section
          className="gov-panel dept-toolbar-panel"
          aria-label="Department filters"
        >
          <div className="gov-search-sort-row">
            <div className="issue-search-box gov-search-box">
              <label htmlFor="dept-search" className="sr-only">
                Search departments by name
              </label>
              <Search
                size={16}
                className="issue-search-icon"
                aria-hidden="true"
              />
              <input
                id="dept-search"
                type="text"
                placeholder="Search departments by name or responsibility..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button
                  type="button"
                  className="issue-search-clear"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear department search"
                >
                  <X size={14} aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="gov-sort-wrap">
              <label htmlFor="dept-workload-filter" className="gov-filter-label">
                Workload
              </label>
              <select
                id="dept-workload-filter"
                className="issue-category-select"
                value={workloadFilter}
                onChange={(e) => setWorkloadFilter(e.target.value)}
              >
                {WORKLOAD_FILTERS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {hasFilters && (
              <button
                type="button"
                className="reset-filters-btn"
                onClick={() => {
                  setSearchQuery('')
                  setWorkloadFilter('all')
                }}
              >
                <RotateCcw size={14} aria-hidden="true" />
                <span>Clear filters</span>
              </button>
            )}
          </div>
        </section>

        {/* Department Directory Grid */}
        {filteredDepartments.length === 0 ? (
          <section className="gov-panel issues-empty-state" role="status">
            <span className="empty-state-icon" aria-hidden="true">
              <SearchX size={26} />
            </span>
            <h3>No matching departments</h3>
            <p>
              No municipal departments match your current search or workload
              filter.
            </p>
            <button
              type="button"
              className="empty-reset-btn"
              onClick={() => {
                setSearchQuery('')
                setWorkloadFilter('all')
              }}
            >
              Clear Filters
            </button>
          </section>
        ) : (
          <section
            className="dept-directory-grid"
            aria-label="Municipal department directory"
          >
            {filteredDepartments.map((dept) => (
              <DepartmentCard key={dept.id} department={dept} />
            ))}
          </section>
        )}
      </div>
    </GovernmentLayout>
  )
}
