import { Suspense, lazy } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { LandingPage } from './pages/LandingPage'
import { LoginPage } from './pages/LoginPage'
import { RegisterPage } from './pages/RegisterPage'
import { TermsPage } from './pages/TermsPage'
import { PrivacyPage } from './pages/PrivacyPage'
import { CitizenDashboard } from './pages/CitizenDashboard'
import { MyIssues } from './pages/MyIssues'
import { IssueDetails } from './pages/IssueDetails'
import { ReportIssue } from './pages/ReportIssue'
import { CitizenProfile } from './pages/CitizenProfile'
import { CitizenSettings } from './pages/CitizenSettings'
import { CitizenNotifications } from './pages/CitizenNotifications'
import { GovernmentDashboard } from './pages/GovernmentDashboard'
import { GovernmentIssues } from './pages/GovernmentIssues'
import { GovernmentIssueDetails } from './pages/GovernmentIssueDetails'
import { GovernmentAnalytics } from './pages/GovernmentAnalytics'
import { GovernmentDepartments } from './pages/GovernmentDepartments'
import { GovernmentDepartmentDetails } from './pages/GovernmentDepartmentDetails'
import { ProtectedRoute } from './components/ProtectedRoute'
import './App.css'

const DevRobotPreview = import.meta.env.DEV
  ? lazy(() =>
      import('./pages/DevRobotPreview').then((m) => ({
        default: m.DevRobotPreview,
      }))
    )
  : null

function App() {
  return (
    <Routes>
      {/* Public Landing & Auth Routes */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/terms" element={<TermsPage />} />
      <Route path="/privacy" element={<PrivacyPage />} />

      {/* Citizen Portal Routes */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute requiredRole="citizen">
            <CitizenDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/issues"
        element={
          <ProtectedRoute requiredRole="citizen">
            <MyIssues />
          </ProtectedRoute>
        }
      />
      <Route
        path="/issues/:issueId"
        element={
          <ProtectedRoute requiredRole="citizen">
            <IssueDetails />
          </ProtectedRoute>
        }
      />
      <Route
        path="/report"
        element={
          <ProtectedRoute requiredRole="citizen">
            <ReportIssue />
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute requiredRole="citizen">
            <CitizenProfile />
          </ProtectedRoute>
        }
      />
      <Route
        path="/settings"
        element={
          <ProtectedRoute requiredRole="citizen">
            <CitizenSettings />
          </ProtectedRoute>
        }
      />
      <Route
        path="/notifications"
        element={
          <ProtectedRoute requiredRole="citizen">
            <CitizenNotifications />
          </ProtectedRoute>
        }
      />

      {/* Government Official Portal Routes */}
      <Route
        path="/government/dashboard"
        element={
          <ProtectedRoute requiredRole="government">
            <GovernmentDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/government/issues"
        element={
          <ProtectedRoute requiredRole="government">
            <GovernmentIssues />
          </ProtectedRoute>
        }
      />
      <Route
        path="/government/issues/:issueId"
        element={
          <ProtectedRoute requiredRole="government">
            <GovernmentIssueDetails />
          </ProtectedRoute>
        }
      />
      <Route
        path="/government/analytics"
        element={
          <ProtectedRoute requiredRole="government">
            <GovernmentAnalytics />
          </ProtectedRoute>
        }
      />
      <Route
        path="/government/departments"
        element={
          <ProtectedRoute requiredRole="government">
            <GovernmentDepartments />
          </ProtectedRoute>
        }
      />
      <Route
        path="/government/departments/:departmentId"
        element={
          <ProtectedRoute requiredRole="government">
            <GovernmentDepartmentDetails />
          </ProtectedRoute>
        }
      />

      {import.meta.env.DEV && DevRobotPreview && (
        <Route
          path="/dev/robot-preview"
          element={
            <Suspense fallback={null}>
              <DevRobotPreview />
            </Suspense>
          }
        />
      )}

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
