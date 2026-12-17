/**
 * Government issue status labels and data-derived helpers.
 */

export const GOV_STATUS_META = {
  reported: {
    label: 'Reported',
    className: 'status-reported',
  },
  awaiting_review: {
    label: 'Awaiting Review',
    className: 'status-reported',
  },
  under_review: {
    label: 'Under Review',
    className: 'status-under-review',
  },
  assigned: {
    label: 'Assigned',
    className: 'status-in-progress',
  },
  in_progress: {
    label: 'In Progress',
    className: 'status-in-progress',
  },
  resolved: {
    label: 'Resolved',
    className: 'status-resolved',
  },
  rejected: {
    label: 'Rejected',
    className: 'status-rejected',
  },
  withdrawn: {
    label: 'Withdrawn',
    className: 'status-rejected',
  },
}

export const GOVERNMENT_DEPARTMENTS = []

export const GOVERNMENT_DEPARTMENT_CATALOG = []

export const GOV_PRIORITY_META = {
  critical: {
    label: 'Critical',
    className: 'priority-critical',
  },
  high: {
    label: 'High',
    className: 'priority-high',
  },
  medium: {
    label: 'Medium',
    className: 'priority-medium',
  },
  low: {
    label: 'Low',
    className: 'priority-low',
  },
}

export function getGovernmentKpiStats(issues = []) {
  const awaitingReview = issues.filter(
    (i) =>
      i.status === 'awaiting_review' ||
      i.status === 'reported' ||
      i.status === 'under_review'
  ).length
  const inProgress = issues.filter(
    (i) => i.status === 'in_progress' || i.status === 'assigned'
  ).length
  const resolved = issues.filter((i) => i.status === 'resolved').length
  const rejected = issues.filter((i) => i.status === 'rejected').length
  const withdrawn = issues.filter((i) => i.status === 'withdrawn').length
  const closedNonResolved = rejected + withdrawn

  const cards = [
    {
      id: 'total',
      label: 'Total Issues',
      value: issues.length,
      caption:
        closedNonResolved > 0
          ? `${issues.length - closedNonResolved} open/resolved · ${[
              rejected > 0 ? `${rejected} rejected` : '',
              withdrawn > 0 ? `${withdrawn} withdrawn` : '',
            ]
              .filter(Boolean)
              .join(' · ')}`
          : 'Across all municipality wards',
      tone: 'navy',
    },
    {
      id: 'awaiting_review',
      label: 'Awaiting Review',
      value: awaitingReview,
      caption: 'Pending triage & review',
      tone: 'amber',
    },
    {
      id: 'in_progress',
      label: 'In Progress',
      value: inProgress,
      caption: 'Assigned & active field work',
      tone: 'teal',
    },
    {
      id: 'resolved',
      label: 'Resolved',
      value: resolved,
      caption: 'Verified completions',
      tone: 'emerald',
    },
  ]

  if (rejected > 0) {
    cards.push({
      id: 'rejected',
      label: 'Rejected',
      value: rejected,
      caption: 'Closed outside scope',
      tone: 'muted',
    })
  }

  if (withdrawn > 0) {
    cards.push({
      id: 'withdrawn',
      label: 'Withdrawn',
      value: withdrawn,
      caption: 'Closed at citizen request',
      tone: 'muted',
    })
  }

  return cards
}

export function getWardDistribution(issues = []) {
  const countsMap = new Map()
  for (const issue of issues) {
    countsMap.set(issue.ward, (countsMap.get(issue.ward) || 0) + 1)
  }

  return Array.from(countsMap.entries())
    .map(([ward, count]) => ({ ward, count }))
    .sort((a, b) => b.count - a.count)
}

export function getDepartmentWorkload(issues = []) {
  const departments = [...new Set(issues.map((issue) => issue.department).filter(Boolean))]
  return departments.map((dept) => {
    const deptIssues = issues.filter((i) => i.department === dept)
    const total = deptIssues.length
    const resolved = deptIssues.filter((i) => i.status === 'resolved').length
    const rejected = deptIssues.filter((i) => i.status === 'rejected').length
    const withdrawn = deptIssues.filter((i) => i.status === 'withdrawn').length
    const active = total - resolved - rejected - withdrawn
    const resolutionRate = total > 0 ? Math.round((resolved / total) * 100) : 0

    return {
      department: dept,
      total,
      active,
      resolved,
      rejected,
      withdrawn,
      resolutionRate,
    }
  })
}

export function getAttentionIssues(issues = []) {
  const priorityRank = { critical: 0, high: 1, medium: 2, low: 3 }
  return issues
    .filter(
      (i) =>
        i.status !== 'resolved' &&
        i.status !== 'rejected' &&
        i.status !== 'withdrawn' &&
        (i.priority === 'critical' || i.priority === 'high' || i.overdue)
    )
    .sort(
      (a, b) =>
        (priorityRank[a.priority] ?? 9) - (priorityRank[b.priority] ?? 9)
    )
}

export const GOV_STATUS_FILTER_OPTIONS = [
  { value: 'awaiting_review', label: 'Awaiting Review' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'withdrawn', label: 'Withdrawn' },
]

const STATUS_GROUP_MAP = {
  awaiting_review: new Set(['awaiting_review', 'reported', 'under_review']),
  in_progress: new Set(['in_progress', 'assigned']),
  resolved: new Set(['resolved']),
  rejected: new Set(['rejected']),
  withdrawn: new Set(['withdrawn']),
}

function parseOfficialActivityTime(act) {
  if (typeof act?.createdAtMs === 'number' && Number.isFinite(act.createdAtMs)) {
    return act.createdAtMs
  }
  const raw = String(act?.timestamp || act?.date || '').trim()
  if (!raw) return null
  const normalized = raw.replace(/\s*·\s*/g, ' ')
  const parsed = Date.parse(normalized)
  return Number.isFinite(parsed) ? parsed : null
}

export function getRecentOfficialActivity(
  issues = [],
  limit = 6
) {
  const collected = []

  issues.forEach((issue, issueIdx) => {
    if (!Array.isArray(issue?.activities)) return
    issue.activities.forEach((act, actIdx) => {
      if (!act || typeof act !== 'object') return
      collected.push({
        id: act.id || `${issue.id}-act-${actIdx}`,
        trackingId: issue.id,
        action: act.eventType || act.action || 'Activity update',
        official: act.official || '',
        department: act.department || issue.department || '',
        detail: act.remarks ?? act.remark ?? '',
        timestamp: act.timestamp || act.date || '',
        _ts: parseOfficialActivityTime(act),
        _order: issueIdx * 1000 + actIdx,
      })
    })
  })

  collected.sort((a, b) => {
    if (a._ts !== null && b._ts !== null) {
      if (b._ts !== a._ts) return b._ts - a._ts
      return b._order - a._order
    }
    if (a._ts !== null) return -1
    if (b._ts !== null) return 1
    return a._order - b._order
  })

  return collected.slice(0, limit).map(({ _ts, _order, ...rest }) => rest)
}

const PRIORITY_RANK = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3,
}

export function getAllIssuesSummaryCards(issues = []) {
  const kpis = getGovernmentKpiStats(issues).filter(
    (c) => c.id !== 'rejected' && c.id !== 'withdrawn'
  )
  const highCriticalCount = issues.filter(
    (i) => i.priority === 'high' || i.priority === 'critical'
  ).length

  return [
    ...kpis,
    {
      id: 'high_critical',
      label: 'High / Critical Priority',
      value: highCriticalCount,
      caption: 'Urgent municipal attention',
      tone: 'danger',
    },
  ]
}

export function getGovernmentFilterOptions(issues = []) {
  const statuses = Array.from(new Set(issues.map((i) => i.status)))
  const priorities = Array.from(new Set(issues.map((i) => i.priority))).sort(
    (a, b) => (PRIORITY_RANK[a] ?? 9) - (PRIORITY_RANK[b] ?? 9)
  )
  const categories = Array.from(new Set(issues.map((i) => i.category))).sort()
  const wards = Array.from(new Set(issues.map((i) => i.ward))).sort()
  const departments = Array.from(
    new Set(issues.map((i) => i.department))
  ).sort()

  return { statuses, priorities, categories, wards, departments }
}

export function filterAndSortGovernmentIssues(
  issues = [],
  {
    searchQuery = '',
    status = 'all',
    priority = 'all',
    category = 'all',
    ward = 'all',
    department = 'all',
    sortBy = 'newest',
  } = {}
) {
  const query = searchQuery.trim().toLowerCase()

  const filtered = issues.filter((issue) => {
    const matchesSearch =
      !query ||
      issue.title.toLowerCase().includes(query) ||
      issue.id.toLowerCase().includes(query) ||
      (issue.description && issue.description.toLowerCase().includes(query))

    const matchesStatus =
      status === 'all' ||
      (STATUS_GROUP_MAP[status]
        ? STATUS_GROUP_MAP[status].has(issue.status)
        : issue.status === status)
    const matchesPriority = priority === 'all' || issue.priority === priority
    const matchesCategory = category === 'all' || issue.category === category
    const matchesWard = ward === 'all' || issue.ward === ward
    const matchesDepartment =
      department === 'all' || issue.department === department

    return (
      matchesSearch &&
      matchesStatus &&
      matchesPriority &&
      matchesCategory &&
      matchesWard &&
      matchesDepartment
    )
  })

  return [...filtered].sort((a, b) => {
    const dateA = Date.parse(a.submittedAt) || 0
    const dateB = Date.parse(b.submittedAt) || 0

    if (sortBy === 'oldest') {
      return dateA - dateB || a.id.localeCompare(b.id)
    }
    if (sortBy === 'highest_priority') {
      const rankDiff =
        (PRIORITY_RANK[a.priority] ?? 9) - (PRIORITY_RANK[b.priority] ?? 9)
      return rankDiff !== 0 ? rankDiff : dateB - dateA
    }
    if (sortBy === 'overdue_first') {
      const overdueDiff = Number(Boolean(b.overdue)) - Number(Boolean(a.overdue))
      if (overdueDiff !== 0) return overdueDiff
      const rankDiff =
        (PRIORITY_RANK[a.priority] ?? 9) - (PRIORITY_RANK[b.priority] ?? 9)
      return rankDiff !== 0 ? rankDiff : dateB - dateA
    }
    // Default: newest first
    return dateB - dateA || b.id.localeCompare(a.id)
  })
}

export function paginateItems(items, currentPage, pageSize) {
  const totalItems = items.length
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize))
  const safePage = Math.min(Math.max(1, currentPage), totalPages)
  const startIndex = (safePage - 1) * pageSize
  const endIndex = Math.min(startIndex + pageSize, totalItems)

  return {
    pageItems: items.slice(startIndex, endIndex),
    safePage,
    totalPages,
    totalItems,
    startItem: totalItems === 0 ? 0 : startIndex + 1,
    endItem: endIndex,
  }
}

export function getDepartmentById(departmentId) {
  const normalized = String(departmentId || '').trim().toLowerCase()
  return (
    GOVERNMENT_DEPARTMENT_CATALOG.find((d) => d.id === normalized) || null
  )
}

export function getDepartmentDirectoryStats(issues = []) {
  return GOVERNMENT_DEPARTMENT_CATALOG.map((dept) => {
    const deptIssues = issues.filter((i) => i.department === dept.name)
    const total = deptIssues.length
    const resolved = deptIssues.filter((i) => i.status === 'resolved').length
    const rejected = deptIssues.filter((i) => i.status === 'rejected').length
    const withdrawn = deptIssues.filter((i) => i.status === 'withdrawn').length
    const active = total - resolved - rejected - withdrawn
    const resolutionRate = total > 0 ? Math.round((resolved / total) * 100) : null

    return {
      ...dept,
      total,
      active,
      resolved,
      rejected,
      withdrawn,
      resolutionRate,
    }
  })
}

export function getDepartmentSummaryTotals(departmentStats = []) {
  return departmentStats.reduce(
    (acc, dept) => ({
      totalDepartments: acc.totalDepartments + 1,
      totalAssigned: acc.totalAssigned + dept.total,
      totalActive: acc.totalActive + dept.active,
      totalResolved: acc.totalResolved + dept.resolved,
    }),
    {
      totalDepartments: 0,
      totalAssigned: 0,
      totalActive: 0,
      totalResolved: 0,
    }
  )
}
