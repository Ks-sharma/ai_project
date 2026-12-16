import axios from 'axios'
import {
  GOVERNMENT_DEPARTMENTS,
  MOCK_GOVERNMENT_OFFICIAL,
} from '../data/governmentDashboardMock'
import {
  TERMINAL_STATUSES,
  validateTriageForm,
} from '../utils/governmentIssueWorkflow'
import {
  cloneCanonicalIssue,
  formatDemoDateTime,
  getCanonicalGovernmentIssues,
  isDemoModeActive,
  resetCanonicalDemoIssues,
  sortActivitiesChronologically,
  upsertCanonicalDemoIssue,
} from './demoIssueRepository'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL?.trim() || ''

export function resetDemoGovernmentIssues() {
  resetCanonicalDemoIssues()
}

export function getDemoGovernmentIssues() {
  if (!isDemoModeActive()) {
    return []
  }
  return getCanonicalGovernmentIssues()
}

export async function fetchGovernmentIssueById(issueId) {
  const normalized = String(issueId || '').trim().toLowerCase()

  if (isDemoModeActive()) {
    await new Promise((resolve) => setTimeout(resolve, 200))
    const issues = getCanonicalGovernmentIssues()
    const found = issues.find((item) => item.id.toLowerCase() === normalized)
    return found ? cloneCanonicalIssue(found) : null
  }

  try {
    const response = await axios.get(
      `${API_BASE_URL}/government/issues/${encodeURIComponent(issueId)}`,
      { timeout: 15000 }
    )
    return response.data || null
  } catch (err) {
    if (err.response?.status === 404) return null
    throw new Error(
      err.response?.data?.detail || 'Unable to load municipal issue details.'
    )
  }
}

export async function fetchIssueActivity(issueId) {
  const issue = await fetchGovernmentIssueById(issueId)
  return issue?.activities || []
}

export async function saveGovernmentIssueTriage(
  issueId,
  { status, priority, department, assignedOfficial, remarks, markReviewed },
  actor = MOCK_GOVERNMENT_OFFICIAL
) {
  if (isDemoModeActive()) {
    await new Promise((resolve) => setTimeout(resolve, 450))

    const existing = getCanonicalGovernmentIssues().find(
      (item) => item.id.toLowerCase() === String(issueId).toLowerCase()
    )

    if (!existing) {
      throw new Error(`Issue ${issueId} was not found.`)
    }

    const validation = validateTriageForm({
      currentStatus: existing.status,
      nextStatus: status,
      priority,
      department,
      remarks,
    })

    if (!validation.isValid) {
      const firstError =
        Object.values(validation.errors).find(Boolean) ||
        'Please review the triage fields.'
      throw new Error(firstError)
    }

    const timestamp = formatDemoDateTime()
    const eventBaseMs = Date.now()
    const trimmedRemarks = (remarks || '').trim()
    const newEvents = []

    if (markReviewed && !existing.reviewed) {
      newEvents.push({
        id: `act-${eventBaseMs}-rev`,
        createdAtMs: eventBaseMs,
        eventType: 'Issue reviewed (Demo)',
        previousStatus: existing.status,
        newStatus: status,
        official: actor.name,
        department: actor.department,
        remarks: trimmedRemarks || 'Marked as reviewed by municipal official.',
        timestamp,
      })
    }

    if (priority !== existing.priority) {
      newEvents.push({
        id: `act-${eventBaseMs}-pri`,
        createdAtMs: eventBaseMs + 1,
        eventType: `Priority changed to ${priority} (Demo)`,
        previousStatus: null,
        newStatus: null,
        official: actor.name,
        department,
        remarks: `Previous priority: ${existing.priority}.`,
        timestamp,
      })
    }

    if (department !== existing.department) {
      newEvents.push({
        id: `act-${eventBaseMs}-dept`,
        createdAtMs: eventBaseMs + 2,
        eventType: 'Department assigned (Demo)',
        previousStatus: null,
        newStatus: null,
        official: actor.name,
        department,
        remarks: `Routed to ${department}.`,
        timestamp,
      })
    }

    if ((assignedOfficial || '') !== (existing.assignedOfficial || '')) {
      newEvents.push({
        id: `act-${eventBaseMs}-off`,
        createdAtMs: eventBaseMs + 3,
        eventType: 'Official assigned (Demo)',
        previousStatus: null,
        newStatus: null,
        official: actor.name,
        department,
        remarks: assignedOfficial
          ? `Assigned to ${assignedOfficial}.`
          : 'Cleared official assignee.',
        timestamp,
      })
    }

    if (status !== existing.status) {
      const eventLabel =
        status === 'resolved'
          ? 'Issue resolved (Demo)'
          : status === 'rejected'
            ? 'Issue rejected (Demo)'
            : 'Status updated (Demo)'

      newEvents.push({
        id: `act-${eventBaseMs}-stat`,
        createdAtMs: eventBaseMs + 4,
        eventType: eventLabel,
        previousStatus: existing.status,
        newStatus: status,
        official: actor.name,
        department,
        remarks: trimmedRemarks || `Status updated to ${status}.`,
        timestamp,
      })
    } else if (trimmedRemarks && newEvents.length === 0) {
      newEvents.push({
        id: `act-${eventBaseMs}-rem`,
        createdAtMs: eventBaseMs + 5,
        eventType: 'Official remark added (Demo)',
        previousStatus: null,
        newStatus: null,
        official: actor.name,
        department,
        remarks: trimmedRemarks,
        timestamp,
      })
    }

    const updatedIssue = {
      ...existing,
      status,
      priority,
      department,
      assignedOfficial: assignedOfficial || '',
      reviewed: Boolean(existing.reviewed || markReviewed),
      lastUpdated: timestamp,
      lastUpdatedAt: timestamp,
      // Let Citizen getIssueTimeline() compute fresh stages from updated status & department
      timeline: undefined,
      activities: sortActivitiesChronologically([
        ...(existing.activities || []),
        ...newEvents,
      ]),
    }

    const saved = upsertCanonicalDemoIssue(updatedIssue)

    return {
      issue: saved,
      isDemo: true,
    }
  }

  // Future FastAPI integration boundary (subject to backend schema confirmation)
  try {
    const response = await axios.patch(
      `${API_BASE_URL}/government/issues/${encodeURIComponent(issueId)}`,
      {
        status,
        priority,
        department,
        assigned_official: assignedOfficial || null,
        remarks: (remarks || '').trim(),
        reviewed: Boolean(markReviewed),
      },
      { timeout: 15000 }
    )
    return {
      issue: response.data,
      isDemo: false,
    }
  } catch (err) {
    throw new Error(
      err.response?.data?.detail || 'Unable to save triage changes.'
    )
  }
}

export async function reviewWithdrawalRequest(
  issueId,
  { decision, remarks = '' },
  actor = MOCK_GOVERNMENT_OFFICIAL
) {
  if (decision !== 'approved' && decision !== 'rejected') {
    throw new Error('Invalid withdrawal review decision.')
  }

  const trimmedRemarks = typeof remarks === 'string' ? remarks.trim() : ''
  if (decision === 'rejected' && !trimmedRemarks) {
    throw new Error(
      'Please provide a reason when rejecting a withdrawal request.'
    )
  }

  if (!isDemoModeActive()) {
    const error = new Error(
      'Withdrawal review requires backend API integration, which is not connected yet.'
    )
    error.code = 'BACKEND_NOT_CONFIGURED'
    throw error
  }

  await new Promise((resolve) => setTimeout(resolve, 300))

  const existing = getCanonicalGovernmentIssues().find(
    (item) => item.id.toLowerCase() === String(issueId).toLowerCase()
  )

  if (!existing) {
    throw new Error(`Issue ${issueId} was not found.`)
  }

  if (!existing.withdrawalRequest) {
    throw new Error('No withdrawal request exists for this issue.')
  }

  if (existing.withdrawalRequest.status !== 'pending_demo_review') {
    throw new Error('This withdrawal request has already been reviewed.')
  }

  if (TERMINAL_STATUSES.has(existing.status)) {
    throw new Error(
      'Cannot review a withdrawal request for a closed or terminal issue.'
    )
  }

  const timestamp = formatDemoDateTime()
  const nowMs = Date.now()
  const nextStatus = decision === 'approved' ? 'withdrawn' : existing.status

  const updatedWithdrawalRequest = {
    ...existing.withdrawalRequest,
    status: decision,
    reviewedBy: actor.name,
    reviewedAt: timestamp,
    reviewRemarks: trimmedRemarks,
  }

  const reviewEvent = {
    id: `act-${nowMs}-wd-review`,
    createdAtMs: nowMs,
    eventType:
      decision === 'approved'
        ? 'Withdrawal approved (Demo)'
        : 'Withdrawal request declined (Demo)',
    previousStatus: existing.status,
    newStatus: nextStatus,
    official: actor.name,
    department: existing.department || actor.department,
    remarks:
      trimmedRemarks ||
      (decision === 'approved'
        ? 'Citizen withdrawal request approved; issue closed as withdrawn.'
        : ''),
    timestamp,
  }

  const updatedIssue = {
    ...existing,
    status: nextStatus,
    lastUpdated: timestamp,
    lastUpdatedAt: timestamp,
    timeline: undefined,
    withdrawalRequest: updatedWithdrawalRequest,
    activities: sortActivitiesChronologically([
      ...(existing.activities || []),
      reviewEvent,
    ]),
  }

  const saved = upsertCanonicalDemoIssue(updatedIssue)

  return {
    issue: saved,
    isDemo: true,
  }
}

export async function updateIssuePriority(issueId, priority, official) {
  const existing = await fetchGovernmentIssueById(issueId)
  if (!existing) throw new Error(`Issue ${issueId} not found.`)
  return saveGovernmentIssueTriage(
    issueId,
    {
      status: existing.status,
      priority,
      department: existing.department,
      assignedOfficial: existing.assignedOfficial,
      remarks: '',
      markReviewed: existing.reviewed,
    },
    official
  )
}

export async function assignIssueDepartment(issueId, department, official) {
  if (!GOVERNMENT_DEPARTMENTS.includes(department)) {
    throw new Error('Selected department is not a valid municipal department.')
  }
  const existing = await fetchGovernmentIssueById(issueId)
  if (!existing) throw new Error(`Issue ${issueId} not found.`)
  return saveGovernmentIssueTriage(
    issueId,
    {
      status: existing.status,
      priority: existing.priority,
      department,
      assignedOfficial: existing.assignedOfficial,
      remarks: '',
      markReviewed: existing.reviewed,
    },
    official
  )
}

export async function assignIssueOfficial(issueId, assignedOfficial, official) {
  const existing = await fetchGovernmentIssueById(issueId)
  if (!existing) throw new Error(`Issue ${issueId} not found.`)
  return saveGovernmentIssueTriage(
    issueId,
    {
      status: existing.status,
      priority: existing.priority,
      department: existing.department,
      assignedOfficial,
      remarks: '',
      markReviewed: existing.reviewed,
    },
    official
  )
}

export async function updateIssueStatus(issueId, status, remarks, official) {
  const existing = await fetchGovernmentIssueById(issueId)
  if (!existing) throw new Error(`Issue ${issueId} not found.`)
  return saveGovernmentIssueTriage(
    issueId,
    {
      status,
      priority: existing.priority,
      department: existing.department,
      assignedOfficial: existing.assignedOfficial,
      remarks,
      markReviewed: existing.reviewed,
    },
    official
  )
}

export async function addOfficialRemarks(issueId, remarks, official) {
  const existing = await fetchGovernmentIssueById(issueId)
  if (!existing) throw new Error(`Issue ${issueId} not found.`)
  return saveGovernmentIssueTriage(
    issueId,
    {
      status: existing.status,
      priority: existing.priority,
      department: existing.department,
      assignedOfficial: existing.assignedOfficial,
      remarks,
      markReviewed: existing.reviewed,
    },
    official
  )
}
