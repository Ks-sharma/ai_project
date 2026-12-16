import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { GovernmentSidebar } from './GovernmentSidebar'
import { GovernmentHeader } from './GovernmentHeader'
import { AICompanion } from './ai-companion/AICompanion'
import { exitDevPreview, isDevPreviewActive } from '../utils/devPreview'
import '../styles/dashboard.css'
import '../styles/government.css'

export function GovernmentLayout({ children, official }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const navigate = useNavigate()
  const showDevBanner =
    import.meta.env.DEV && isDevPreviewActive('government')

  function handleExitPreview() {
    exitDevPreview()
    navigate('/')
  }

  return (
    <div className="dashboard-shell">
      <GovernmentSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        official={official}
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
          official={official}
        />

        <main className="dashboard-main">{children}</main>
      </div>

      <AICompanion portalRole="government" />
    </div>
  )
}
