import { MOCK_CITIZEN_USER } from '../data/citizenDashboardMock'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL?.trim() || ''

export const CITIZEN_PROFILE_STORAGE_KEY = 'civiclens_demo_citizen_profile_v1'

export const PROFILE_COUNTRY_CODES = [
  { code: '+91', label: 'IN (+91)' },
  { code: '+1', label: 'US (+1)' },
  { code: '+44', label: 'UK (+44)' },
  { code: '+61', label: 'AU (+61)' },
  { code: '+65', label: 'SG (+65)' },
]

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PIN_CODE_PATTERN = /^\d{6}$/

export function isDemoProfileModeActive() {
  return !API_BASE_URL
}

export function computeInitials(fullName = '') {
  const parts = String(fullName || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)

  if (parts.length === 0) return MOCK_CITIZEN_USER.initials || 'CL'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

export const DEFAULT_CITIZEN_PROFILE = {
  name: MOCK_CITIZEN_USER.name,
  initials: MOCK_CITIZEN_USER.initials,
  role: 'citizen',
  email: 'alex.rivera@civiclens.demo',
  countryCode: '+91',
  phone: '9876543210',
  streetAddress: '42 Maplewood Lane, Apt 3B',
  neighborhood: MOCK_CITIZEN_USER.neighborhood,
  city: 'Metro Central',
  pinCode: '560001',
  memberSince: 'January 2026',
}

function normalizeProfile(raw = {}) {
  const name =
    typeof raw.name === 'string' && raw.name.trim()
      ? raw.name.trim()
      : DEFAULT_CITIZEN_PROFILE.name
  const neighborhood =
    typeof raw.neighborhood === 'string' && raw.neighborhood.trim()
      ? raw.neighborhood.trim()
      : DEFAULT_CITIZEN_PROFILE.neighborhood

  return {
    ...DEFAULT_CITIZEN_PROFILE,
    ...raw,
    name,
    initials: computeInitials(name),
    role: 'citizen',
    neighborhood,
  }
}

export function getCitizenProfile() {
  if (!isDemoProfileModeActive()) {
    return { ...DEFAULT_CITIZEN_PROFILE }
  }

  try {
    const raw = sessionStorage.getItem(CITIZEN_PROFILE_STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return normalizeProfile(parsed)
      }
    }
  } catch {
    // Ignore malformed sessionStorage and fall back cleanly
  }

  return { ...DEFAULT_CITIZEN_PROFILE }
}

export function validateCitizenProfileField(field, value, allValues = {}) {
  const trimmed = typeof value === 'string' ? value.trim() : ''

  switch (field) {
    case 'name':
      if (!trimmed) return 'Full name is required.'
      if (trimmed.length < 2) {
        return 'Full name must be at least 2 characters.'
      }
      if (trimmed.length > 80) {
        return 'Full name must be 80 characters or fewer.'
      }
      return ''

    case 'email':
      if (!trimmed) return 'Email address is required.'
      if (!EMAIL_PATTERN.test(trimmed)) {
        return 'Please enter a valid email address.'
      }
      return ''

    case 'countryCode':
      if (!trimmed) return 'Country code is required.'
      return ''

    case 'phone': {
      const digitsOnly = trimmed.replace(/[\s()-]/g, '')
      if (!digitsOnly) return 'Phone number is required.'
      if (!/^\d+$/.test(digitsOnly)) {
        return 'Phone number may contain digits only.'
      }
      const code = allValues.countryCode || '+91'
      if (code === '+91' && digitsOnly.length !== 10) {
        return 'Please enter a valid 10-digit phone number.'
      }
      if (digitsOnly.length < 7 || digitsOnly.length > 15) {
        return 'Please enter a valid phone number (7–15 digits).'
      }
      return ''
    }

    case 'streetAddress':
      if (!trimmed) return 'Street address is required.'
      if (trimmed.length < 5) {
        return 'Please enter a complete street address.'
      }
      return ''

    case 'neighborhood':
      if (!trimmed) return 'Area or neighborhood is required.'
      if (trimmed.length < 2) {
        return 'Please enter at least 2 characters.'
      }
      return ''

    case 'city':
      if (!trimmed) return 'City is required.'
      if (trimmed.length < 2) {
        return 'Please enter a valid city name.'
      }
      return ''

    case 'pinCode':
      if (!trimmed) return 'PIN code is required.'
      if (!PIN_CODE_PATTERN.test(trimmed)) {
        return 'Please enter a valid 6-digit PIN code.'
      }
      return ''

    default:
      return ''
  }
}

export function validateCitizenProfileForm(values) {
  const errors = {
    name: validateCitizenProfileField('name', values.name, values),
    email: validateCitizenProfileField('email', values.email, values),
    countryCode: validateCitizenProfileField(
      'countryCode',
      values.countryCode,
      values
    ),
    phone: validateCitizenProfileField('phone', values.phone, values),
    streetAddress: validateCitizenProfileField(
      'streetAddress',
      values.streetAddress,
      values
    ),
    neighborhood: validateCitizenProfileField(
      'neighborhood',
      values.neighborhood,
      values
    ),
    city: validateCitizenProfileField('city', values.city, values),
    pinCode: validateCitizenProfileField('pinCode', values.pinCode, values),
  }

  const isValid = Object.values(errors).every((msg) => !msg)
  return { isValid, errors }
}

export async function saveCitizenProfile(updates) {
  const validation = validateCitizenProfileForm(updates)
  if (!validation.isValid) {
    const firstError =
      Object.values(validation.errors).find(Boolean) ||
      'Please check the highlighted fields.'
    throw new Error(firstError)
  }

  if (!isDemoProfileModeActive()) {
    // Future FastAPI integration boundary (GET/PATCH citizen profile endpoints pending)
    const error = new Error(
      'Profile updates require backend API integration, which is not connected yet.'
    )
    error.code = 'BACKEND_NOT_CONFIGURED'
    throw error
  }

  await new Promise((resolve) => setTimeout(resolve, 250))

  const normalized = normalizeProfile({
    name: updates.name.trim(),
    email: updates.email.trim(),
    countryCode: updates.countryCode,
    phone: updates.phone.trim().replace(/[\s()-]/g, ''),
    streetAddress: updates.streetAddress.trim(),
    neighborhood: updates.neighborhood.trim(),
    city: updates.city.trim(),
    pinCode: updates.pinCode.trim(),
  })

  try {
    sessionStorage.setItem(
      CITIZEN_PROFILE_STORAGE_KEY,
      JSON.stringify(normalized)
    )
  } catch {
    throw new Error('Unable to save demo profile changes in session storage.')
  }

  return {
    profile: normalized,
    isDemo: true,
  }
}

export function resetDemoCitizenProfile() {
  if (!isDemoProfileModeActive()) return
  try {
    sessionStorage.removeItem(CITIZEN_PROFILE_STORAGE_KEY)
  } catch {
    // Ignore storage errors
  }
}
