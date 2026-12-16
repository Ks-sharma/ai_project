import { MOCK_GOVERNMENT_OFFICIAL } from '../data/governmentDashboardMock'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL?.trim() || ''

export const GOV_PROFILE_STORAGE_KEY = 'civiclens_demo_gov_profile_v1'
export const GOV_PROFILE_EVENT = 'civiclens-gov-profile-updated'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function isDemoGovProfileModeActive() {
  return !API_BASE_URL
}

export function computeOfficerInitials(fullName = '') {
  const parts = String(fullName || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)

  if (parts.length === 0) return MOCK_GOVERNMENT_OFFICIAL.initials || 'GO'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

export const DEFAULT_GOVERNMENT_PROFILE = {
  name: MOCK_GOVERNMENT_OFFICIAL.name,
  initials: MOCK_GOVERNMENT_OFFICIAL.initials,
  role: MOCK_GOVERNMENT_OFFICIAL.role,
  title: MOCK_GOVERNMENT_OFFICIAL.title,
  department: MOCK_GOVERNMENT_OFFICIAL.department,
  municipalityId: MOCK_GOVERNMENT_OFFICIAL.municipalityId,
  municipalityName: MOCK_GOVERNMENT_OFFICIAL.municipalityName,
  email: '',
  phone: '',
  officeLocation: '',
}

function normalizeGovernmentProfile(raw = {}) {
  const safe = raw && typeof raw === 'object' ? raw : {}
  const name =
    typeof safe.name === 'string' && safe.name.trim()
      ? safe.name.trim()
      : DEFAULT_GOVERNMENT_PROFILE.name

  return {
    ...DEFAULT_GOVERNMENT_PROFILE,
    name,
    initials: computeOfficerInitials(name),
    email: typeof safe.email === 'string' ? safe.email.trim() : '',
    phone:
      typeof safe.phone === 'string'
        ? safe.phone.trim().replace(/[\s()-]/g, '')
        : '',
    officeLocation:
      typeof safe.officeLocation === 'string'
        ? safe.officeLocation.trim()
        : '',
  }
}

export function validateGovernmentProfileField(field, value) {
  const trimmed = typeof value === 'string' ? value.trim() : ''

  switch (field) {
    case 'name':
      if (!trimmed) return 'Officer name is required.'
      if (trimmed.length < 2) {
        return 'Officer name must be at least 2 characters.'
      }
      if (trimmed.length > 80) {
        return 'Officer name must be 80 characters or fewer.'
      }
      return ''

    case 'email':
      if (!trimmed) return ''
      if (!EMAIL_PATTERN.test(trimmed)) {
        return 'Please enter a valid email address.'
      }
      return ''

    case 'phone': {
      if (!trimmed) return ''
      const digitsOnly = trimmed.replace(/[\s()-]/g, '')
      if (!/^\d+$/.test(digitsOnly)) {
        return 'Phone number may contain digits only.'
      }
      if (digitsOnly.length < 7 || digitsOnly.length > 15) {
        return 'Please enter a valid phone number (7–15 digits).'
      }
      return ''
    }

    case 'officeLocation':
      if (trimmed.length > 120) {
        return 'Office location must be 120 characters or fewer.'
      }
      return ''

    default:
      return ''
  }
}

export function validateGovernmentProfileForm(values) {
  const errors = {
    name: validateGovernmentProfileField('name', values.name),
    email: validateGovernmentProfileField('email', values.email),
    phone: validateGovernmentProfileField('phone', values.phone),
    officeLocation: validateGovernmentProfileField(
      'officeLocation',
      values.officeLocation
    ),
  }

  const isValid = Object.values(errors).every((msg) => !msg)
  return { isValid, errors }
}

function dispatchGovProfileUpdated(profile) {
  if (typeof window === 'undefined') return
  window.dispatchEvent(
    new CustomEvent(GOV_PROFILE_EVENT, {
      detail: { ...profile },
    })
  )
}

export function getGovernmentProfile() {
  if (!isDemoGovProfileModeActive()) {
    return { ...DEFAULT_GOVERNMENT_PROFILE }
  }

  try {
    const raw = sessionStorage.getItem(GOV_PROFILE_STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return normalizeGovernmentProfile(parsed)
      }
    }
  } catch {
    // Ignore malformed sessionStorage and fall back cleanly
  }

  return { ...DEFAULT_GOVERNMENT_PROFILE }
}

export async function updateGovernmentProfile(profileData) {
  const validation = validateGovernmentProfileForm(profileData)
  if (!validation.isValid) {
    const firstError =
      Object.values(validation.errors).find(Boolean) ||
      'Please check the highlighted fields.'
    throw new Error(firstError)
  }

  if (!isDemoGovProfileModeActive()) {
    const error = new Error(
      'Officer profile updates require backend API integration, which is not connected yet.'
    )
    error.code = 'BACKEND_NOT_CONFIGURED'
    throw error
  }

  await new Promise((resolve) => setTimeout(resolve, 220))

  // Preserve authoritative read-only governance fields from MOCK_GOVERNMENT_OFFICIAL
  const normalized = normalizeGovernmentProfile({
    name: profileData.name,
    email: profileData.email,
    phone: profileData.phone,
    officeLocation: profileData.officeLocation,
  })

  try {
    sessionStorage.setItem(GOV_PROFILE_STORAGE_KEY, JSON.stringify(normalized))
  } catch {
    throw new Error('Unable to save demo officer profile in session storage.')
  }

  dispatchGovProfileUpdated(normalized)

  return {
    profile: normalized,
    isDemo: true,
  }
}

export function resetDemoGovernmentProfile() {
  if (!isDemoGovProfileModeActive()) {
    return { ...DEFAULT_GOVERNMENT_PROFILE }
  }
  try {
    sessionStorage.removeItem(GOV_PROFILE_STORAGE_KEY)
  } catch {
    // Ignore storage errors
  }
  const defaults = { ...DEFAULT_GOVERNMENT_PROFILE }
  dispatchGovProfileUpdated(defaults)
  return defaults
}
