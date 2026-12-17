import { useState } from 'react'
import { GovernmentSidebar } from './GovernmentSidebar'
import { GovernmentHeader } from './GovernmentHeader'
import { AICompanion } from './ai-companion/AICompanion'
import { getGovernmentUser } from '../utils/sessionUser'
import '../styles/dashboard.css'
import '../styles/government.css'

export function GovernmentLayout({ children, official = getGovernmentUser() }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="dashboard-shell">
      <GovernmentSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        official={official}
      />

      <div className="dashboard-workspace">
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
