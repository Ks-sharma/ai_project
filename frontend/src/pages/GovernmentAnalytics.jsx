import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Building2,
  RotateCcw,
  SearchX,
  SlidersHorizontal,
  ArrowRight,
  X,
} from 'lucide-react'
import { GovernmentLayout } from '../components/GovernmentLayout'
import { AnalyticsKpiGrid } from '../components/government/analytics/AnalyticsKpiGrid'
import { IssueTrendChart } from '../components/government/analytics/IssueTrendChart'
import { WardAnalyticsChart } from '../components/government/analytics/WardAnalyticsChart'
import { DepartmentPerformance } from '../components/government/analytics/DepartmentPerformance'
import { CategoryDistributionChart } from '../components/government/analytics/CategoryDistributionChart'
import { PriorityAndEfficiencySection } from '../components/government/analytics/PriorityAndEfficiencySection'
import {
  GOV_PRIORITY_META,
  MOCK_GOVERNMENT_OFFICIAL,
  MOCK_MUNICIPALITY,
} from '../data/governmentDashboardMock'
import { getDemoGovernmentIssues } from '../services/governmentIssueService'
import { isDevPreviewActive } from '../utils/devPreview'
import {
  computeAnalyticsKpis,
  computeCategoryDistribution,
  computeDepartmentAnalytics,
  computeIssueTrendSeries,
  computeOverdueSummary,
  computePriorityDistribution,
  computeResolutionEfficiency,
  computeWardAnalytics,
  filterAnalyticsIssues,
  getAnalyticsFilterOptions,
} from '../utils/governmentAnalytics'

const DATE_RANGE_OPTIONS = [
  { value: 'all', label: 'All Time' },
  { value: '7d', label: 'Last 7 Days' },
  { value: '30d', label: 'Last 30 Days' },
  { value: '90d', label: 'Last 90 Days' },
  { value: 'this_year', label: 'This Year' },
]

export function GovernmentAnalytics() {
  const allIssues = getDemoGovernmentIssues()
  const isDemo = import.meta.env.DEV && isDevPreviewActive('government')

  const [dateRange, setDateRange] = useState('all')
  const [wardFilter, setWardFilter] = useState('all')
  const [departmentFilter, setDepartmentFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [priorityFilter, setPriorityFilter] = useState('all')

  const filterOptions = useMemo(
    () => getAnalyticsFilterOptions(allIssues),
    [allIssues]
  )

  const filteredIssues = useMemo(
    () =>
      filterAnalyticsIssues(allIssues, {
        dateRange,
        ward: wardFilter,
        department: departmentFilter,
        category: categoryFilter,
        priority: priorityFilter,
      }),
    [
      allIssues,
      dateRange,
      wardFilter,
      departmentFilter,
      categoryFilter,
      priorityFilter,
    ]
  )

  const kpis = useMemo(
    () => computeAnalyticsKpis(filteredIssues),
    [filteredIssues]
  )

  const trendData = useMemo(
    () => computeIssueTrendSeries(filteredIssues, dateRange),
    [filteredIssues, dateRange]
  )

  const wardData = useMemo(
    () => computeWardAnalytics(filteredIssues),
    [filteredIssues]
  )

  const departmentData = useMemo(
    () => computeDepartmentAnalytics(filteredIssues),
    [filteredIssues]
  )

  const categoryData = useMemo(
    () => computeCategoryDistribution(filteredIssues),
    [filteredIssues]
  )

  const priorityData = useMemo(
    () => computePriorityDistribution(filteredIssues),
    [filteredIssues]
  )

  const resolutionEfficiency = useMemo(
    () => computeResolutionEfficiency(filteredIssues),
    [filteredIssues]
  )

  const overdueSummary = useMemo(
    () => computeOverdueSummary(filteredIssues),
    [filteredIssues]
  )

  const activeFilters = [
    dateRange !== 'all'
      ? {
          key: 'dateRange',
          label: `Date: ${
            DATE_RANGE_OPTIONS.find((o) => o.value === dateRange)?.label ||
            dateRange
          }`,
          onClear: () => setDateRange('all'),
        }
      : null,
    wardFilter !== 'all'
      ? {
          key: 'ward',
          label: `Ward: ${wardFilter}`,
          onClear: () => setWardFilter('all'),
        }
      : null,
    departmentFilter !== 'all'
      ? {
          key: 'department',
          label: `Department: ${departmentFilter}`,
          onClear: () => setDepartmentFilter('all'),
        }
      : null,
    categoryFilter !== 'all'
      ? {
          key: 'category',
          label: `Category: ${categoryFilter}`,
          onClear: () => setCategoryFilter('all'),
        }
      : null,
    priorityFilter !== 'all'
      ? {
          key: 'priority',
          label: `Priority: ${
            GOV_PRIORITY_META[priorityFilter]?.label || priorityFilter
          }`,
          onClear: () => setPriorityFilter('all'),
        }
      : null,
  ].filter(Boolean)

  const activeFilterCount = activeFilters.length

  function handleClearFilters() {
    setDateRange('all')
    setWardFilter('all')
    setDepartmentFilter('all')
    setCategoryFilter('all')
    setPriorityFilter('all')
  }

  return (
    <GovernmentLayout official={MOCK_GOVERNMENT_OFFICIAL}>
      <div className="dashboard-content">
        {/* Page Heading */}
        <section
          className="welcome-banner gov-welcome-banner"
          aria-label="Municipal Analytics header"
        >
          <div>
            <div className="gov-context-row">
              <span className="welcome-eyebrow">MUNICIPAL INTELLIGENCE</span>
              <span className="gov-scope-pill">
                <Building2 size={13} aria-hidden="true" />
                <span>{MOCK_MUNICIPALITY.name}</span>
              </span>
              {isDemo && (
                <span className="gov-demo-pill">
                  Illustrative Demo Analytics
                </span>
              )}
            </div>
            <h1>Municipal Analytics</h1>
            <p>
              Understand civic issue trends, ward-level activity and municipal
              service delivery performance.
            </p>
          </div>

          <Link to="/government/issues" className="quick-action-btn">
            <span>Inspect All Issues</span>
            <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </section>

        {/* Functional Filter Toolbar */}
        <section
          className="gov-panel analytics-filter-panel"
          aria-label="Analytics filters"
        >
          <div className="analytics-filter-header">
            <div className="analytics-filter-title">
              <SlidersHorizontal size={16} aria-hidden="true" />
              <span>Filter Analytics</span>
              {activeFilterCount > 0 && (
                <span className="gov-active-filter-chip">
                  {activeFilterCount} active
                </span>
              )}
            </div>

            {activeFilterCount > 0 && (
              <button
                type="button"
                className="reset-filters-btn"
                onClick={handleClearFilters}
              >
                <RotateCcw size={14} aria-hidden="true" />
                <span>Clear All Filters</span>
              </button>
            )}
          </div>

          <div className="gov-filters-grid">
            <div className="gov-filter-field">
              <label htmlFor="analytics-date-range" className="gov-filter-label">
                Date Range
              </label>
              <select
                id="analytics-date-range"
                className="issue-category-select"
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
              >
                {DATE_RANGE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="gov-filter-field">
              <label htmlFor="analytics-ward" className="gov-filter-label">
                Ward
              </label>
              <select
                id="analytics-ward"
                className="issue-category-select"
                value={wardFilter}
                onChange={(e) => setWardFilter(e.target.value)}
              >
                <option value="all">All Wards</option>
                {filterOptions.wards.map((w) => (
                  <option key={w} value={w}>
                    {w}
                  </option>
                ))}
              </select>
            </div>

            <div className="gov-filter-field">
              <label htmlFor="analytics-dept" className="gov-filter-label">
                Department
              </label>
              <select
                id="analytics-dept"
                className="issue-category-select"
                value={departmentFilter}
                onChange={(e) => setDepartmentFilter(e.target.value)}
              >
                <option value="all">All Departments</option>
                {filterOptions.departments.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div className="gov-filter-field">
              <label htmlFor="analytics-category" className="gov-filter-label">
                Category
              </label>
              <select
                id="analytics-category"
                className="issue-category-select"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="all">All Categories</option>
                {filterOptions.categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="gov-filter-field">
              <label htmlFor="analytics-priority" className="gov-filter-label">
                Priority
              </label>
              <select
                id="analytics-priority"
                className="issue-category-select"
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
              >
                <option value="all">All Priorities</option>
                {Object.entries(GOV_PRIORITY_META).map(([key, meta]) => (
                  <option key={key} value={key}>
                    {meta.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {activeFilters.length > 0 && (
            <div
              className="analytics-active-chips"
              aria-label="Active filters"
            >
              {activeFilters.map((f) => (
                <button
                  key={f.key}
                  type="button"
                  className="analytics-active-chip"
                  onClick={f.onClear}
                  aria-label={`Remove filter ${f.label}`}
                >
                  <span>{f.label}</span>
                  <X size={13} aria-hidden="true" />
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Six KPI Overview Cards */}
        <AnalyticsKpiGrid kpis={kpis} />

        {/* Empty State when filters match 0 records */}
        {filteredIssues.length === 0 ? (
          <section className="gov-panel issues-empty-state" role="status">
            <span className="empty-state-icon" aria-hidden="true">
              <SearchX size={26} />
            </span>
            <h3>No issues match the selected filters</h3>
            <p>
              Adjust the date range, ward, department, category, or priority
              filters to inspect municipal analytics.
            </p>
            <button
              type="button"
              className="empty-reset-btn"
              onClick={handleClearFilters}
            >
              Clear Filters
            </button>
          </section>
        ) : (
          <>
            {/* Issue Trends */}
            <IssueTrendChart trendData={trendData} />

            {/* Ward Analytics + Category Distribution */}
            <div className="analytics-two-col">
              <WardAnalyticsChart
                wardData={wardData}
                selectedWard={wardFilter}
                onSelectWard={setWardFilter}
              />
              <CategoryDistributionChart
                categoryData={categoryData}
                selectedCategory={categoryFilter}
                onSelectCategory={setCategoryFilter}
              />
            </div>

            {/* Department Performance */}
            <DepartmentPerformance
              departmentData={departmentData}
              selectedDepartment={departmentFilter}
              onSelectDepartment={setDepartmentFilter}
            />

            {/* Priority Overview, Resolution Efficiency & Overdue/SLA */}
            <PriorityAndEfficiencySection
              priorityData={priorityData}
              totalIssues={filteredIssues.length}
              selectedPriority={priorityFilter}
              onSelectPriority={setPriorityFilter}
              resolutionEfficiency={resolutionEfficiency}
              overdueSummary={overdueSummary}
            />
          </>
        )}
      </div>
    </GovernmentLayout>
  )
}
