import { NavLink, useNavigate } from 'react-router-dom'
import {
  Landmark,
  LayoutDashboard,
  FileText,
  BarChart3,
  Building2,
  Bell,
  Settings,
  LogOut,
  X,
} from 'lucide-react'
import { getGovernmentProfile } from '../services/governmentProfileService'
import { exitDevPreview } from '../utils/devPreview'

const GOV_NAV_ITEMS = [
  { to: '/government/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/government/issues', label: 'All Issues', icon: FileText },
  { to: '/government/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/government/departments', label: 'Departments', icon: Building2 },
  { to: '/government/notifications', label: 'Notifications', icon: Bell },
  { to: '/government/settings', label: 'Settings', icon: Settings },
]

export function GovernmentSidebar({ isOpen, onClose, official }) {
  const navigate = useNavigate()
  const activeOfficial = official || getGovernmentProfile()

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
        className={`dashboard-sidebar gov-sidebar ${isOpen ? 'open' : ''}`}
        aria-label="Government portal navigation"
      >
        <div className="sidebar-top">
          <div className="sidebar-brand-row">
            <NavLink
              to="/government/dashboard"
              className="sidebar-brand"
              onClick={onClose}
            >
              <span
                className="brand-icon sidebar-brand-icon"
                aria-hidden="true"
              >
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

          <span className="sidebar-section-label">GOVERNMENT PORTAL</span>

          <nav className="sidebar-nav">
            {GOV_NAV_ITEMS.map(({ to, label, icon: Icon }) => (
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
          <NavLink
            to="/government/profile"
            onClick={onClose}
            className={({ isActive }) =>
              `gov-sidebar-profile ${isActive ? 'active' : ''}`
            }
            aria-label={`Open profile for ${activeOfficial.name}`}
          >
            <span className="gov-sidebar-avatar" aria-hidden="true">
              {activeOfficial.initials}
            </span>
            <div className="gov-sidebar-profile-text">
              <strong>{activeOfficial.name}</strong>
              <span>{activeOfficial.title}</span>
            </div>
          </NavLink>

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
