import axios from 'axios'

export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_AUTH_API_BASE_URL || ''
).trim().replace(/\/+$/, '')

export async function apiRequest(method, path, options = {}) {
  if (!API_BASE_URL) {
    throw new Error('This feature is not connected to a backend endpoint yet.')
  }

  let session = null
  try {
    session = JSON.parse(sessionStorage.getItem('civiclens_session') || 'null')
  } catch {
    session = null
  }

  const response = await axios.request({
    method,
    url: `${API_BASE_URL}${path}`,
    timeout: options.timeout ?? 15000,
    ...options,
    headers: {
      ...(options.headers || {}),
      ...(session?.access_token
        ? { Authorization: `Bearer ${session.access_token}` }
        : {}),
    },
  })
  return response.data
}

export function getApiErrorMessage(error, fallback) {
  const detail = error?.response?.data?.detail
  if (typeof detail === 'string') return detail
  if (Array.isArray(detail)) {
    const messages = detail.map((item) => item?.msg).filter(Boolean)
    if (messages.length) return messages.join(' ')
  }
  return fallback
}
