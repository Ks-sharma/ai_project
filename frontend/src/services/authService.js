import axios from 'axios'

const API_BASE_URL = (
  import.meta.env.VITE_AUTH_API_BASE_URL || import.meta.env.VITE_API_BASE_URL || ''
).trim().replace(/\/+$/, '')

function requireApiUrl() {
  if (!API_BASE_URL) {
    throw new Error('Backend URL is missing. Set VITE_AUTH_API_BASE_URL in frontend/.env.local.')
  }
}

/**
 * Sends a login request to the CivicLens backend API.
 *
 * Expected request payload:
 * {
 *   email: string (citizen) or employee_id: string (government),
 *   password: string,
 *   requested_role: 'citizen' | 'government'
 * }
 *
 * Note: Frontend role selection is only a requested role hint.
 * The backend must verify credentials, account status, actual role,
 * and administrator approval for government accounts.
 */
export async function loginUser({ email, employeeId, password, requestedRole }) {
  const payload = {
    password,
    requested_role: requestedRole,
    ...(requestedRole === 'government'
      ? { employee_id: employeeId.trim() }
      : { email: email.trim() }),
  }

  requireApiUrl()

  try {
    const response = await axios.post(`${API_BASE_URL}/auth/login`, payload, {
      headers: {
        'Content-Type': 'application/json',
      },
      timeout: 15000,
    })

    return response.data
  } catch (err) {
    if (err.response?.data?.detail) {
      throw new Error(err.response.data.detail)
    }
    if (err.response?.data?.message) {
      throw new Error(err.response.data.message)
    }
    if (err.response?.status === 401) {
      throw new Error('Invalid login ID or password.')
    }
    if (err.response?.status === 403) {
      throw new Error(
        'Your account is not authorized for this role or is pending administrator approval.'
      )
    }
    throw new Error('Unable to sign in right now. Please try again later.')
  }
}

/** Verify the email code automatically sent after a citizen password login. */
export async function verifyLoginOtp({ challengeId, otp }) {
  requireApiUrl()
  try {
    const response = await axios.post(
      `${API_BASE_URL}/auth/verify-otp`,
      { challenge_id: challengeId, otp },
      {
        headers: { 'Content-Type': 'application/json' },
        timeout: 15000,
      }
    )
    return response.data
  } catch (err) {
    if (err.response?.data?.detail) {
      throw new Error(err.response.data.detail)
    }
    throw new Error('Unable to verify the code right now. Please try again.')
  }
}

/** Ask the API to validate a stored bearer token and return its user identity. */
export async function getCurrentUser(accessToken) {
  requireApiUrl()
  const response = await axios.get(`${API_BASE_URL}/auth/me`, {
    headers: { Authorization: `Bearer ${accessToken}` },
    timeout: 15000,
  })
  return response.data
}

/**
 * Sends a citizen registration request to the CivicLens backend API.
 *
 * Expected conceptual request payload (subject to backend confirmation):
 * {
 *   full_name: string,
 *   email: string,
 *   phone: string,
 *   password: string
 * }
 *
 * Note: Only citizens can publicly register. Passwords are never stored in localStorage.
 */
export async function registerCitizen({ fullName, email, phone, password }) {
  const payload = {
    full_name: fullName.trim(),
    email: email.trim(),
    phone: phone.trim(),
    password,
  }

  requireApiUrl()

  try {
    const response = await axios.post(`${API_BASE_URL}/auth/register`, payload, {
      headers: {
        'Content-Type': 'application/json',
      },
      timeout: 15000,
    })

    return response.data
  } catch (err) {
    if (err.response?.data?.detail) {
      throw new Error(err.response.data.detail)
    }
    if (err.response?.data?.message) {
      throw new Error(err.response.data.message)
    }
    if (err.response?.status === 409) {
      throw new Error('An account with this email address already exists.')
    }
    if (err.response?.status === 400 || err.response?.status === 422) {
      throw new Error('Please check your registration details and try again.')
    }
    throw new Error('Unable to create account right now. Please try again later.')
  }
}
