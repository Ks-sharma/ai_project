/**
 * Pure analytics calculation helpers for the Government Municipal Analytics module.
 *
 * All metrics are derived from the shared government issue dataset
 * (`getDemoGovernmentIssues()`). Missing timestamps or policy targets are never
 * fabricated; unavailable metrics return null so the UI can show honest empty states.
 */

const PRIORITY_ORDER = ['critical', 'high', 'medium', 'low']

export function parseIssueDate(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') return null
  const cleanPart = dateStr.split('·')[0].trim()
  const timestamp = Date.parse(cleanPart)
  return Number.isFinite(timestamp) ? new Date(timestamp) : null
}

export function getResolvedDateForIssue(issue) {
  if (!issue || issue.status !== 'resolved') return null

  if (issue.resolvedAt) {
    return parseIssueDate(issue.resolvedAt)
  }

  if (Array.isArray(issue.activities)) {
    const resolvedAct = issue.activities.find((a) =>
      (a.eventType || '').toLowerCase().includes('resolv')
    )
    if (resolvedAct?.timestamp) {
      return parseIssueDate(resolvedAct.timestamp)
    }
  }

  if (issue.lastUpdatedAt) {
    return parseIssueDate(issue.lastUpdatedAt)
  }

  return null
}

export function getAnalyticsFilterOptions(issues = []) {
  const wards = Array.from(
    new Set(issues.map((i) => i.ward || 'Unknown Ward'))
  ).sort()
  const departments = Array.from(
    new Set(
      issues
        .map((i) => i.department)
        .filter((d) => d && !d.toLowerCase().includes('unassigned'))
    )
  ).sort()
  const categories = Array.from(
    new Set(issues.map((i) => i.category || 'Uncategorized'))
  ).sort()

  return { wards, departments, categories }
}

export function filterAnalyticsIssues(
  issues = [],
  {
    dateRange = 'all',
    ward = 'all',
    department = 'all',
    category = 'all',
    priority = 'all',
  } = {}
) {
  const now = new Date()
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  ).getTime()

  return issues.filter((issue) => {
    if (ward !== 'all' && (issue.ward || 'Unknown Ward') !== ward) {
      return false
    }
    if (
      department !== 'all' &&
      (issue.department || 'Unassigned') !== department
    ) {
      return false
    }
    if (
      category !== 'all' &&
      (issue.category || 'Uncategorized') !== category
    ) {
      return false
    }
    if (priority !== 'all' && (issue.priority || 'unknown') !== priority) {
      return false
    }

    if (dateRange !== 'all') {
      const submittedDate = parseIssueDate(issue.submittedAt)
      if (!submittedDate) return false
      const submittedTime = submittedDate.getTime()

      if (dateRange === 'this_year') {
        if (submittedDate.getFullYear() !== now.getFullYear()) return false
      } else {
        const daysMap = { '7d': 7, '30d': 30, '90d': 90 }
        const days = daysMap[dateRange]
        if (days) {
          const cutoff = startOfToday - days * 24 * 60 * 60 * 1000
          if (submittedTime < cutoff) return false
        }
      }
    }

    return true
  })
}

export function computeAnalyticsKpis(issues = []) {
  let awaitingReview = 0
  let inProgress = 0
  let resolved = 0
  let rejected = 0
  let withdrawn = 0
  let highCritical = 0
  let overdue = 0

  for (const issue of issues) {
    if (
      issue.status === 'awaiting_review' ||
      issue.status === 'reported' ||
      issue.status === 'under_review'
    ) {
      awaitingReview += 1
    } else if (
      issue.status === 'in_progress' ||
      issue.status === 'assigned'
    ) {
      inProgress += 1
    } else if (issue.status === 'resolved') {
      resolved += 1
    } else if (issue.status === 'rejected') {
      rejected += 1
    } else if (issue.status === 'withdrawn') {
      withdrawn += 1
    }

    if (issue.priority === 'high' || issue.priority === 'critical') {
      highCritical += 1
    }

    if (
      issue.overdue &&
      issue.status !== 'resolved' &&
      issue.status !== 'rejected' &&
      issue.status !== 'withdrawn'
    ) {
      overdue += 1
    }
  }

  const total = issues.length
  const resolutionRate = total > 0 ? Math.round((resolved / total) * 100) : 0

  return {
    total,
    awaitingReview,
    inProgress,
    resolved,
    rejected,
    withdrawn,
    highCritical,
    overdue,
    resolutionRate,
  }
}

export function computeResolutionEfficiency(issues = []) {
  let totalMs = 0
  let validCount = 0
  const resolvedIssuesCount = issues.filter((i) => i.status === 'resolved').length

  for (const issue of issues) {
    if (issue.status !== 'resolved') continue
    const submitted = parseIssueDate(issue.submittedAt)
    const resolvedDate = getResolvedDateForIssue(issue)
    if (!submitted || !resolvedDate) continue

    const diffMs = resolvedDate.getTime() - submitted.getTime()
    if (diffMs < 0) continue

    totalMs += diffMs
    validCount += 1
  }

  if (validCount === 0) {
    return {
      avgDays: null,
      avgHours: null,
      validCount: 0,
      resolvedIssuesCount,
    }
  }

  const avgMs = totalMs / validCount
  return {
    avgDays: Number((avgMs / (1000 * 60 * 60 * 24)).toFixed(1)),
    avgHours: Math.round(avgMs / (1000 * 60 * 60)),
    validCount,
    resolvedIssuesCount,
  }
}

function getBucketForDate(date, granularity) {
  if (granularity === 'monthly') {
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
    const label = date.toLocaleDateString('en-US', {
      month: 'short',
      year: 'numeric',
    })
    return { key, label }
  }

  if (granularity === 'weekly') {
    const d = new Date(date.getFullYear(), date.getMonth(), date.getDate())
    const day = d.getDay()
    const diffToMonday = day === 0 ? -6 : 1 - day
    d.setDate(d.getDate() + diffToMonday)
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    const label = `Wk ${d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    })}`
    return { key, label }
  }

  // daily
  const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
  const label = date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })
  return { key, label }
}

export function computeIssueTrendSeries(issues = [], dateRange = 'all') {
  const granularity =
    dateRange === '7d' || dateRange === '30d'
      ? 'daily'
      : dateRange === '90d'
        ? 'weekly'
        : 'monthly'

  const bucketMap = new Map()
  let resolvedWithTimestamps = 0
  let totalResolved = 0

  for (const issue of issues) {
    if (issue.status === 'resolved') {
      totalResolved += 1
    }

    const submitted = parseIssueDate(issue.submittedAt)
    if (submitted) {
      const { key, label } = getBucketForDate(submitted, granularity)
      if (!bucketMap.has(key)) {
        bucketMap.set(key, { key, label, reported: 0, resolved: 0 })
      }
      bucketMap.get(key).reported += 1
    }

    const resolvedDate = getResolvedDateForIssue(issue)
    if (resolvedDate) {
      resolvedWithTimestamps += 1
      const { key, label } = getBucketForDate(resolvedDate, granularity)
      if (!bucketMap.has(key)) {
        bucketMap.set(key, { key, label, reported: 0, resolved: 0 })
      }
      bucketMap.get(key).resolved += 1
    }
  }

  const series = Array.from(bucketMap.values()).sort((a, b) =>
    a.key.localeCompare(b.key)
  )

  return {
    series,
    granularity,
    hasIncompleteResolutionDates: totalResolved > resolvedWithTimestamps,
    resolvedWithTimestamps,
    totalResolved,
  }
}

export function computeWardAnalytics(issues = []) {
  const wardMap = new Map()

  for (const issue of issues) {
    const wardName = issue.ward || 'Unknown / Unassigned'
    if (!wardMap.has(wardName)) {
      wardMap.set(wardName, {
        ward: wardName,
        shortWard: wardName.replace(/^Ward \d+\s*-\s*/i, ''),
        total: 0,
        resolved: 0,
        pending: 0,
        rejected: 0,
      })
    }
    const entry = wardMap.get(wardName)
    entry.total += 1
    if (issue.status === 'resolved') {
      entry.resolved += 1
    } else if (issue.status === 'rejected' || issue.status === 'withdrawn') {
      entry.rejected += 1
    } else {
      entry.pending += 1
    }
  }

  return Array.from(wardMap.values()).sort((a, b) => b.total - a.total)
}

export function computeDepartmentAnalytics(issues = []) {
  const deptMap = new Map()
  let unassignedCount = 0

  for (const issue of issues) {
    const deptName = issue.department?.trim()
    if (
      !deptName ||
      deptName.toLowerCase().includes('unassigned') ||
      deptName.toLowerCase().includes('pending')
    ) {
      unassignedCount += 1
      continue
    }

    if (!deptMap.has(deptName)) {
      deptMap.set(deptName, {
        department: deptName,
        total: 0,
        resolved: 0,
        unresolved: 0,
        rejected: 0,
      })
    }

    const entry = deptMap.get(deptName)
    entry.total += 1
    if (issue.status === 'resolved') {
      entry.resolved += 1
    } else if (issue.status === 'rejected' || issue.status === 'withdrawn') {
      entry.rejected += 1
    } else {
      entry.unresolved += 1
    }
  }

  return {
    departments: Array.from(deptMap.values()).sort((a, b) => b.total - a.total),
    unassignedCount,
  }
}

export function computeCategoryDistribution(issues = []) {
  const catMap = new Map()
  for (const issue of issues) {
    const cat = issue.category || 'Uncategorized'
    catMap.set(cat, (catMap.get(cat) || 0) + 1)
  }

  const total = issues.length
  return Array.from(catMap.entries())
    .map(([name, value]) => ({
      name,
      value,
      percentage: total > 0 ? Math.round((value / total) * 100) : 0,
    }))
    .sort((a, b) => b.value - a.value)
}

export function computePriorityDistribution(issues = []) {
  const counts = { critical: 0, high: 0, medium: 0, low: 0 }
  let unknown = 0

  for (const issue of issues) {
    if (issue.priority in counts) {
      counts[issue.priority] += 1
    } else {
      unknown += 1
    }
  }

  const list = PRIORITY_ORDER.map((key) => ({
    key,
    label: key.charAt(0).toUpperCase() + key.slice(1),
    count: counts[key],
  }))

  if (unknown > 0) {
    list.push({ key: 'unknown', label: 'Unknown', count: unknown })
  }

  return list
}

export function computeOverdueSummary(issues = []) {
  const activeIssues = issues.filter(
    (i) =>
      i.status !== 'resolved' &&
      i.status !== 'rejected' &&
      i.status !== 'withdrawn'
  )
  const overdueCount = activeIssues.filter((i) => Boolean(i.overdue)).length

  return {
    totalFiltered: issues.length,
    activeCount: activeIssues.length,
    overdueCount,
    hasSlaPolicy: false,
  }
}

