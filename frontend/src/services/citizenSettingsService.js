import { AI_LANGUAGES, DEFAULT_AI_LANGUAGE } from '../utils/aiAssistantConfig'
import { apiRequest, getApiErrorMessage } from './apiClient'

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

let settingsCache = { ...DEFAULT_CITIZEN_SETTINGS }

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
  return cloneSettings(settingsCache)
}

export async function loadCitizenSettings() {
  try {
    const data = await apiRequest('get', '/citizens/me/settings')
    settingsCache = normalizeCitizenSettings(data)
    dispatchSettingsUpdated(settingsCache)
    return cloneSettings(settingsCache)
  } catch (error) {
    throw new Error(getApiErrorMessage(error, 'Unable to load saved settings.'))
  }
}

export async function saveCitizenSettings(nextSettings) {
  const validation = validateCitizenSettings(nextSettings)
  if (!validation.isValid) {
    throw new Error(validation.error)
  }

  try {
    const data = await apiRequest('put', '/citizens/me/settings', {
      data: normalizeCitizenSettings(nextSettings),
    })
    const settings = normalizeCitizenSettings(data)
    settingsCache = settings
    dispatchSettingsUpdated(settings)
    return { settings: cloneSettings(settings) }
  } catch (error) {
    throw new Error(getApiErrorMessage(error, 'Settings are not connected to the backend yet.'))
  }
}

export async function resetCitizenSettings() {
  try {
    const data = await apiRequest('delete', '/citizens/me/settings')
    const settings = normalizeCitizenSettings(data || DEFAULT_CITIZEN_SETTINGS)
    settingsCache = settings
    dispatchSettingsUpdated(settings)
    return { settings: cloneSettings(settings) }
  } catch (error) {
    throw new Error(getApiErrorMessage(error, 'Settings are not connected to the backend yet.'))
  }
}
