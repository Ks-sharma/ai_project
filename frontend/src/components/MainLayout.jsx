import { useEffect, useState } from 'react'
import { Sidebar } from './Sidebar'
import { Header } from './Header'
import { AICompanion } from './ai-companion/AICompanion'
import {
  CITIZEN_SETTINGS_EVENT,
  getCitizenSettings,
} from '../services/citizenSettingsService'
import '../styles/dashboard.css'

export function MainLayout({ children, user }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [settings, setSettings] = useState(() => getCitizenSettings())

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
