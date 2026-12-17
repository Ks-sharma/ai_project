/**
 * Centralized workflow and transition validation helpers for Government Issue Triage.
 *
 * Transition rules are isolated here so they can be updated cleanly once
 * Sharma confirms the FastAPI backend state machine.
 *
 * Note: Backend must enforce all role, municipality, and transition rules server-side.
 */

export const WORKFLOW_TRANSITIONS = {
  reported: ['under_review', 'assigned', 'rejected'],
  awaiting_review: ['under_review', 'assigned', 'rejected'],
  under_review: ['assigned', 'in_progress', 'rejected'],
  assigned: ['in_progress', 'resolved', 'rejected'],
  in_progress: ['resolved', 'rejected'],
  resolved: [],
  rejected: [],
  withdrawn: [],
}

export const TERMINAL_STATUSES = new Set(['resolved', 'rejected', 'withdrawn'])

export function getAllowedStatusChoices(currentStatus) {
  const next = WORKFLOW_TRANSITIONS[currentStatus] || []
  return Array.from(new Set([currentStatus, ...next]))
}

export function isValidStatusTransition(currentStatus, nextStatus) {
  if (currentStatus === nextStatus) return true
  const allowed = WORKFLOW_TRANSITIONS[currentStatus] || []
  return allowed.includes(nextStatus)
}

export function validateTriageForm({
  currentStatus,
  nextStatus,
  priority,
  department,
  remarks,
}) {
  const errors = {
    status: '',
    priority: '',
    department: '',
    remarks: '',
  }

  if (!isValidStatusTransition(currentStatus, nextStatus)) {
    errors.status = `Cannot transition directly from "${currentStatus}" to "${nextStatus}".`
  }

  if (!priority) {
    errors.priority = 'Please select a priority level.'
  }

  if (!department) {
    errors.department = 'Please select a responsible department.'
  }

  const trimmedRemarks = (remarks || '').trim()

  if (nextStatus === 'rejected' && !trimmedRemarks) {
    errors.remarks = 'A rejection reason is required when rejecting an issue.'
  } else if (nextStatus === 'resolved' && !trimmedRemarks) {
    errors.remarks =
      'Resolution notes are required when marking an issue as resolved.'
  }

  const isValid = !Object.values(errors).some(Boolean)
  return { isValid, errors }
}
