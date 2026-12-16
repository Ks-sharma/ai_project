import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Activity,
  AlertOctagon,
  Bell,
  BellOff,
  Building2,
  Check,
  CheckCheck,
  CheckCircle2,
  FileBarChart2,
  Trash2,
} from 'lucide-react'
import { GovernmentLayout } from '../components/GovernmentLayout'
import {
  MOCK_GOVERNMENT_OFFICIAL,
  MOCK_MUNICIPALITY,
} from '../data/governmentDashboardMock'
import {
  GOV_NOTIFICATIONS_EVENT,
  deleteGovernmentNotification,
  getGovernmentNotifications,
  getGovernmentUnreadNotificationCount,
  getSafeGovernmentIssueRoute,
  isGovernmentInAppNotificationsEnabled,
  markAllGovernmentNotificationsRead,
  markGovernmentNotificationRead,
} from '../services/governmentNotificationsService'
import {
  GOV_SETTINGS_EVENT,
  getGovernmentSettings,
} from '../services/governmentSettingsService'
import { isDevPreviewActive } from '../utils/devPreview'

const GOV_TYPE_META = {
  critical_alert: {
    Icon: AlertOctagon,
    label: 'Critical Alert',
    toneClass: 'gov-notif-critical',
  },
  assignment: {
    Icon: Building2,
    label: 'Dispatch & Assignment',
    toneClass: 'notif-type-assignment',
  },
  status_update: {
    Icon: Activity,
    label: 'Status Update',
    toneClass: 'notif-type-status',
  },
  resolved: {
    Icon: CheckCircle2,
    label: 'Resolved',
    toneClass: 'notif-type-resolved',
  },
  system_summary: {
    Icon: FileBarChart2,
    label: 'Operations Summary',
    toneClass: 'notif-type-comment',
  },
}

export function GovernmentNotifications() {
  const navigate = useNavigate()
  const isDemo = import.meta.env.DEV && isDevPreviewActive('government')
  const [notifications, setNotifications] = useState(() =>
    getGovernmentNotifications()
  )
  const [filter, setFilter] = useState('all')
  const [feedback, setFeedback] = useState('')
  const [inAppEnabled, setInAppEnabled] = useState(() =>
    isGovernmentInAppNotificationsEnabled()
  )

  useEffect(() => {
    function handleGovNotificationsUpdated(event) {
      if (Array.isArray(event?.detail)) {
        setNotifications(event.detail)
      } else {
        setNotifications(getGovernmentNotifications())
      }
    }

    function handleGovSettingsUpdated(event) {
      if (event?.detail?.notifications) {
        setInAppEnabled(Boolean(event.detail.notifications.inApp))
      } else {
        setInAppEnabled(Boolean(getGovernmentSettings().notifications.inApp))
      }
    }

    window.addEventListener(
      GOV_NOTIFICATIONS_EVENT,
      handleGovNotificationsUpdated
    )
    window.addEventListener(GOV_SETTINGS_EVENT, handleGovSettingsUpdated)
    return () => {
      window.removeEventListener(
        GOV_NOTIFICATIONS_EVENT,
        handleGovNotificationsUpdated
      )
      window.removeEventListener(GOV_SETTINGS_EVENT, handleGovSettingsUpdated)
    }
  }, [])

  const unreadCount = useMemo(
    () => getGovernmentUnreadNotificationCount(notifications),
    [notifications]
  )
  const readCount = notifications.length - unreadCount

  const filteredNotifications = useMemo(() => {
    if (filter === 'unread') {
      return notifications.filter((item) => !item.read)
    }
    if (filter === 'read') {
      return notifications.filter((item) => item.read)
    }
    return notifications
  }, [notifications, filter])

  const filterOptions = [
    { value: 'all', label: 'All', count: notifications.length },
    { value: 'unread', label: 'Unread', count: unreadCount },
    { value: 'read', label: 'Read', count: readCount },
  ]

  function handleMarkRead(event, id) {
    event.stopPropagation()
    const next = markGovernmentNotificationRead(id)
    setNotifications(next)
    setFeedback('Notification marked as read.')
  }

  function handleMarkAllRead() {
    if (unreadCount === 0) return
    const next = markAllGovernmentNotificationsRead()
    setNotifications(next)
    setFeedback('All municipal notifications marked as read.')
  }

  function handleDelete(event, id) {
    event.stopPropagation()
    const next = deleteGovernmentNotification(id)
    setNotifications(next)
    setFeedback('Notification removed.')
  }

  function handleOpenNotification(item) {
    const targetRoute = getSafeGovernmentIssueRoute(item.issueId)
    if (!targetRoute) return
    if (!item.read) {
      const next = markGovernmentNotificationRead(item.id)
      setNotifications(next)
    }
    navigate(targetRoute)
  }

  function handleCardKeyDown(event, item) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      handleOpenNotification(item)
    }
  }

  return (
    <GovernmentLayout official={MOCK_GOVERNMENT_OFFICIAL}>
      <div className="dashboard-content">
        <section
          className="welcome-banner gov-welcome-banner"
          aria-label="Government notifications header"
        >
          <div>
            <div className="gov-context-row">
              <span className="welcome-eyebrow">MUNICIPAL NOTIFICATIONS</span>
              <span className="gov-scope-pill">
                <Building2 size={13} aria-hidden="true" />
                <span>{MOCK_MUNICIPALITY.name}</span>
              </span>
              {isDemo && (
                <span className="gov-demo-pill">Illustrative Demo Data</span>
              )}
            </div>
            <h1>Notifications</h1>
            <p>
              {unreadCount > 0
                ? `You have ${unreadCount} unread municipal alert${unreadCount === 1 ? '' : 's'}.`
                : 'You are all caught up — no unread municipal alerts.'}
            </p>
          </div>

          <button
            type="button"
            className="quick-action-btn"
            onClick={handleMarkAllRead}
            disabled={unreadCount === 0}
          >
            <CheckCheck size={17} aria-hidden="true" />
            <span>Mark all as read</span>
          </button>
        </section>

        {!inAppEnabled && (
          <div className="notifications-muted-banner" role="status">
            <BellOff size={18} aria-hidden="true" />
            <span>
              In-app header alerts are currently muted in your preferences.
            </span>
          </div>
        )}

        {feedback && (
          <div className="triage-success-banner" role="status">
            <CheckCircle2 size={17} aria-hidden="true" />
            <span>{feedback}</span>
          </div>
        )}

        <section
          className="details-card notifications-center-card"
          aria-labelledby="gov-notifications-heading"
        >
          <div className="notifications-toolbar">
            <div className="details-card-header">
              <Bell size={18} aria-hidden="true" />
              <h2 id="gov-notifications-heading">Operational Alerts</h2>
            </div>

            <div
              className="status-filter-group"
              role="group"
              aria-label="Filter municipal notifications by read status"
            >
              {filterOptions.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  className={`status-filter-pill ${filter === opt.value ? 'active' : ''}`}
                  onClick={() => setFilter(opt.value)}
                  aria-pressed={filter === opt.value}
                >
                  <span>{opt.label}</span>
                  <span className="filter-pill-count">{opt.count}</span>
                </button>
              ))}
            </div>
          </div>

          {filteredNotifications.length === 0 ? (
            <div className="notifications-empty-state" role="status">
              <span className="state-icon-circle" aria-hidden="true">
                <BellOff size={24} />
              </span>
              <h3>
                {notifications.length === 0
                  ? 'No municipal notifications'
                  : `No ${filter} notifications`}
              </h3>
              <p>
                {notifications.length === 0
                  ? 'Operational alerts and department updates will appear here.'
                  : 'Switch filters to view other municipal notifications.'}
              </p>
              {notifications.length > 0 && filter !== 'all' && (
                <button
                  type="button"
                  className="report-secondary-btn"
                  onClick={() => setFilter('all')}
                >
                  Show all notifications
                </button>
              )}
            </div>
          ) : (
            <ul className="notifications-page-list">
              {filteredNotifications.map((item) => {
                const meta =
                  GOV_TYPE_META[item.type] || GOV_TYPE_META.status_update
                const TypeIcon = meta.Icon
                const safeRoute = getSafeGovernmentIssueRoute(item.issueId)

                return (
                  <li
                    key={item.id}
                    className={`notification-center-item ${item.read ? 'is-read' : 'is-unread'}`}
                  >
                    <div
                      className={`notification-card-surface ${safeRoute ? 'is-clickable' : ''}`}
                      role={safeRoute ? 'button' : undefined}
                      tabIndex={safeRoute ? 0 : undefined}
                      aria-label={
                        safeRoute
                          ? `${item.text} Open issue ${item.issueId}`
                          : undefined
                      }
                      onClick={() =>
                        safeRoute ? handleOpenNotification(item) : undefined
                      }
                      onKeyDown={(e) =>
                        safeRoute ? handleCardKeyDown(e, item) : undefined
                      }
                    >
                      <span
                        className={`notification-type-icon ${meta.toneClass}`}
                        aria-hidden="true"
                      >
                        <TypeIcon size={18} />
                      </span>

                      <div className="notification-item-body">
                        <div className="notification-item-top">
                          <div className="notification-title-row">
                            <strong>{meta.label}</strong>
                            {!item.read && (
                              <span className="notification-unread-pill">
                                Unread
                              </span>
                            )}
                          </div>
                          <span className="notification-time-label">
                            {item.time}
                          </span>
                        </div>

                        <p className="notification-item-message">{item.text}</p>

                        <div className="notification-item-meta">
                          {item.issueId && (
                            <span className="tracking-id-chip">
                              {item.issueId}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="notification-item-actions">
                        {!item.read && (
                          <button
                            type="button"
                            className="notification-action-btn"
                            onClick={(e) => handleMarkRead(e, item.id)}
                            aria-label={`Mark notification ${item.id} as read`}
                          >
                            <Check size={14} aria-hidden="true" />
                            <span>Mark as read</span>
                          </button>
                        )}
                        <button
                          type="button"
                          className="notification-action-btn is-danger"
                          onClick={(e) => handleDelete(e, item.id)}
                          aria-label={`Delete notification ${item.id}`}
                        >
                          <Trash2 size={14} aria-hidden="true" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      </div>
    </GovernmentLayout>
  )
}
