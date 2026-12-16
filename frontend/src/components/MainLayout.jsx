import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { Header } from './Header'
import { AICompanion } from './ai-companion/AICompanion'
import { exitDevPreview, isDevPreviewActive } from '../utils/devPreview'
import '../styles/dashboard.css'

export function MainLayout({ children, user }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const navigate = useNavigate()
  const showDevBanner = import.meta.env.DEV && isDevPreviewActive('citizen')

  function handleExitPreview() {
    exitDevPreview()
    navigate('/')
  }

  return (
    <div className="dashboard-shell">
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

        <Header onOpenSidebar={() => setSidebarOpen(true)} user={user} />

        <main className="dashboard-main">{children}</main>
      </div>

      <AICompanion portalRole="citizen" />
    </div>
  )
}
