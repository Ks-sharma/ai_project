import { Navigate } from 'react-router-dom'
import { isDevPreviewActive } from '../utils/devPreview'

/**
 * Protects citizen and government routes.
 *
 * - Production builds (`import.meta.env.DEV === false`): always requires a valid
 *   authenticated `civiclens_session` matching `requiredRole`.
 * - Development mode (`import.meta.env.DEV === true`): also permits access when
 *   the explicit development-only preview flag matches `requiredRole`
 *   (citizen preview cannot access government routes and vice versa).
 */
export function ProtectedRoute({ children, requiredRole = 'citizen' }) {
  if (import.meta.env.DEV && isDevPreviewActive(requiredRole)) {
    return children
  }

  const rawSession = sessionStorage.getItem('civiclens_session')
  if (!rawSession) {
    return <Navigate to="/" replace />
  }

  let session = null
  try {
    session = JSON.parse(rawSession)
  } catch {
    session = null
  }

  if (!session || (requiredRole && session.role !== requiredRole)) {
    return <Navigate to="/" replace />
  }

  return children
}
