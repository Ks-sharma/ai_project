import { NavLink, useNavigate } from 'react-router-dom'
import {
  Landmark,
  LayoutDashboard,
  FileText,
  PlusCircle,
  Bell,
  User,
  Settings,
  LogOut,
  X,
} from 'lucide-react'
import { exitDevPreview } from '../utils/devPreview'

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/issues', label: 'Issues', icon: FileText },
  { to: '/report', label: 'Report an Issue', icon: PlusCircle },
  { to: '/notifications', label: 'Notifications', icon: Bell },
  { to: '/profile', label: 'Profile', icon: User },
  { to: '/settings', label: 'Settings', icon: Settings },
]

export function Sidebar({ isOpen, onClose }) {
  const navigate = useNavigate()

  function handleLogout() {
    sessionStorage.removeItem('civiclens_session')
    exitDevPreview()
    if (onClose) onClose()
    navigate('/')
  }

  return (
    <>
      {isOpen && (
        <div
          className="sidebar-backdrop"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`dashboard-sidebar ${isOpen ? 'open' : ''}`}
        aria-label="Primary navigation"
      >
        <div className="sidebar-top">
          <div className="sidebar-brand-row">
            <NavLink to="/dashboard" className="sidebar-brand" onClick={onClose}>
              <span className="brand-icon sidebar-brand-icon" aria-hidden="true">
                <Landmark size={21} />
              </span>
              <span className="sidebar-brand-name">CivicLens</span>
            </NavLink>

            <button
              type="button"
              className="sidebar-close-btn"
              onClick={onClose}
              aria-label="Close navigation menu"
            >
              <X size={20} aria-hidden="true" />
            </button>
          </div>

          <span className="sidebar-section-label">CITIZEN PORTAL</span>

          <nav className="sidebar-nav">
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                onClick={onClose}
                className={({ isActive }) =>
                  `sidebar-nav-link ${isActive ? 'active' : ''}`
                }
              >
                <Icon size={19} aria-hidden="true" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="sidebar-bottom">
          <button
            type="button"
            className="sidebar-logout-btn"
            onClick={handleLogout}
          >
            <LogOut size={19} aria-hidden="true" />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  )
}
