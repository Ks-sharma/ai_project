import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL?.trim() || ''
const AI_ASSISTANT_ENDPOINT =
  import.meta.env.VITE_AI_ASSISTANT_ENDPOINT?.trim() || ''

/**
 * Sends a message to the CivicLens AI Assistant backend when configured.
 *
 * Proposed request contract (subject to backend confirmation):
 * {
 *   message: string,
 *   conversation_id: string | null,
 *   context: {
 *     role: 'citizen' | 'government',
 *     page: string
 *   }
 * }
 *
 * Proposed response contract (subject to backend confirmation):
 * {
 *   conversation_id: string,
 *   message: string,
 *   suggestions: string[]
 * }
 *
 * Note: This service does not fabricate AI responses. Until the backend
 * endpoint is configured, it surfaces an explicit unavailable state.
 */
export function isAIAssistantConfigured() {
  return Boolean(API_BASE_URL && AI_ASSISTANT_ENDPOINT)
}

export async function sendAssistantMessage({
  message,
  attachments = [],
  conversationId = null,
  context = {},
}) {
  const trimmedMessage = typeof message === 'string' ? message.trim() : ''
  const hasAttachments = Array.isArray(attachments) && attachments.length > 0
  if (!trimmedMessage && !hasAttachments) {
    const error = new Error('Please enter a message or attach a file before sending.')
    error.code = 'EMPTY_MESSAGE'
    throw error
  }

  if (!isAIAssistantConfigured()) {
    // Brief delay so loading/thinking UI states can be observed cleanly
    await new Promise((resolve) => setTimeout(resolve, 450))
    const error = new Error(
      'CivicLens AI service is not connected yet. Backend integration is pending—no live AI response or server upload is available in demo mode.'
    )
    error.code = 'AI_BACKEND_NOT_CONFIGURED'
    throw error
  }

  const endpointUrl = `${API_BASE_URL.replace(/\/$/, '')}/${AI_ASSISTANT_ENDPOINT.replace(/^\//, '')}`
  const payload = {
    message: trimmedMessage,
    conversation_id: conversationId,
    attachments: (attachments || []).map((att) => ({
      name: att.name,
      type: att.type,
      size: att.size,
    })),
    context: {
      role: context.role || 'citizen',
      page: context.page || 'portal',
      language: context.language || 'en',
    },
  }

  const headers = {
    'Content-Type': 'application/json',
  }

  try {
    const rawSession = sessionStorage.getItem('civiclens_session')
    if (rawSession) {
      const session = JSON.parse(rawSession)
      if (session?.access_token) {
        headers.Authorization = `Bearer ${session.access_token}`
      }
    }
  } catch {
    // Proceed without Authorization header if session cannot be parsed
  }

  try {
    const response = await axios.post(endpointUrl, payload, {
      headers,
      timeout: 20000,
    })

    const data = response.data
    if (!data || typeof data.message !== 'string' || !data.message.trim()) {
      const invalidError = new Error(
        'Received an unexpected response from the AI service.'
      )
      invalidError.code = 'INVALID_AI_RESPONSE'
      throw invalidError
    }

    return {
      conversationId: data.conversation_id ?? conversationId ?? null,
      message: data.message,
      suggestions: Array.isArray(data.suggestions) ? data.suggestions : [],
    }
  } catch (err) {
    if (err.code === 'INVALID_AI_RESPONSE') {
      throw err
    }
    if (err.response?.data?.detail) {
      throw new Error(err.response.data.detail)
    }
    if (err.response?.data?.message) {
      throw new Error(err.response.data.message)
    }
    if (err.response?.status === 401 || err.response?.status === 403) {
      throw new Error(
        'You are not authorized to access the CivicLens AI assistant.'
      )
    }
    throw new Error(
      'Unable to reach the CivicLens AI assistant right now. Please try again.'
    )
  }
}
