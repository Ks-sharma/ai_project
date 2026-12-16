import { getDevPreviewRole } from './devPreview'
import { COMPANION_ANIMATION_STATES } from './aiAnimationController'

/**
 * Optional Spline 3D scene URL supplied via environment configuration.
 * Never invent or hardcode an unverified Spline URL.
 * Supply a real `.splinecode` URL via `VITE_SPLINE_SCENE_URL` when ready.
 */
export const SPLINE_SCENE_URL =
  import.meta.env.VITE_SPLINE_SCENE_URL?.trim() || ''

export const SPLINE_COMMUNITY_URL =
  'https://app.spline.design/community/file/17ec5be6-08d9-461d-aa33-f19f4c6dc35f'

export const COMPANION_STATES = COMPANION_ANIMATION_STATES

export const AI_LANGUAGES = [
  { code: 'en', label: 'English', speechLocale: 'en-IN' },
  { code: 'hi', label: 'Hindi', speechLocale: 'hi-IN' },
  { code: 'te', label: 'Telugu', speechLocale: 'te-IN' },
]

export const DEFAULT_AI_LANGUAGE = 'en'

export function getAILanguageOption(code) {
  return AI_LANGUAGES.find((lang) => lang.code === code) || AI_LANGUAGES[0]
}

/**
 * Configurable frontend attachment validation limits.
 * Final server-side limits must be confirmed with the FastAPI backend.
 */
export const AI_ATTACHMENT_CONFIG = {
  maxFiles: 5,
  maxFileSizeBytes: 10 * 1024 * 1024, // 10 MB
  acceptedImageTypes: ['image/jpeg', 'image/png', 'image/webp'],
  acceptedDocTypes: ['application/pdf'],
  acceptedExtensions: ['.jpg', '.jpeg', '.png', '.webp', '.pdf'],
  acceptAttr:
    'image/jpeg,image/png,image/webp,application/pdf,.jpg,.jpeg,.png,.webp,.pdf',
}

export function formatAttachmentSize(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) return '0 B'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function validateAssistantFiles(
  fileList,
  existingCount = 0,
  config = AI_ATTACHMENT_CONFIG
) {
  const files = Array.from(fileList || [])
  const accepted = []
  const errors = []
  let remainingSlots = Math.max(0, config.maxFiles - existingCount)

  for (const file of files) {
    const lowerName = (file.name || '').toLowerCase()
    const isImage =
      config.acceptedImageTypes.includes(file.type) ||
      ['.jpg', '.jpeg', '.png', '.webp'].some((ext) => lowerName.endsWith(ext))
    const isPdf =
      config.acceptedDocTypes.includes(file.type) || lowerName.endsWith('.pdf')

    if (!isImage && !isPdf) {
      errors.push(
        `"${file.name}" is not supported. Allowed: JPG, JPEG, PNG, WEBP, or PDF.`
      )
      continue
    }

    if (file.size > config.maxFileSizeBytes) {
      errors.push(
        `"${file.name}" exceeds the ${Math.round(config.maxFileSizeBytes / (1024 * 1024))} MB limit.`
      )
      continue
    }

    if (remainingSlots <= 0) {
      errors.push(
        `Maximum ${config.maxFiles} attachments allowed per message.`
      )
      break
    }

    remainingSlots -= 1
    accepted.push({
      id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      file,
      name: file.name,
      size: file.size,
      sizeLabel: formatAttachmentSize(file.size),
      type: file.type || (isPdf ? 'application/pdf' : 'image/jpeg'),
      kind: isImage ? 'image' : 'pdf',
      previewUrl: isImage ? URL.createObjectURL(file) : null,
    })
  }

  return { accepted, errors }
}

export const ROLE_ASSISTANT_CONFIG = {
  citizen: {
    role: 'citizen',
    portalLabel: 'Citizen Assistant',
    welcomeMessage:
      "Hi! I'm your CivicLens Assistant. How can I help improve your community today?",
    tooltipText: 'Ask CivicLens Assistant',
    suggestedPrompts: [
      'How do I report an issue?',
      'How can I track my complaint?',
      'What does Under Review mean?',
      'Which department handles water complaints?',
      'How do I update my report?',
    ],
  },
  government: {
    role: 'government',
    portalLabel: 'Municipal AI Companion',
    welcomeMessage:
      "Welcome! I'm your CivicLens Assistant. I can help you understand issue workflows and municipal operations.",
    tooltipText: 'Municipal AI Assistant',
    suggestedPrompts: [
      'Summarize the current issue workload.',
      'Explain issue priority levels.',
      'How do I assign an issue?',
      'Summarize department performance.',
      'Explain the analytics dashboard.',
    ],
  },
}

/**
 * Resolves the authenticated role from the active session or dev preview.
 * Never trusts URL query parameters or arbitrary client-side input.
 */
export function getAuthenticatedAssistantRole(portalRole = null) {
  if (import.meta.env.DEV) {
    const devRole = getDevPreviewRole()
    if (devRole === 'citizen' || devRole === 'government') {
      return devRole
    }
  }

  try {
    const rawSession = sessionStorage.getItem('civiclens_session')
    if (rawSession) {
      const parsed = JSON.parse(rawSession)
      if (parsed?.role === 'citizen' || parsed?.role === 'government') {
        return parsed.role
      }
    }
  } catch {
    // Ignore malformed session storage and fall through
  }

  if (portalRole === 'citizen' || portalRole === 'government') {
    return portalRole
  }

  return null
}

/**
 * Maps the current portal pathname to a compact page context identifier
 * for future AI assistant requests.
 */
export function getPageContextKey(pathname = '') {
  if (pathname.startsWith('/government/departments/')) {
    return 'government_department_details'
  }
  if (pathname === '/government/departments') {
    return 'government_departments'
  }
  if (pathname === '/government/analytics') {
    return 'government_analytics'
  }
  if (pathname.startsWith('/government/issues/')) {
    return 'government_issue_details'
  }
  if (pathname === '/government/issues') {
    return 'government_issues'
  }
  if (pathname === '/government/dashboard') {
    return 'government_dashboard'
  }
  if (pathname.startsWith('/issues/')) {
    return 'issue_details'
  }
  if (pathname === '/issues') {
    return 'issues'
  }
  if (pathname === '/report') {
    return 'report'
  }
  if (pathname === '/dashboard') {
    return 'dashboard'
  }
  return 'portal'
}
