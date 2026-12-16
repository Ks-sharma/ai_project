import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL?.trim() || ''

/**
 * Sends a login request to the CivicLens backend API.
 *
 * Expected request payload:
 * {
 *   email: string,
 *   password: string,
 *   requested_role: 'citizen' | 'government'
 * }
 *
 * Note: Frontend role selection is only a requested role hint.
 * The backend must verify credentials, account status, actual role,
 * and administrator approval for government accounts.
 */
export async function loginUser({ email, password, requestedRole }) {
  const payload = {
    email: email.trim(),
    password,
    requested_role: requestedRole,
  }

  if (!API_BASE_URL) {
    // Brief delay to allow loading state and duplicate-submission protection to be exercised
    await new Promise((resolve) => setTimeout(resolve, 600))
    const error = new Error(
      'Authentication service is not connected yet. Backend API integration is pending.'
    )
    error.code = 'BACKEND_NOT_CONFIGURED'
    throw error
  }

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
      throw new Error('Invalid email address or password.')
    }
    if (err.response?.status === 403) {
      throw new Error(
        'Your account is not authorized for this role or is pending administrator approval.'
      )
    }
    throw new Error('Unable to sign in right now. Please try again later.')
  }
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

  if (!API_BASE_URL) {
    // Brief delay to allow loading state and duplicate-submission protection to be exercised
    await new Promise((resolve) => setTimeout(resolve, 600))
    const error = new Error(
      'Registration service is not connected yet. Backend API integration is pending.'
    )
    error.code = 'BACKEND_NOT_CONFIGURED'
    throw error
  }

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
