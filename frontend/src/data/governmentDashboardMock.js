/**
 * Illustrative mock data for the Government Official Portal Dashboard.
 * Kept separate from UI components until Sharma's FastAPI endpoints are integrated.
 *
 * Note: Frontend does not enforce access permissions; the backend must enforce
 * municipality-level authorization on every protected API request.
 */

export const MOCK_MUNICIPALITY = {
  id: 'muni-metro-central',
  name: 'Metro Central Municipality',
  code: 'MCM',
  region: 'Wards 1–5',
}

export const MOCK_GOVERNMENT_OFFICIAL = {
  name: 'Priya Nair',
  initials: 'PN',
  role: 'government',
  title: 'Municipal Operations Director',
  department: 'Civic Administration',
  municipalityId: MOCK_MUNICIPALITY.id,
  municipalityName: MOCK_MUNICIPALITY.name,
}

export const MOCK_GOVERNMENT_NOTIFICATIONS = [
  {
    id: 'gn-1',
    text: 'Critical water main leak reported in Ward 2 (CL-3104).',
    time: '18m ago',
  },
  {
    id: 'gn-2',
    text: 'Street Lighting team resolved 2 overdue tickets in Ward 1.',
    time: '2h ago',
  },
  {
    id: 'gn-3',
    text: 'Weekly municipal SLA summary is ready for review.',
    time: '1d ago',
  },
]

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

/**
 * Illustrative municipal assignees for development preview only.
 * Not real user accounts.
 */
export const MOCK_OFFICIAL_ASSIGNEES = [
  {
    id: 'off-1',
    name: 'K. Deshmukh',
    department: 'Roads and Infrastructure',
    title: 'Senior Civil Engineer',
  },
  {
    id: 'off-2',
    name: 'S. Iyer',
    department: 'Street Lighting',
    title: 'Electrical Operations Lead',
  },
  {
    id: 'off-3',
    name: 'M. Rao',
    department: 'Water and Drainage',
    title: 'Hydraulic Maintenance Officer',
  },
  {
    id: 'off-4',
    name: 'A. Kulkarni',
    department: 'Sanitation',
    title: 'Zone Sanitation Supervisor',
  },
  {
    id: 'off-5',
    name: 'N. Verma',
    department: 'Parks and Public Spaces',
    title: 'Horticulture Inspector',
  },
  {
    id: 'off-6',
    name: 'R. Menon',
    department: 'Civic Administration',
    title: 'Triage Desk Officer',
  },
]

export const GOVERNMENT_DEPARTMENTS = [
  'Roads and Infrastructure',
  'Sanitation',
  'Street Lighting',
  'Water and Drainage',
  'Parks and Public Spaces',
]

export const GOVERNMENT_DEPARTMENT_CATALOG = [
  {
    id: 'roads-infrastructure',
    name: 'Roads and Infrastructure',
    iconKey: 'roads',
    description:
      'Roadways, carriageway potholes, sidewalks, curbstones, and structural street repairs.',
  },
  {
    id: 'parks-public-spaces',
    name: 'Parks and Public Spaces',
    iconKey: 'parks',
    description:
      'Municipal parks, walking trails, public benches, tree canopy, and community greenways.',
  },
  {
    id: 'water-drainage',
    name: 'Water and Drainage',
    iconKey: 'water',
    description:
      'Water distribution mains, valves, storm drains, culverts, and rainwater runoff.',
  },
  {
    id: 'street-lighting',
    name: 'Street Lighting',
    iconKey: 'lighting',
    description:
      'Streetlight poles, pedestrian crossing illumination, underpasses, and electrical relays.',
  },
  {
    id: 'sanitation',
    name: 'Sanitation',
    iconKey: 'sanitation',
    description:
      'Solid waste collection, public recycling drop-offs, and neighborhood cleanliness.',
  },
]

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

export const MOCK_GOVERNMENT_ISSUES = [
  {
    id: 'CL-3104',
    title: 'Major water main pressure drop & surface leak on 5th Ave',
    municipalityId: MOCK_MUNICIPALITY.id,
    municipalityName: MOCK_MUNICIPALITY.name,
    ward: 'Ward 2 - Oakwood',
    category: 'Water and Drainage',
    department: 'Water and Drainage',
    priority: 'critical',
    status: 'awaiting_review',
    submittedAt: 'Dec 14, 2026',
    lastUpdatedAt: 'Dec 14, 2026 · 10:15 AM',
    overdue: false,
    reviewed: false,
    assignedOfficial: '',
    description:
      'Continuous water seepage from the main distribution line near 5th Avenue has lowered pressure across adjacent residential blocks and created pooling along the curb.',
    locationDetails: {
      streetAddress: '412 5th Avenue, Oakwood',
      locality: 'Oakwood',
      landmark: 'Near Oakwood Metro Gate B',
      city: 'Metro Central',
      pinCode: '560002',
    },
    photos: [],
    activities: [
      {
        id: 'act-3104-1',
        eventType: 'Issue submitted',
        previousStatus: null,
        newStatus: 'awaiting_review',
        official: 'Citizen Portal',
        department: 'Civic Intake',
        remarks: 'Submitted with street address and priority alert.',
        timestamp: 'Dec 14, 2026 · 09:40 AM',
      },
    ],
  },
  {
    id: 'CL-3098',
    title: 'Collapsed storm drain cover near Central Market intersection',
    municipalityId: MOCK_MUNICIPALITY.id,
    municipalityName: MOCK_MUNICIPALITY.name,
    ward: 'Ward 3 - Central Market',
    category: 'Roads and Infrastructure',
    department: 'Roads and Infrastructure',
    priority: 'critical',
    status: 'in_progress',
    submittedAt: 'Dec 11, 2026',
    lastUpdatedAt: 'Dec 13, 2026 · 04:40 PM',
    overdue: true,
    reviewed: true,
    assignedOfficial: 'K. Deshmukh',
    description:
      'Cast-iron storm drain grate at the Central Market east intersection has collapsed under heavy delivery truck traffic, leaving an exposed hazard for pedestrians and cyclists.',
    locationDetails: {
      streetAddress: 'Central Market East Intersection',
      locality: 'Central Market',
      landmark: 'Opposite Wholesale Produce Wing',
      city: 'Metro Central',
      pinCode: '560001',
    },
    photos: [],
    activities: [
      {
        id: 'act-3098-3',
        eventType: 'Status updated',
        previousStatus: 'assigned',
        newStatus: 'in_progress',
        official: 'K. Deshmukh',
        department: 'Roads and Infrastructure',
        remarks: 'Zone-3 Structural Repair Crew dispatched with temporary steel plate and barricades.',
        timestamp: 'Dec 13, 2026 · 04:40 PM',
      },
      {
        id: 'act-3098-2',
        eventType: 'Issue reviewed',
        previousStatus: 'awaiting_review',
        newStatus: 'assigned',
        official: 'R. Menon',
        department: 'Civic Administration',
        remarks: 'Escalated to Critical priority due to traffic safety risk.',
        timestamp: 'Dec 11, 2026 · 02:15 PM',
      },
      {
        id: 'act-3098-1',
        eventType: 'Issue submitted',
        previousStatus: null,
        newStatus: 'awaiting_review',
        official: 'Citizen Portal',
        department: 'Civic Intake',
        remarks: 'Reported by commuter.',
        timestamp: 'Dec 11, 2026 · 11:30 AM',
      },
    ],
  },
  {
    id: 'CL-3091',
    title: 'Unlit pedestrian underpass at Northgate Transit Hub',
    municipalityId: MOCK_MUNICIPALITY.id,
    municipalityName: MOCK_MUNICIPALITY.name,
    ward: 'Ward 1 - Northgate',
    category: 'Street Lighting',
    department: 'Street Lighting',
    priority: 'high',
    status: 'in_progress',
    submittedAt: 'Dec 09, 2026',
    overdue: true,
  },
  {
    id: 'CL-3086',
    title: 'Missed commercial waste collection along Industrial Belt',
    municipalityId: MOCK_MUNICIPALITY.id,
    municipalityName: MOCK_MUNICIPALITY.name,
    ward: 'Ward 5 - Industrial Park',
    category: 'Sanitation',
    department: 'Sanitation',
    priority: 'high',
    status: 'awaiting_review',
    submittedAt: 'Dec 13, 2026',
    overdue: false,
  },
  {
    id: 'CL-3082',
    title: 'Deep carriageway pothole outside Riverside Primary School',
    municipalityId: MOCK_MUNICIPALITY.id,
    municipalityName: MOCK_MUNICIPALITY.name,
    ward: 'Ward 4 - Riverside',
    category: 'Roads and Infrastructure',
    department: 'Roads and Infrastructure',
    priority: 'high',
    status: 'in_progress',
    submittedAt: 'Dec 08, 2026',
    overdue: true,
  },
  {
    id: 'CL-3074',
    title: 'Faulty streetlamp cluster on Oakwood Promenade',
    municipalityId: MOCK_MUNICIPALITY.id,
    municipalityName: MOCK_MUNICIPALITY.name,
    ward: 'Ward 2 - Oakwood',
    category: 'Street Lighting',
    department: 'Street Lighting',
    priority: 'medium',
    status: 'resolved',
    submittedAt: 'Dec 05, 2026',
    overdue: false,
  },
  {
    id: 'CL-3069',
    title: 'Overflowing recycling drop-off point near Northgate Plaza',
    municipalityId: MOCK_MUNICIPALITY.id,
    municipalityName: MOCK_MUNICIPALITY.name,
    ward: 'Ward 1 - Northgate',
    category: 'Sanitation',
    department: 'Sanitation',
    priority: 'medium',
    status: 'resolved',
    submittedAt: 'Dec 04, 2026',
    overdue: false,
  },
  {
    id: 'CL-3061',
    title: 'Damaged perimeter fencing at Riverside Botanical Park',
    municipalityId: MOCK_MUNICIPALITY.id,
    municipalityName: MOCK_MUNICIPALITY.name,
    ward: 'Ward 4 - Riverside',
    category: 'Parks and Public Spaces',
    department: 'Parks and Public Spaces',
    priority: 'medium',
    status: 'in_progress',
    submittedAt: 'Dec 06, 2026',
    overdue: false,
  },
  {
    id: 'CL-3055',
    title: 'Blocked culvert causing runoff near Market East Lane',
    municipalityId: MOCK_MUNICIPALITY.id,
    municipalityName: MOCK_MUNICIPALITY.name,
    ward: 'Ward 3 - Central Market',
    category: 'Water and Drainage',
    department: 'Water and Drainage',
    priority: 'medium',
    status: 'resolved',
    submittedAt: 'Dec 02, 2026',
    overdue: false,
  },
  {
    id: 'CL-3049',
    title: 'Overgrown tree canopy obscuring traffic signal at 9th Cross',
    municipalityId: MOCK_MUNICIPALITY.id,
    municipalityName: MOCK_MUNICIPALITY.name,
    ward: 'Ward 1 - Northgate',
    category: 'Parks and Public Spaces',
    department: 'Parks and Public Spaces',
    priority: 'low',
    status: 'resolved',
    submittedAt: 'Nov 29, 2026',
    overdue: false,
  },
  {
    id: 'CL-3042',
    title: 'Sidewalk curbstone repair near Industrial Park Gate 3',
    municipalityId: MOCK_MUNICIPALITY.id,
    municipalityName: MOCK_MUNICIPALITY.name,
    ward: 'Ward 5 - Industrial Park',
    category: 'Roads and Infrastructure',
    department: 'Roads and Infrastructure',
    priority: 'low',
    status: 'awaiting_review',
    submittedAt: 'Dec 12, 2026',
    overdue: false,
  },
  {
    id: 'CL-3036',
    title: 'Public park bench restoration at Oakwood Commons',
    municipalityId: MOCK_MUNICIPALITY.id,
    municipalityName: MOCK_MUNICIPALITY.name,
    ward: 'Ward 2 - Oakwood',
    category: 'Parks and Public Spaces',
    department: 'Parks and Public Spaces',
    priority: 'low',
    status: 'resolved',
    submittedAt: 'Nov 25, 2026',
    overdue: false,
  },
]

export const MOCK_ISSUE_TREND = [
  { period: 'Jul', received: 34, resolved: 29 },
  { period: 'Aug', received: 42, resolved: 36 },
  { period: 'Sep', received: 39, resolved: 37 },
  { period: 'Oct', received: 48, resolved: 41 },
  { period: 'Nov', received: 45, resolved: 43 },
  { period: 'Dec', received: 52, resolved: 44 },
]

const DEPARTMENTS_ORDER = [
  'Roads and Infrastructure',
  'Sanitation',
  'Street Lighting',
  'Water and Drainage',
  'Parks and Public Spaces',
]

export const MOCK_OFFICIAL_ACTIVITY = [
  {
    id: 'gov-act-1',
    action: 'Issue reviewed',
    trackingId: 'CL-3104',
    department: 'Civic Triage Desk',
    official: 'R. Menon',
    timestamp: 'Dec 14, 2026 · 10:15 AM',
    detail: 'Flagged as Critical priority for Water and Drainage dispatch.',
  },
  {
    id: 'gov-act-2',
    action: 'Issue assigned',
    trackingId: 'CL-3098',
    department: 'Roads and Infrastructure',
    official: 'K. Deshmukh',
    timestamp: 'Dec 13, 2026 · 04:40 PM',
    detail: 'Assigned to Zone-3 Structural Repair Crew with barricade kit.',
  },
  {
    id: 'gov-act-3',
    action: 'Status updated',
    trackingId: 'CL-3091',
    department: 'Street Lighting',
    official: 'S. Iyer',
    timestamp: 'Dec 13, 2026 · 11:05 AM',
    detail: 'Underpass feeder cable fault isolated; replacement relay ordered.',
  },
  {
    id: 'gov-act-4',
    action: 'Issue resolved',
    trackingId: 'CL-3074',
    department: 'Street Lighting',
    official: 'S. Iyer',
    timestamp: 'Dec 12, 2026 · 05:20 PM',
    detail: 'Restored 6 LED luminaires along Oakwood Promenade.',
  },
]

export function getGovernmentKpiStats(issues = MOCK_GOVERNMENT_ISSUES) {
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

export function getWardDistribution(issues = MOCK_GOVERNMENT_ISSUES) {
  const countsMap = new Map()
  for (const issue of issues) {
    countsMap.set(issue.ward, (countsMap.get(issue.ward) || 0) + 1)
  }

  return Array.from(countsMap.entries())
    .map(([ward, count]) => ({ ward, count }))
    .sort((a, b) => b.count - a.count)
}

export function getDepartmentWorkload(issues = MOCK_GOVERNMENT_ISSUES) {
  return DEPARTMENTS_ORDER.map((dept) => {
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

export function getAttentionIssues(issues = MOCK_GOVERNMENT_ISSUES) {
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
  issues = MOCK_GOVERNMENT_ISSUES,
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

export function getAllIssuesSummaryCards(issues = MOCK_GOVERNMENT_ISSUES) {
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

export function getGovernmentFilterOptions(issues = MOCK_GOVERNMENT_ISSUES) {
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
  issues = MOCK_GOVERNMENT_ISSUES,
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

export function getOfficialsForDepartment(
  departmentName,
  issues = MOCK_GOVERNMENT_ISSUES
) {
  const normalizedDept = String(departmentName || '').trim()
  if (!normalizedDept) return []

  return MOCK_OFFICIAL_ASSIGNEES.filter(
    (off) => off.department === normalizedDept
  ).map((off) => {
    const officialIssues = issues.filter(
      (i) => i.assignedOfficial === off.name
    )
    const resolvedCount = officialIssues.filter(
      (i) => i.status === 'resolved'
    ).length
    const activeCount = officialIssues.filter(
      (i) =>
        i.status !== 'resolved' &&
        i.status !== 'rejected' &&
        i.status !== 'withdrawn'
    ).length

    return {
      ...off,
      assignedCount: officialIssues.length,
      activeCount,
      resolvedCount,
    }
  })
}

export function getDepartmentDirectoryStats(issues = MOCK_GOVERNMENT_ISSUES) {
  return GOVERNMENT_DEPARTMENT_CATALOG.map((dept) => {
    const deptIssues = issues.filter((i) => i.department === dept.name)
    const total = deptIssues.length
    const resolved = deptIssues.filter((i) => i.status === 'resolved').length
    const rejected = deptIssues.filter((i) => i.status === 'rejected').length
    const withdrawn = deptIssues.filter((i) => i.status === 'withdrawn').length
    const active = total - resolved - rejected - withdrawn
    const resolutionRate = total > 0 ? Math.round((resolved / total) * 100) : null
    const officers = getOfficialsForDepartment(dept.name, issues)

    return {
      ...dept,
      total,
      active,
      resolved,
      rejected,
      withdrawn,
      resolutionRate,
      officers,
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
