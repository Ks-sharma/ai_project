/**
 * Issue status labels and data-derived helpers for citizen issue pages.
 */

export const ISSUE_STATUS_META = {
  reported: {
    label: 'Reported',
    className: 'status-reported',
    description:
      'Submitted and awaiting initial review by the CivicLens triage desk.',
  },
  awaiting_review: {
    label: 'Awaiting Review',
    className: 'status-reported',
    description:
      'Submitted and queued for municipal triage desk review.',
  },
  under_review: {
    label: 'Under Review',
    className: 'status-under-review',
    description:
      'Currently being reviewed to determine department assignment.',
  },
  assigned: {
    label: 'Assigned',
    className: 'status-in-progress',
    description:
      'Assigned to a municipal department and queued for field dispatch.',
  },
  in_progress: {
    label: 'In Progress',
    className: 'status-in-progress',
    description:
      'Assigned to a municipal team and actively being worked on.',
  },
  resolved: {
    label: 'Resolved',
    className: 'status-resolved',
    description:
      'Work has been completed and the issue is marked resolved.',
  },
  rejected: {
    label: 'Rejected',
    className: 'status-rejected',
    description:
      'Closed during review because this request falls outside municipal scope.',
  },
  withdrawn: {
    label: 'Withdrawn',
    className: 'status-rejected',
    description:
      'Closed at the citizen’s request after municipal withdrawal approval.',
  },
}

export function getIssueTimeline(issue) {
  return Array.isArray(issue?.timeline) ? issue.timeline : []
}

export function getIssueSummaryCounts(issues = []) {
  const reported = issues.filter(
    (i) => i.status === 'reported' || i.status === 'awaiting_review'
  ).length
  const underReview = issues.filter((i) => i.status === 'under_review').length
  const inProgress = issues.filter(
    (i) => i.status === 'in_progress' || i.status === 'assigned'
  ).length
  const resolved = issues.filter((i) => i.status === 'resolved').length
  const rejected = issues.filter((i) => i.status === 'rejected').length
  const withdrawn = issues.filter((i) => i.status === 'withdrawn').length

  return {
    total: issues.length,
    reported: reported + underReview,
    inProgress,
    resolved,
    rejected,
    withdrawn,
  }
}

export function getDashboardStats(issues = []) {
  const counts = getIssueSummaryCounts(issues)
  return [
    {
      id: 'total',
      label: 'Total Reports',
      value: counts.total,
      caption:
        counts.rejected > 0 || counts.withdrawn > 0
          ? `Includes ${[
              counts.rejected > 0 ? `${counts.rejected} rejected` : '',
              counts.withdrawn > 0 ? `${counts.withdrawn} withdrawn` : '',
            ]
              .filter(Boolean)
              .join(' · ')}`
          : 'All submitted reports',
      tone: 'navy',
      route: '/issues',
    },
    {
      id: 'reported',
      label: 'Reported',
      value: counts.reported,
      caption: 'Awaiting team assignment',
      tone: 'amber',
      route: '/issues?status=reported',
    },
    {
      id: 'in_progress',
      label: 'In Progress',
      value: counts.inProgress,
      caption: 'Assigned to city teams',
      tone: 'teal',
      route: '/issues?status=in_progress',
    },
    {
      id: 'resolved',
      label: 'Resolved',
      value: counts.resolved,
      caption: 'Completed resolutions',
      tone: 'emerald',
      route: '/issues?status=resolved',
    },
  ]
}

export function getRecentIssues(issues = [], limit = 5) {
  return issues.slice(0, limit)
}

export const ISSUE_CATEGORIES = []
