export const CITIZEN_NOTIFICATIONS_EVENT =
  'civiclens-citizen-notifications-updated'

export function getSafeCitizenIssueRoute(issueId) {
  const value = typeof issueId === 'string' ? issueId.trim() : ''
  return value && /^[A-Za-z0-9-]+$/.test(value) ? `/issues/${value}` : null
}

// No notification endpoint exists yet; never show fabricated activity.
export function getCitizenNotifications() {
  return []
}

export function getUnreadNotificationCount(notifications = []) {
  return notifications.filter((item) => !item.read).length
}

export function markNotificationAsRead() {
  return []
}

export function markAllNotificationsAsRead() {
  return []
}

export function deleteCitizenNotification() {
  return []
}
