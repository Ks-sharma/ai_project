import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { Header } from './Header'
import { AICompanion } from './ai-companion/AICompanion'
import {
  CITIZEN_SETTINGS_EVENT,
  getCitizenSettings,
} from '../services/citizenSettingsService'
import { exitDevPreview, isDevPreviewActive } from '../utils/devPreview'
import '../styles/dashboard.css'

export function MainLayout({ children, user }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [settings, setSettings] = useState(() => getCitizenSettings())
  const navigate = useNavigate()
  const showDevBanner = import.meta.env.DEV && isDevPreviewActive('citizen')

  useEffect(() => {
    function handleSettingsUpdated(event) {
      if (event?.detail) {
        setSettings(event.detail)
      } else {
        setSettings(getCitizenSettings())
      }
    }

    window.addEventListener(CITIZEN_SETTINGS_EVENT, handleSettingsUpdated)
    return () => {
      window.removeEventListener(CITIZEN_SETTINGS_EVENT, handleSettingsUpdated)
    }
  }, [])

  function handleExitPreview() {
    exitDevPreview()
    navigate('/')
  }

  return (
    <div
      className="dashboard-shell"
      data-citizen-theme={settings.appearance.theme}
      data-citizen-font-size={settings.accessibility.fontSize}
      data-citizen-contrast={
        settings.accessibility.highContrast ? 'high' : 'normal'
      }
      data-citizen-motion={
        settings.accessibility.reducedMotion ? 'reduced' : 'normal'
      }
    >
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="dashboard-workspace">
        {showDevBanner && (
          <div className="dev-preview-banner" role="status">
            <div className="dev-preview-banner-text">
              <span className="dev-preview-banner-badge">DEV / DEMO MODE</span>
              <span>
                Previewing Citizen Dashboard with mock data. Backend
                authentication is not active.
              </span>
            </div>
            <button
              type="button"
              className="dev-preview-exit-btn"
              onClick={handleExitPreview}
            >
              Exit Preview
            </button>
          </div>
        )}

        <Header
          onOpenSidebar={() => setSidebarOpen(true)}
          user={user}
          inAppNotificationsEnabled={settings.notifications.inApp}
        />

        <main className="dashboard-main">{children}</main>
      </div>

      <AICompanion portalRole="citizen" />
    </div>
  )
}
