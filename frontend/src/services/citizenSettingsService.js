import { AI_LANGUAGES, DEFAULT_AI_LANGUAGE } from '../utils/aiAssistantConfig'
import {
  loadRoleLanguage,
  saveRoleLanguage,
} from '../utils/aiConversationStorage'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL?.trim() || ''

export const CITIZEN_SETTINGS_STORAGE_KEY = 'civiclens_demo_citizen_settings_v1'
export const CITIZEN_SETTINGS_EVENT = 'civiclens-citizen-settings-updated'

export const VALID_LANGUAGES = new Set(AI_LANGUAGES.map((l) => l.code))
export const VALID_FONT_SIZES = new Set(['small', 'medium', 'large'])
export const VALID_THEMES = new Set(['light', 'dark'])

export const DEFAULT_CITIZEN_SETTINGS = {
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

export function isDemoSettingsModeActive() {
  return !API_BASE_URL
}

function cloneSettings(settings) {
  return {
    language: settings.language,
    notifications: { ...settings.notifications },
    accessibility: { ...settings.accessibility },
    appearance: { ...settings.appearance },
  }
}

export function normalizeCitizenSettings(raw = {}) {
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

  const language = VALID_LANGUAGES.has(safe.language)
    ? safe.language
    : DEFAULT_CITIZEN_SETTINGS.language

  const fontSize = VALID_FONT_SIZES.has(a11y.fontSize)
    ? a11y.fontSize
    : DEFAULT_CITIZEN_SETTINGS.accessibility.fontSize

  const theme = VALID_THEMES.has(app.theme)
    ? app.theme
    : DEFAULT_CITIZEN_SETTINGS.appearance.theme

  return {
    language,
    notifications: {
      email:
        typeof notif.email === 'boolean'
          ? notif.email
          : DEFAULT_CITIZEN_SETTINGS.notifications.email,
      sms:
        typeof notif.sms === 'boolean'
          ? notif.sms
          : DEFAULT_CITIZEN_SETTINGS.notifications.sms,
      inApp:
        typeof notif.inApp === 'boolean'
          ? notif.inApp
          : DEFAULT_CITIZEN_SETTINGS.notifications.inApp,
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

export function validateCitizenSettings(settings) {
  if (!settings || typeof settings !== 'object') {
    return { isValid: false, error: 'Invalid settings payload.' }
  }
  if (!VALID_LANGUAGES.has(settings.language)) {
    return { isValid: false, error: 'Please select a supported language.' }
  }
  if (!VALID_FONT_SIZES.has(settings.accessibility?.fontSize)) {
    return { isValid: false, error: 'Please select a valid font size.' }
  }
  if (!VALID_THEMES.has(settings.appearance?.theme)) {
    return { isValid: false, error: 'Please select a valid appearance theme.' }
  }
  return { isValid: true, error: '' }
}

function dispatchSettingsUpdated(settings) {
  if (typeof window === 'undefined') return
  window.dispatchEvent(
    new CustomEvent(CITIZEN_SETTINGS_EVENT, {
      detail: cloneSettings(settings),
    })
  )
}

export function getCitizenSettings() {
  if (!isDemoSettingsModeActive()) {
    return cloneSettings(DEFAULT_CITIZEN_SETTINGS)
  }

  try {
    const raw = sessionStorage.getItem(CITIZEN_SETTINGS_STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return normalizeCitizenSettings(parsed)
      }
    }
  } catch {
    // Ignore malformed sessionStorage and fall back cleanly
  }

  const fallback = cloneSettings(DEFAULT_CITIZEN_SETTINGS)
  const storedLang = loadRoleLanguage('citizen')
  if (VALID_LANGUAGES.has(storedLang)) {
    fallback.language = storedLang
  }
  return fallback
}

export async function saveCitizenSettings(nextSettings) {
  const validation = validateCitizenSettings(nextSettings)
  if (!validation.isValid) {
    throw new Error(validation.error)
  }

  if (!isDemoSettingsModeActive()) {
    const error = new Error(
      'Settings persistence requires backend API integration, which is not connected yet.'
    )
    error.code = 'BACKEND_NOT_CONFIGURED'
    throw error
  }

  await new Promise((resolve) => setTimeout(resolve, 200))

  const normalized = normalizeCitizenSettings(nextSettings)

  try {
    sessionStorage.setItem(
      CITIZEN_SETTINGS_STORAGE_KEY,
      JSON.stringify(normalized)
    )
    saveRoleLanguage('citizen', normalized.language)
  } catch {
    throw new Error('Unable to save demo settings in session storage.')
  }

  dispatchSettingsUpdated(normalized)

  return {
    settings: cloneSettings(normalized),
    isDemo: true,
  }
}

export async function resetCitizenSettings() {
  if (!isDemoSettingsModeActive()) {
    const error = new Error(
      'Settings reset requires backend API integration, which is not connected yet.'
    )
    error.code = 'BACKEND_NOT_CONFIGURED'
    throw error
  }

  await new Promise((resolve) => setTimeout(resolve, 150))

  try {
    sessionStorage.removeItem(CITIZEN_SETTINGS_STORAGE_KEY)
    saveRoleLanguage('citizen', DEFAULT_CITIZEN_SETTINGS.language)
  } catch {
    // Ignore storage errors
  }

  const defaults = cloneSettings(DEFAULT_CITIZEN_SETTINGS)
  dispatchSettingsUpdated(defaults)

  return {
    settings: defaults,
    isDemo: true,
  }
}
