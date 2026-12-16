const API_BASE_URL = import.meta.env.VITE_API_BASE_URL?.trim() || ''

export const CITIZEN_NOTIFICATIONS_STORAGE_KEY =
  'civiclens_demo_citizen_notifications_v1'
export const CITIZEN_NOTIFICATIONS_EVENT =
  'civiclens-citizen-notifications-updated'

const VALID_TYPES = new Set([
  'status_update',
  'assignment',
  'comment',
  'resolved',
])

const SAFE_ISSUE_ID_PATTERN = /^[A-Za-z0-9-]+$/

export function isDemoNotificationsModeActive() {
  return !API_BASE_URL
}

export function getSafeCitizenIssueRoute(issueId) {
  const trimmed = typeof issueId === 'string' ? issueId.trim() : ''
  if (!trimmed || !SAFE_ISSUE_ID_PATTERN.test(trimmed)) {
    return null
  }
  return `/issues/${trimmed}`
}

export const DEFAULT_CITIZEN_NOTIFICATIONS = [
  {
    id: 'n1',
    title: 'Status Updated to In Progress',
    message: 'Issue CL-2048 status updated to In Progress.',
    time: '2h ago',
    createdAt: '2026-12-16T10:30:00Z',
    read: false,
    type: 'status_update',
    issueId: 'CL-2048',
  },
  {
    id: 'n2',
    title: 'Department Assigned',
    message:
      'Issue CL-2041 has been assigned to Roads and Infrastructure for inspection.',
    time: '6h ago',
    createdAt: '2026-12-16T06:30:00Z',
    read: false,
    type: 'assignment',
    issueId: 'CL-2041',
  },
  {
    id: 'n3',
    title: 'Official Review Remark',
    message:
      'Sanitation desk added a field verification update on issue CL-2029.',
    time: '1d ago',
    createdAt: '2026-12-15T14:15:00Z',
    read: false,
    type: 'comment',
    issueId: 'CL-2029',
  },
  {
    id: 'n4',
    title: 'Issue Marked Resolved',
    message: 'Issue CL-2035 has been marked Resolved.',
    time: '3d ago',
    createdAt: '2026-12-13T16:45:00Z',
    read: true,
    type: 'resolved',
    issueId: 'CL-2035',
  },
  {
    id: 'n5',
    title: 'Report Logged for Review',
    message: 'Issue CL-2024 was received and queued for municipal triage.',
    time: '5d ago',
    createdAt: '2026-12-11T09:20:00Z',
    read: true,
    type: 'status_update',
    issueId: 'CL-2024',
  },
]

function normalizeNotification(raw) {
  if (!raw || typeof raw !== 'object') return null
  const id = typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : null
  const message =
    typeof raw.message === 'string' && raw.message.trim()
      ? raw.message.trim()
      : typeof raw.text === 'string' && raw.text.trim()
        ? raw.text.trim()
        : null
  if (!id || !message) return null

  const issueId =
    typeof raw.issueId === 'string' &&
    SAFE_ISSUE_ID_PATTERN.test(raw.issueId.trim())
      ? raw.issueId.trim()
      : ''

  return {
    id,
    title:
      typeof raw.title === 'string' && raw.title.trim()
        ? raw.title.trim()
        : 'CivicLens Update',
    message,
    time:
      typeof raw.time === 'string' && raw.time.trim()
        ? raw.time.trim()
        : 'Recently',
    createdAt:
      typeof raw.createdAt === 'string' && raw.createdAt.trim()
        ? raw.createdAt.trim()
        : '',
    read: Boolean(raw.read),
    type: VALID_TYPES.has(raw.type) ? raw.type : 'status_update',
    issueId,
  }
}

function cloneNotifications(list) {
  return list.map((item) => ({ ...item }))
}

function dispatchNotificationsUpdated(list) {
  if (typeof window === 'undefined') return
  window.dispatchEvent(
    new CustomEvent(CITIZEN_NOTIFICATIONS_EVENT, {
      detail: cloneNotifications(list),
    })
  )
}

function saveNotificationsToStorage(list) {
  if (!isDemoNotificationsModeActive()) return
  try {
    sessionStorage.setItem(
      CITIZEN_NOTIFICATIONS_STORAGE_KEY,
      JSON.stringify(list)
    )
  } catch {
    // Ignore sessionStorage quota or unavailable errors
  }
}

export function getCitizenNotifications() {
  if (!isDemoNotificationsModeActive()) {
    return cloneNotifications(DEFAULT_CITIZEN_NOTIFICATIONS)
  }

  try {
    const raw = sessionStorage.getItem(CITIZEN_NOTIFICATIONS_STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) {
        return parsed.map(normalizeNotification).filter(Boolean)
      }
    }
  } catch {
    // Ignore malformed sessionStorage and fall back cleanly
  }

  return cloneNotifications(DEFAULT_CITIZEN_NOTIFICATIONS)
}

export function getUnreadNotificationCount(notifications = getCitizenNotifications()) {
  return notifications.filter((item) => !item.read).length
}

export function markNotificationAsRead(id) {
  const current = getCitizenNotifications()
  let changed = false
  const next = current.map((item) => {
    if (item.id === id && !item.read) {
      changed = true
      return { ...item, read: true }
    }
    return item
  })

  if (changed && isDemoNotificationsModeActive()) {
    saveNotificationsToStorage(next)
    dispatchNotificationsUpdated(next)
  }

  return cloneNotifications(next)
}

export function markAllNotificationsAsRead() {
  const current = getCitizenNotifications()
  let changed = false
  const next = current.map((item) => {
    if (!item.read) {
      changed = true
      return { ...item, read: true }
    }
    return item
  })

  if (changed && isDemoNotificationsModeActive()) {
    saveNotificationsToStorage(next)
    dispatchNotificationsUpdated(next)
  }

  return cloneNotifications(next)
}

export function deleteCitizenNotification(id) {
  const current = getCitizenNotifications()
  const next = current.filter((item) => item.id !== id)

  if (next.length !== current.length && isDemoNotificationsModeActive()) {
    saveNotificationsToStorage(next)
    dispatchNotificationsUpdated(next)
  }

  return cloneNotifications(next)
}

export function resetDemoCitizenNotifications() {
  if (!isDemoNotificationsModeActive()) return cloneNotifications(DEFAULT_CITIZEN_NOTIFICATIONS)
  try {
    sessionStorage.removeItem(CITIZEN_NOTIFICATIONS_STORAGE_KEY)
  } catch {
    // Ignore storage errors
  }
  const defaults = cloneNotifications(DEFAULT_CITIZEN_NOTIFICATIONS)
  dispatchNotificationsUpdated(defaults)
  return defaults
}
