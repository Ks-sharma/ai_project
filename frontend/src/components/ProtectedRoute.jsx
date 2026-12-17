import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { getCurrentUser } from '../services/authService'

/**
 * Protects citizen and government routes.
 *
 * - Production builds (`import.meta.env.DEV === false`): checks the stored bearer
 *   token with the backend and enforces the returned user type.
 * Development and production both require backend-validated authentication.
 */
export function ProtectedRoute({ children, requiredRole = 'citizen' }) {
  const [access, setAccess] = useState('checking')

  useEffect(() => {
    let cancelled = false

    async function validateSession() {
      let session
      try {
        session = JSON.parse(sessionStorage.getItem('civiclens_session') || 'null')
      } catch {
        session = null
      }

      if (!session?.access_token || session.role !== requiredRole) {
        setAccess('denied')
        return
      }

      try {
        const user = await getCurrentUser(session.access_token)
        const actualRole =
          user.user_type === 'citizen'
            ? 'citizen'
            : user.user_type === 'government_employee'
              ? 'government'
              : null
        if (!cancelled) {
          if (actualRole === requiredRole) {
            setAccess('allowed')
          } else {
            sessionStorage.removeItem('civiclens_session')
            setAccess('denied')
          }
        }
      } catch {
        if (!cancelled) {
          sessionStorage.removeItem('civiclens_session')
          setAccess('denied')
        }
      }
    }

    validateSession()
    return () => {
      cancelled = true
    }
  }, [requiredRole])

  if (access === 'checking') {
    return <div role="status" aria-live="polite">Checking your session…</div>
  }

  if (access === 'denied') {
    return <Navigate to="/" replace />
  }

  return children
}
