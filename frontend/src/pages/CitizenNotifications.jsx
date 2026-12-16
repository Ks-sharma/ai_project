import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Activity,
  Bell,
  BellOff,
  Building2,
  Check,
  CheckCheck,
  CheckCircle2,
  MessageSquare,
  Trash2,
} from 'lucide-react'
import { MainLayout } from '../components/MainLayout'
import {
  CITIZEN_NOTIFICATIONS_EVENT,
  deleteCitizenNotification,
  getCitizenNotifications,
  getSafeCitizenIssueRoute,
  getUnreadNotificationCount,
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from '../services/citizenNotificationsService'
import {
  CITIZEN_SETTINGS_EVENT,
  getCitizenSettings,
} from '../services/citizenSettingsService'

const TYPE_META = {
  status_update: {
    Icon: Activity,
    label: 'Status Update',
    toneClass: 'notif-type-status',
  },
  assignment: {
    Icon: Building2,
    label: 'Assignment',
    toneClass: 'notif-type-assignment',
  },
  comment: {
    Icon: MessageSquare,
    label: 'Official Update',
    toneClass: 'notif-type-comment',
  },
  resolved: {
    Icon: CheckCircle2,
    label: 'Resolved',
    toneClass: 'notif-type-resolved',
  },
}

export function CitizenNotifications() {
  const navigate = useNavigate()
  const [notifications, setNotifications] = useState(() =>
    getCitizenNotifications()
  )
  const [filter, setFilter] = useState('all')
  const [inAppEnabled, setInAppEnabled] = useState(
    () => getCitizenSettings().notifications.inApp
  )
  const [feedback, setFeedback] = useState('')

  useEffect(() => {
    function handleNotificationsUpdated(event) {
      if (Array.isArray(event?.detail)) {
        setNotifications(event.detail)
      } else {
        setNotifications(getCitizenNotifications())
      }
    }

    function handleSettingsUpdated(event) {
      const next = event?.detail || getCitizenSettings()
      setInAppEnabled(Boolean(next?.notifications?.inApp))
    }

    window.addEventListener(
      CITIZEN_NOTIFICATIONS_EVENT,
      handleNotificationsUpdated
    )
    window.addEventListener(CITIZEN_SETTINGS_EVENT, handleSettingsUpdated)
    return () => {
      window.removeEventListener(
        CITIZEN_NOTIFICATIONS_EVENT,
        handleNotificationsUpdated
      )
      window.removeEventListener(CITIZEN_SETTINGS_EVENT, handleSettingsUpdated)
    }
  }, [])

  const unreadCount = useMemo(
    () => getUnreadNotificationCount(notifications),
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
    const next = markNotificationAsRead(id)
    setNotifications(next)
    setFeedback('Notification marked as read.')
  }

  function handleMarkAllRead() {
    if (unreadCount === 0) return
    const next = markAllNotificationsAsRead()
    setNotifications(next)
    setFeedback('All notifications marked as read.')
  }

  function handleDelete(event, id) {
    event.stopPropagation()
    const next = deleteCitizenNotification(id)
    setNotifications(next)
    setFeedback('Notification removed.')
  }

  function handleOpenNotification(item) {
    if (!item.read) {
      const next = markNotificationAsRead(item.id)
      setNotifications(next)
    }
    const targetRoute = getSafeCitizenIssueRoute(item.issueId)
    if (targetRoute) {
      navigate(targetRoute)
    }
  }

  function handleCardKeyDown(event, item) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      handleOpenNotification(item)
    }
  }

  return (
    <MainLayout>
      <div className="dashboard-content">
        <section
          className="welcome-banner"
          aria-label="Citizen notifications header"
        >
          <div>
            <span className="welcome-eyebrow">CITIZEN NOTIFICATIONS</span>
            <h1>Notifications</h1>
            <p>
              {unreadCount > 0
                ? `You have ${unreadCount} unread notification${unreadCount === 1 ? '' : 's'} across your civic reports.`
                : 'You are all caught up — no unread notifications.'}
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
              In-app header alerts are currently muted in your preferences.{' '}
              <Link to="/settings">Manage in Settings</Link>
            </span>
          </div>
        )}

        {feedback && (
          <div
            className="profile-feedback profile-feedback--success"
            role="status"
          >
            <CheckCircle2 size={18} aria-hidden="true" />
            <span>{feedback}</span>
          </div>
        )}

        <section
          className="details-card notifications-center-card"
          aria-labelledby="notifications-list-heading"
        >
          <div className="notifications-toolbar">
            <div className="details-card-header">
              <Bell size={18} aria-hidden="true" />
              <h2 id="notifications-list-heading">Activity Alerts</h2>
            </div>

            <div
              className="status-filter-group"
              role="group"
              aria-label="Filter notifications by read status"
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
                  ? 'No notifications yet'
                  : `No ${filter} notifications`}
              </h3>
              <p>
                {notifications.length === 0
                  ? 'Updates about your reported civic issues will appear here.'
                  : 'Try switching filters to view your other notifications.'}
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
                const meta = TYPE_META[item.type] || TYPE_META.status_update
                const TypeIcon = meta.Icon
                const safeRoute = getSafeCitizenIssueRoute(item.issueId)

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
                          ? `${item.title}. ${item.message} Open issue ${item.issueId}`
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
                            <strong>{item.title}</strong>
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

                        <p className="notification-item-message">
                          {item.message}
                        </p>

                        <div className="notification-item-meta">
                          <span className="notification-type-label">
                            {meta.label}
                          </span>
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
                            aria-label={`Mark "${item.title}" as read`}
                          >
                            <Check size={14} aria-hidden="true" />
                            <span>Mark as read</span>
                          </button>
                        )}
                        <button
                          type="button"
                          className="notification-action-btn is-danger"
                          onClick={(e) => handleDelete(e, item.id)}
                          aria-label={`Delete "${item.title}"`}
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
    </MainLayout>
  )
}
