import { AI_LANGUAGES, DEFAULT_AI_LANGUAGE } from './aiAssistantConfig'

const CHAT_KEY_PREFIX = 'civiclens_ai_chat_'
const LANG_KEY_PREFIX = 'civiclens_ai_lang_'
const VALID_LANG_CODES = new Set(AI_LANGUAGES.map((l) => l.code))
const VALID_ROLES = new Set(['citizen', 'government'])

function sanitizeAttachmentMeta(att) {
  if (!att || typeof att !== 'object') return null
  if (typeof att.name !== 'string' || !att.name) return null
  return {
    id: typeof att.id === 'string' ? att.id : `att-${Math.random().toString(36).slice(2, 8)}`,
    name: att.name,
    sizeLabel: typeof att.sizeLabel === 'string' ? att.sizeLabel : '',
    kind: att.kind === 'image' ? 'image' : 'pdf',
    type: typeof att.type === 'string' ? att.type : '',
    previewUrl: null,
    previewUnavailableAfterRefresh: att.kind === 'image',
  }
}

function sanitizeMessage(msg) {
  if (!msg || typeof msg !== 'object') return null
  if (msg.sender !== 'user' && msg.sender !== 'assistant') return null
  const text = typeof msg.text === 'string' ? msg.text : ''
  const attachments = Array.isArray(msg.attachments)
    ? msg.attachments.map(sanitizeAttachmentMeta).filter(Boolean)
    : []
  if (!text && attachments.length === 0) return null

  return {
    id:
      typeof msg.id === 'string'
        ? msg.id
        : `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    sender: msg.sender,
    text,
    timestamp: typeof msg.timestamp === 'string' ? msg.timestamp : '',
    attachments,
  }
}

export function loadRoleConversation(role) {
  if (!VALID_ROLES.has(role)) {
    return { messages: [], conversationId: null }
  }
  try {
    const raw = sessionStorage.getItem(`${CHAT_KEY_PREFIX}${role}`)
    if (!raw) return { messages: [], conversationId: null }
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') {
      return { messages: [], conversationId: null }
    }
    const messages = Array.isArray(parsed.messages)
      ? parsed.messages.map(sanitizeMessage).filter(Boolean)
      : []
    const conversationId =
      typeof parsed.conversationId === 'string' ? parsed.conversationId : null
    return { messages, conversationId }
  } catch {
    return { messages: [], conversationId: null }
  }
}

export function saveRoleConversation(role, { messages, conversationId }) {
  if (!VALID_ROLES.has(role)) return
  try {
    const safeMessages = (messages || []).map(sanitizeMessage).filter(Boolean)
    sessionStorage.setItem(
      `${CHAT_KEY_PREFIX}${role}`,
      JSON.stringify({
        conversationId: typeof conversationId === 'string' ? conversationId : null,
        messages: safeMessages,
      })
    )
  } catch {
    // Ignore sessionStorage quota or unavailable errors
  }
}

export function clearRoleConversation(role) {
  if (!VALID_ROLES.has(role)) return
  try {
    sessionStorage.removeItem(`${CHAT_KEY_PREFIX}${role}`)
  } catch {
    // Ignore storage errors
  }
}

export function loadRoleLanguage(role) {
  if (!VALID_ROLES.has(role)) return DEFAULT_AI_LANGUAGE
  try {
    const saved = sessionStorage.getItem(`${LANG_KEY_PREFIX}${role}`)
    return saved && VALID_LANG_CODES.has(saved) ? saved : DEFAULT_AI_LANGUAGE
  } catch {
    return DEFAULT_AI_LANGUAGE
  }
}

export function saveRoleLanguage(role, languageCode) {
  if (!VALID_ROLES.has(role) || !VALID_LANG_CODES.has(languageCode)) return
  try {
    sessionStorage.setItem(`${LANG_KEY_PREFIX}${role}`, languageCode)
  } catch {
    // Ignore storage errors
  }
}
