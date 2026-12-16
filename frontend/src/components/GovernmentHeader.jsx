import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Bell, BellOff, Building2, Check, Menu } from 'lucide-react'
import { getGovernmentProfile } from '../services/governmentProfileService'
import {
  GOV_NOTIFICATIONS_EVENT,
  getGovernmentNotifications,
  getGovernmentUnreadNotificationCount,
  getSafeGovernmentIssueRoute,
  isGovernmentInAppNotificationsEnabled,
  markAllGovernmentNotificationsRead,
  markGovernmentNotificationRead,
} from '../services/governmentNotificationsService'

export function GovernmentHeader({
  onOpenSidebar,
  official,
  inAppNotificationsEnabled,
}) {
  const navigate = useNavigate()
  const activeOfficial = official || getGovernmentProfile()
  const [showNotifications, setShowNotifications] = useState(false)
  const [notifications, setNotifications] = useState(() =>
    getGovernmentNotifications()
  )
  const notificationRef = useRef(null)
  const bellButtonRef = useRef(null)

  const inAppEnabled =
    typeof inAppNotificationsEnabled === 'boolean'
      ? inAppNotificationsEnabled
      : isGovernmentInAppNotificationsEnabled()
  const rawUnreadCount = getGovernmentUnreadNotificationCount(notifications)
  const unreadCount = inAppEnabled ? rawUnreadCount : 0

  useEffect(() => {
    function handleGovNotificationsUpdated(event) {
      if (Array.isArray(event?.detail)) {
        setNotifications(event.detail)
      } else {
        setNotifications(getGovernmentNotifications())
      }
    }

    window.addEventListener(
      GOV_NOTIFICATIONS_EVENT,
      handleGovNotificationsUpdated
    )
    return () => {
      window.removeEventListener(
        GOV_NOTIFICATIONS_EVENT,
        handleGovNotificationsUpdated
      )
    }
  }, [])

  useEffect(() => {
    if (!showNotifications) return

    function handleClickOutside(event) {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target)
      ) {
        setShowNotifications(false)
      }
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setShowNotifications(false)
        bellButtonRef.current?.focus()
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [showNotifications])

  return (
    <header className="dashboard-header">
      <div className="header-left">
        <button
          type="button"
          className="header-menu-btn"
          onClick={onOpenSidebar}
          aria-label="Open navigation menu"
        >
          <Menu size={21} aria-hidden="true" />
        </button>

        <div className="header-welcome">
          <span className="header-welcome-label">Welcome back</span>
          <span className="gov-municipality-chip">
            <Building2 size={13} aria-hidden="true" />
            <span>{activeOfficial.municipalityName}</span>
          </span>
        </div>
      </div>

      <div className="header-right">
        <div className="notification-wrapper" ref={notificationRef}>
          <button
            ref={bellButtonRef}
            type="button"
            className="header-icon-btn"
            onClick={() => setShowNotifications((prev) => !prev)}
            aria-label={
              unreadCount > 0
                ? `Notifications (${unreadCount} unread)`
                : 'Notifications (no unread)'
            }
            aria-expanded={showNotifications}
            aria-haspopup="true"
          >
            <Bell size={19} aria-hidden="true" />
            {unreadCount > 0 && (
              <span className="notification-count-badge" aria-hidden="true">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div
              className="notification-popover"
              role="region"
              aria-label="Recent municipal notifications"
            >
              <div className="notification-popover-header">
                <strong>Notifications</strong>
                <div className="notification-header-actions">
                  <span className="notification-unread-text">
                    {unreadCount} unread
                  </span>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      className="notification-clear-btn"
                      onClick={() =>
                        setNotifications(markAllGovernmentNotificationsRead())
                      }
                    >
                      <Check size={12} aria-hidden="true" />
                      <span>Mark read</span>
                    </button>
                  )}
                </div>
              </div>

              {!inAppEnabled ? (
                <div className="notification-empty">
                  <BellOff size={18} aria-hidden="true" />
                  <p>In-app notifications are currently muted.</p>
                </div>
              ) : notifications.length === 0 ? (
                <div className="notification-empty">
                  <BellOff size={18} aria-hidden="true" />
                  <p>You&apos;re all caught up — no unread notifications.</p>
                </div>
              ) : (
                <ul className="notification-list">
                  {notifications.slice(0, 4).map((item) => {
                    const targetRoute = getSafeGovernmentIssueRoute(
                      item.issueId
                    )
                    return (
                      <li
                        key={item.id}
                        className={item.read ? 'is-read' : 'is-unread'}
                      >
                        <button
                          type="button"
                          className="notification-popover-item-btn"
                          onClick={() => {
                            if (!item.read) {
                              setNotifications(
                                markGovernmentNotificationRead(item.id)
                              )
                            }
                            setShowNotifications(false)
                            if (targetRoute) {
                              navigate(targetRoute)
                            }
                          }}
                        >
                          <div className="notification-popover-item-top">
                            <strong>
                              {item.issueId
                                ? `Issue ${item.issueId}`
                                : 'Municipal Update'}
                            </strong>
                            {!item.read && (
                              <span
                                className="notification-unread-dot"
                                aria-label="Unread"
                              />
                            )}
                          </div>
                          <p>{item.text}</p>
                          <span>{item.time}</span>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              )}

              <div className="notification-popover-footer">
                <Link
                  to="/government/notifications"
                  className="notification-view-all-link"
                  onClick={() => setShowNotifications(false)}
                >
                  View all notifications
                </Link>
              </div>
            </div>
          )}
        </div>

        <Link
          to="/government/profile"
          className="header-profile"
          aria-label={`Open profile for ${activeOfficial.name}`}
        >
          <span className="header-avatar" aria-hidden="true">
            {activeOfficial.initials}
          </span>
          <div className="header-user-info">
            <span className="header-user-name">{activeOfficial.name}</span>
            <span className="header-user-role">{activeOfficial.title}</span>
          </div>
        </Link>
      </div>
    </header>
  )
}
