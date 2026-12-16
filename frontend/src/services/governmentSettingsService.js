import { AI_LANGUAGES, DEFAULT_AI_LANGUAGE } from '../utils/aiAssistantConfig'
import {
  loadRoleLanguage,
  saveRoleLanguage,
} from '../utils/aiConversationStorage'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL?.trim() || ''

export const GOV_SETTINGS_STORAGE_KEY = 'civiclens_demo_gov_settings_v1'
export const GOV_SETTINGS_EVENT = 'civiclens-gov-settings-updated'

export const VALID_GOV_LANGUAGES = new Set(AI_LANGUAGES.map((l) => l.code))
export const VALID_GOV_FONT_SIZES = new Set(['small', 'medium', 'large'])
export const VALID_GOV_THEMES = new Set(['light', 'dark'])

export const DEFAULT_GOVERNMENT_SETTINGS = {
  language: DEFAULT_AI_LANGUAGE,
  notifications: {
    email: true,
    sms: true,
    inApp: true,
  },
  accessibility: {
    fontSize: 'medium',
    reducedMotion: false,
    highContrast: false,
  },
  appearance: {
    theme: 'light',
  },
}

export function isDemoGovSettingsModeActive() {
  return !API_BASE_URL
}

function cloneGovSettings(settings) {
  return {
    language: settings.language,
    notifications: { ...settings.notifications },
    accessibility: { ...settings.accessibility },
    appearance: { ...settings.appearance },
  }
}

export function normalizeGovernmentSettings(raw = {}) {
  const safe = raw && typeof raw === 'object' ? raw : {}
  const notif =
    safe.notifications && typeof safe.notifications === 'object'
      ? safe.notifications
      : {}
  const a11y =
    safe.accessibility && typeof safe.accessibility === 'object'
      ? safe.accessibility
      : {}
  const app =
    safe.appearance && typeof safe.appearance === 'object'
      ? safe.appearance
      : {}

  const language = VALID_GOV_LANGUAGES.has(safe.language)
    ? safe.language
    : DEFAULT_GOVERNMENT_SETTINGS.language

  const fontSize = VALID_GOV_FONT_SIZES.has(a11y.fontSize)
    ? a11y.fontSize
    : DEFAULT_GOVERNMENT_SETTINGS.accessibility.fontSize

  const theme = VALID_GOV_THEMES.has(app.theme)
    ? app.theme
    : DEFAULT_GOVERNMENT_SETTINGS.appearance.theme

  return {
    language,
    notifications: {
      email:
        typeof notif.email === 'boolean'
          ? notif.email
          : DEFAULT_GOVERNMENT_SETTINGS.notifications.email,
      sms:
        typeof notif.sms === 'boolean'
          ? notif.sms
          : DEFAULT_GOVERNMENT_SETTINGS.notifications.sms,
      inApp:
        typeof notif.inApp === 'boolean'
          ? notif.inApp
          : DEFAULT_GOVERNMENT_SETTINGS.notifications.inApp,
    },
    accessibility: {
      fontSize,
      reducedMotion: Boolean(a11y.reducedMotion),
      highContrast: Boolean(a11y.highContrast),
    },
    appearance: {
      theme,
    },
  }
}

export function validateGovernmentSettings(settings) {
  if (!settings || typeof settings !== 'object') {
    return { isValid: false, error: 'Invalid settings payload.' }
  }
  if (!VALID_GOV_LANGUAGES.has(settings.language)) {
    return { isValid: false, error: 'Please select a supported language.' }
  }
  if (!VALID_GOV_FONT_SIZES.has(settings.accessibility?.fontSize)) {
    return { isValid: false, error: 'Please select a valid font size.' }
  }
  if (!VALID_GOV_THEMES.has(settings.appearance?.theme)) {
    return { isValid: false, error: 'Please select a valid appearance theme.' }
  }
  return { isValid: true, error: '' }
}

function dispatchGovSettingsUpdated(settings) {
  if (typeof window === 'undefined') return
  window.dispatchEvent(
    new CustomEvent(GOV_SETTINGS_EVENT, {
      detail: cloneGovSettings(settings),
    })
  )
}

export function getGovernmentSettings() {
  if (!isDemoGovSettingsModeActive()) {
    return cloneGovSettings(DEFAULT_GOVERNMENT_SETTINGS)
  }

  try {
    const raw = sessionStorage.getItem(GOV_SETTINGS_STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return normalizeGovernmentSettings(parsed)
      }
    }
  } catch {
    // Ignore malformed sessionStorage and fall back cleanly
  }

  const fallback = cloneGovSettings(DEFAULT_GOVERNMENT_SETTINGS)
  const storedLang = loadRoleLanguage('government')
  if (VALID_GOV_LANGUAGES.has(storedLang)) {
    fallback.language = storedLang
  }
  return fallback
}

export async function saveGovernmentSettings(nextSettings) {
  const validation = validateGovernmentSettings(nextSettings)
  if (!validation.isValid) {
    throw new Error(validation.error)
  }

  if (!isDemoGovSettingsModeActive()) {
    const error = new Error(
      'Government settings persistence requires backend API integration, which is not connected yet.'
    )
    error.code = 'BACKEND_NOT_CONFIGURED'
    throw error
  }

  await new Promise((resolve) => setTimeout(resolve, 200))

  const normalized = normalizeGovernmentSettings(nextSettings)

  try {
    sessionStorage.setItem(
      GOV_SETTINGS_STORAGE_KEY,
      JSON.stringify(normalized)
    )
    saveRoleLanguage('government', normalized.language)
  } catch {
    throw new Error('Unable to save demo government settings in session storage.')
  }

  dispatchGovSettingsUpdated(normalized)

  return {
    settings: cloneGovSettings(normalized),
    isDemo: true,
  }
}

export async function resetGovernmentSettings() {
  if (!isDemoGovSettingsModeActive()) {
    const error = new Error(
      'Government settings reset requires backend API integration, which is not connected yet.'
    )
    error.code = 'BACKEND_NOT_CONFIGURED'
    throw error
  }

  await new Promise((resolve) => setTimeout(resolve, 150))

  try {
    sessionStorage.removeItem(GOV_SETTINGS_STORAGE_KEY)
    saveRoleLanguage('government', DEFAULT_GOVERNMENT_SETTINGS.language)
  } catch {
    // Ignore storage errors
  }

  const defaults = cloneGovSettings(DEFAULT_GOVERNMENT_SETTINGS)
  dispatchGovSettingsUpdated(defaults)

  return {
    settings: defaults,
    isDemo: true,
  }
}
