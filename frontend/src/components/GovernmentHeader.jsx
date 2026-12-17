import { useEffect, useRef, useState } from 'react'
import { Bell, BellOff, Building2, Check, Menu } from 'lucide-react'
import { getGovernmentUser } from '../utils/sessionUser'

export function GovernmentHeader({
  onOpenSidebar,
  official = getGovernmentUser(),
}) {
  const [showNotifications, setShowNotifications] = useState(false)
  const notifications = []
  const notificationRef = useRef(null)
  const bellButtonRef = useRef(null)

  const unreadCount = notifications.length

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
          {official.municipalityName && (
            <span className="gov-municipality-chip">
              <Building2 size={13} aria-hidden="true" />
              <span>{official.municipalityName}</span>
            </span>
          )}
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
                      onClick={() => setNotifications([])}
                    >
                      <Check size={12} aria-hidden="true" />
                      <span>Mark read</span>
                    </button>
                  )}
                </div>
              </div>

              {notifications.length === 0 ? (
                <div className="notification-empty">
                  <BellOff size={18} aria-hidden="true" />
                  <p>No notifications yet.</p>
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

        <div className="header-profile">
          <span className="header-avatar" aria-hidden="true">
            {official.initials}
          </span>
          <div className="header-user-info">
            <span className="header-user-name">{official.name}</span>
            <span className="header-user-role">{official.title}</span>
          </div>
        </div>
      </div>
    </header>
  )
}
