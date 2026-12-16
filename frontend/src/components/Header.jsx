import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bell, BellOff, Check, Menu } from 'lucide-react'
import { MOCK_NOTIFICATIONS } from '../data/citizenDashboardMock'
import { getCitizenProfile } from '../services/citizenProfileService'

export function Header({
  onOpenSidebar,
  user,
  inAppNotificationsEnabled = true,
}) {
  const activeUser = user || getCitizenProfile()
  const [showNotifications, setShowNotifications] = useState(false)
  const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS)
  const notificationRef = useRef(null)
  const bellButtonRef = useRef(null)

  const unreadCount = inAppNotificationsEnabled ? notifications.length : 0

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
          <span className="header-welcome-sub">{activeUser.neighborhood}</span>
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
              aria-label="Recent notifications"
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
                      onClick={() => setNotifications([])}
                    >
                      <Check size={12} aria-hidden="true" />
                      <span>Mark read</span>
                    </button>
                  )}
                </div>
              </div>

              {!inAppNotificationsEnabled ? (
                <div className="notification-empty">
                  <BellOff size={18} aria-hidden="true" />
                  <p>
                    In-app notifications are muted.{' '}
                    <Link to="/settings" onClick={() => setShowNotifications(false)}>
                      Manage in Settings
                    </Link>
                  </p>
                </div>
              ) : unreadCount === 0 ? (
                <div className="notification-empty">
                  <BellOff size={18} aria-hidden="true" />
                  <p>You&apos;re all caught up — no unread notifications.</p>
                </div>
              ) : (
                <ul className="notification-list">
                  {notifications.map((item) => (
                    <li key={item.id}>
                      <p>{item.text}</p>
                      <span>{item.time}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        <Link
          to="/profile"
          className="header-profile"
          aria-label={`Open profile for ${activeUser.name}`}
        >
          <span className="header-avatar" aria-hidden="true">
            {activeUser.initials}
          </span>
          <div className="header-user-info">
            <span className="header-user-name">{activeUser.name}</span>
            <span className="header-user-role">Citizen</span>
          </div>
        </Link>
      </div>
    </header>
  )
}
