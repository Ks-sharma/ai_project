/**
 * Demo-only Government Portal notifications service.
 *
 * Notifications here are illustrative demo records stored in sessionStorage
 * under `civiclens_demo_gov_notifications_v1` when VITE_API_BASE_URL is unset.
 * They are NOT server-generated events and never share storage with Citizen
 * Portal notifications.
 */

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL?.trim() || ''

export const GOV_NOTIFICATIONS_STORAGE_KEY =
  'civiclens_demo_gov_notifications_v1'
export const GOV_NOTIFICATIONS_EVENT = 'civiclens-gov-notifications-updated'
const GOV_SETTINGS_STORAGE_KEY = 'civiclens_demo_gov_settings_v1'

const VALID_TYPES = new Set([
  'critical_alert',
  'assignment',
  'status_update',
  'resolved',
  'system_summary',
])

const SAFE_ISSUE_ID_PATTERN = /^[A-Za-z0-9-]+$/

export function isDemoGovNotificationsModeActive() {
  return !API_BASE_URL
}

export function getSafeGovernmentIssueRoute(issueId) {
  const trimmed = typeof issueId === 'string' ? issueId.trim() : ''
  if (!trimmed || !SAFE_ISSUE_ID_PATTERN.test(trimmed)) {
    return null
  }
  return `/government/issues/${trimmed}`
}

export function isGovernmentInAppNotificationsEnabled() {
  if (!isDemoGovNotificationsModeActive()) return true
  try {
    const raw = sessionStorage.getItem(GOV_SETTINGS_STORAGE_KEY)
    if (!raw) return true
    const parsed = JSON.parse(raw)
    if (
      parsed &&
      typeof parsed === 'object' &&
      parsed.notifications &&
      typeof parsed.notifications.inApp === 'boolean'
    ) {
      return parsed.notifications.inApp
    }
  } catch {
    // Ignore malformed or absent settings and default to enabled
  }
  return true
}

export const DEFAULT_GOVERNMENT_NOTIFICATIONS = [
  {
    id: 'gn-1',
    text: 'Critical water main leak reported in Ward 2 (CL-3104).',
    type: 'critical_alert',
    issueId: 'CL-3104',
    time: '18m ago',
    createdAt: '2026-12-16T12:15:00Z',
    read: false,
  },
  {
    id: 'gn-2',
    text: 'Collapsed storm drain cover near Central Market requires Roads dispatch (CL-3098).',
    type: 'assignment',
    issueId: 'CL-3098',
    time: '1h ago',
    createdAt: '2026-12-16T11:30:00Z',
    read: false,
  },
  {
    id: 'gn-3',
    text: 'Street Lighting team resolved overdue fixture repair in Ward 1 (CL-3091).',
    type: 'resolved',
    issueId: 'CL-3091',
    time: '2h ago',
    createdAt: '2026-12-16T10:30:00Z',
    read: false,
  },
  {
    id: 'gn-4',
    text: 'Weekly municipal SLA summary is ready for review.',
    type: 'system_summary',
    issueId: '',
    time: '1d ago',
    createdAt: '2026-12-15T16:00:00Z',
    read: true,
  },
  {
    id: 'gn-5',
    text: 'Sanitation inspection update logged for Ward 3 report (CL-3074).',
    type: 'status_update',
    issueId: 'CL-3074',
    time: '3d ago',
    createdAt: '2026-12-13T14:20:00Z',
    read: true,
  },
]

function normalizeGovernmentNotification(raw) {
  if (!raw || typeof raw !== 'object') return null
  const id = typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : null
  const text =
    typeof raw.text === 'string' && raw.text.trim()
      ? raw.text.trim()
      : typeof raw.message === 'string' && raw.message.trim()
        ? raw.message.trim()
        : null
  if (!id || !text) return null

  const rawIssueId = typeof raw.issueId === 'string' ? raw.issueId.trim() : ''
  const issueId =
    rawIssueId && SAFE_ISSUE_ID_PATTERN.test(rawIssueId) ? rawIssueId : ''

  return {
    id,
    text,
    type: VALID_TYPES.has(raw.type) ? raw.type : 'status_update',
    issueId,
    time:
      typeof raw.time === 'string' && raw.time.trim()
        ? raw.time.trim()
        : 'Recently',
    createdAt:
      typeof raw.createdAt === 'string' && raw.createdAt.trim()
        ? raw.createdAt.trim()
        : '',
    read: Boolean(raw.read),
  }
}

function deduplicateNotifications(list) {
  const seen = new Set()
  const result = []
  for (const item of list) {
    if (!item || seen.has(item.id)) continue
    seen.add(item.id)
    result.push({ ...item })
  }
  return result
}

function dispatchGovNotificationsUpdated(list) {
  if (typeof window === 'undefined') return
  window.dispatchEvent(
    new CustomEvent(GOV_NOTIFICATIONS_EVENT, {
      detail: deduplicateNotifications(list),
    })
  )
}

function saveGovNotificationsToStorage(list) {
  if (!isDemoGovNotificationsModeActive()) return
  try {
    sessionStorage.setItem(
      GOV_NOTIFICATIONS_STORAGE_KEY,
      JSON.stringify(list)
    )
  } catch {
    // Ignore sessionStorage quota or unavailable errors
  }
}

export function getGovernmentNotifications() {
  if (!isDemoGovNotificationsModeActive()) {
    return deduplicateNotifications(DEFAULT_GOVERNMENT_NOTIFICATIONS)
  }

  try {
    const raw = sessionStorage.getItem(GOV_NOTIFICATIONS_STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) {
        const normalized = parsed
          .map(normalizeGovernmentNotification)
          .filter(Boolean)
        return deduplicateNotifications(normalized)
      }
    }
  } catch {
    // Ignore malformed sessionStorage and fall back cleanly
  }

  return deduplicateNotifications(DEFAULT_GOVERNMENT_NOTIFICATIONS)
}

export function getGovernmentUnreadNotificationCount(
  notifications = getGovernmentNotifications()
) {
  return notifications.filter((item) => !item.read).length
}

export function markGovernmentNotificationRead(notificationId) {
  const current = getGovernmentNotifications()
  let changed = false
  const next = current.map((item) => {
    if (item.id === notificationId && !item.read) {
      changed = true
      return { ...item, read: true }
    }
    return item
  })

  if (changed && isDemoGovNotificationsModeActive()) {
    saveGovNotificationsToStorage(next)
    dispatchGovNotificationsUpdated(next)
  }

  return deduplicateNotifications(next)
}

export function markAllGovernmentNotificationsRead() {
  const current = getGovernmentNotifications()
  let changed = false
  const next = current.map((item) => {
    if (!item.read) {
      changed = true
      return { ...item, read: true }
    }
    return item
  })

  if (changed && isDemoGovNotificationsModeActive()) {
    saveGovNotificationsToStorage(next)
    dispatchGovNotificationsUpdated(next)
  }

  return deduplicateNotifications(next)
}

export function deleteGovernmentNotification(notificationId) {
  const current = getGovernmentNotifications()
  const next = current.filter((item) => item.id !== notificationId)

  if (next.length !== current.length && isDemoGovNotificationsModeActive()) {
    saveGovNotificationsToStorage(next)
    dispatchGovNotificationsUpdated(next)
  }

  return deduplicateNotifications(next)
}

export function resetDemoGovernmentNotifications() {
  if (!isDemoGovNotificationsModeActive()) {
    return deduplicateNotifications(DEFAULT_GOVERNMENT_NOTIFICATIONS)
  }
  try {
    sessionStorage.removeItem(GOV_NOTIFICATIONS_STORAGE_KEY)
  } catch {
    // Ignore storage errors
  }
  const defaults = deduplicateNotifications(DEFAULT_GOVERNMENT_NOTIFICATIONS)
  dispatchGovNotificationsUpdated(defaults)
  return defaults
}
