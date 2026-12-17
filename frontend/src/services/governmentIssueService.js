import { apiRequest, getApiErrorMessage } from './apiClient'

// Government issue endpoints have not been added to the backend yet.
export function getGovernmentIssues() {
  return []
}

export async function fetchGovernmentIssueById(issueId) {
  try {
    return (
      (await apiRequest(
        'get',
        `/government/issues/${encodeURIComponent(issueId)}`
      )) || null
    )
  } catch (error) {
    if (error.response?.status === 404) return null
    throw new Error(getApiErrorMessage(error, 'Unable to load municipal issue details.'))
  }
}

export async function fetchIssueActivity(issueId) {
  const issue = await fetchGovernmentIssueById(issueId)
  return issue?.activities || []
}

export async function saveGovernmentIssueTriage(
  issueId,
  { status, priority, department, assignedOfficial, remarks, markReviewed }
) {
  try {
    const issue = await apiRequest(
      'patch',
      `/government/issues/${encodeURIComponent(issueId)}`,
      {
        data: {
          status,
          priority,
          department,
          assigned_official: assignedOfficial || null,
          remarks: (remarks || '').trim(),
          reviewed: Boolean(markReviewed),
        },
      }
    )
    return { issue }
  } catch (error) {
    throw new Error(getApiErrorMessage(error, 'Government issue updates are not connected to the backend yet.'))
  }
}

export async function reviewWithdrawalRequest(issueId, { decision, remarks = '' }) {
  if (decision !== 'approved' && decision !== 'rejected') {
    throw new Error('Invalid withdrawal review decision.')
  }
  const reviewRemarks = typeof remarks === 'string' ? remarks.trim() : ''
  if (decision === 'rejected' && !reviewRemarks) {
    throw new Error('Please provide a reason when rejecting a withdrawal request.')
  }

  try {
    return await apiRequest(
      'post',
      `/government/issues/${encodeURIComponent(issueId)}/withdrawal-review`,
      { data: { decision, remarks: reviewRemarks } }
    )
  } catch (error) {
    throw new Error(getApiErrorMessage(error, 'Withdrawal review is not connected to the backend yet.'))
  }
}

export async function updateIssuePriority(issueId, priority) {
  const existing = await fetchGovernmentIssueById(issueId)
  if (!existing) throw new Error(`Issue ${issueId} was not found.`)
  return saveGovernmentIssueTriage(issueId, {
    status: existing.status,
    priority,
    department: existing.department,
    assignedOfficial: existing.assigned_official,
    remarks: '',
    markReviewed: existing.reviewed,
  })
}

export async function assignIssueDepartment(issueId, department) {
  const existing = await fetchGovernmentIssueById(issueId)
  if (!existing) throw new Error(`Issue ${issueId} was not found.`)
  return saveGovernmentIssueTriage(issueId, {
    status: existing.status,
    priority: existing.priority,
    department,
    assignedOfficial: existing.assigned_official,
    remarks: '',
    markReviewed: existing.reviewed,
  })
}

export async function assignIssueOfficial(issueId, assignedOfficial) {
  const existing = await fetchGovernmentIssueById(issueId)
  if (!existing) throw new Error(`Issue ${issueId} was not found.`)
  return saveGovernmentIssueTriage(issueId, {
    status: existing.status,
    priority: existing.priority,
    department: existing.department,
    assignedOfficial,
    remarks: '',
    markReviewed: existing.reviewed,
  })
}

export async function updateIssueStatus(issueId, status, remarks) {
  const existing = await fetchGovernmentIssueById(issueId)
  if (!existing) throw new Error(`Issue ${issueId} was not found.`)
  return saveGovernmentIssueTriage(issueId, {
    status,
    priority: existing.priority,
    department: existing.department,
    assignedOfficial: existing.assigned_official,
    remarks,
    markReviewed: existing.reviewed,
  })
}

export async function addOfficialRemarks(issueId, remarks) {
  const existing = await fetchGovernmentIssueById(issueId)
  if (!existing) throw new Error(`Issue ${issueId} was not found.`)
  return saveGovernmentIssueTriage(issueId, {
    status: existing.status,
    priority: existing.priority,
    department: existing.department,
    assignedOfficial: existing.assigned_official,
    remarks,
    markReviewed: existing.reviewed,
  })
}
