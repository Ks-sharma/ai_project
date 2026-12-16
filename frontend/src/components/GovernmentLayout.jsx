import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { GovernmentSidebar } from './GovernmentSidebar'
import { GovernmentHeader } from './GovernmentHeader'
import { AICompanion } from './ai-companion/AICompanion'
import {
  GOV_PROFILE_EVENT,
  getGovernmentProfile,
} from '../services/governmentProfileService'
import {
  GOV_SETTINGS_EVENT,
  getGovernmentSettings,
} from '../services/governmentSettingsService'
import { exitDevPreview, isDevPreviewActive } from '../utils/devPreview'
import '../styles/dashboard.css'
import '../styles/government.css'

export function GovernmentLayout({ children, official }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [storedProfile, setStoredProfile] = useState(() =>
    getGovernmentProfile()
  )
  const [settings, setSettings] = useState(() => getGovernmentSettings())
  const navigate = useNavigate()
  const showDevBanner =
    import.meta.env.DEV && isDevPreviewActive('government')

  useEffect(() => {
    function handleGovProfileUpdated(event) {
      if (event?.detail) {
        setStoredProfile(event.detail)
      } else {
        setStoredProfile(getGovernmentProfile())
      }
    }

    function handleGovSettingsUpdated(event) {
      if (event?.detail) {
        setSettings(event.detail)
      } else {
        setSettings(getGovernmentSettings())
      }
    }

    window.addEventListener(GOV_PROFILE_EVENT, handleGovProfileUpdated)
    window.addEventListener(GOV_SETTINGS_EVENT, handleGovSettingsUpdated)
    return () => {
      window.removeEventListener(GOV_PROFILE_EVENT, handleGovProfileUpdated)
      window.removeEventListener(GOV_SETTINGS_EVENT, handleGovSettingsUpdated)
    }
  }, [])

  const activeOfficial = official || storedProfile

  function handleExitPreview() {
    exitDevPreview()
    navigate('/')
  }

  return (
    <div
      className="dashboard-shell"
      data-gov-theme={settings.appearance.theme}
      data-gov-font-size={settings.accessibility.fontSize}
      data-gov-contrast={settings.accessibility.highContrast ? 'high' : 'normal'}
      data-gov-motion={
        settings.accessibility.reducedMotion ? 'reduced' : 'normal'
      }
    >
      <GovernmentSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        official={activeOfficial}
      />

      <div className="dashboard-workspace">
        {showDevBanner && (
          <div className="dev-preview-banner" role="status">
            <div className="dev-preview-banner-text">
              <span className="dev-preview-banner-badge">DEV / DEMO MODE</span>
              <span>
                Previewing Government Portal with illustrative mock data.
                Backend authorization is not active.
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

        <GovernmentHeader
          onOpenSidebar={() => setSidebarOpen(true)}
          official={activeOfficial}
          inAppNotificationsEnabled={settings.notifications.inApp}
        />

        <main className="dashboard-main">{children}</main>
      </div>

      <AICompanion portalRole="government" />
    </div>
  )
}
