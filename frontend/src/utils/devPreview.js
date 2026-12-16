const DEV_PREVIEW_KEY = 'civiclens_dev_preview_role'
const VALID_PREVIEW_ROLES = new Set(['citizen', 'government'])

/**
 * Development-only preview helpers for viewing the Citizen and Government
 * dashboards before FastAPI authentication is integrated.
 *
 * All helpers are strictly gated behind `import.meta.env.DEV` and are
 * permanently disabled in production builds.
 */

export function getDevPreviewRole() {
  if (!import.meta.env.DEV) {
    return null
  }
  const role = sessionStorage.getItem(DEV_PREVIEW_KEY)
  return VALID_PREVIEW_ROLES.has(role) ? role : null
}

export function isDevPreviewActive(role = 'citizen') {
  if (!import.meta.env.DEV || !VALID_PREVIEW_ROLES.has(role)) {
    return false
  }
  return getDevPreviewRole() === role
}

export function enterDevCitizenPreview() {
  if (!import.meta.env.DEV) {
    return
  }
  sessionStorage.removeItem('civiclens_session')
  sessionStorage.setItem(DEV_PREVIEW_KEY, 'citizen')
}

export function enterDevGovernmentPreview() {
  if (!import.meta.env.DEV) {
    return
  }
  sessionStorage.removeItem('civiclens_session')
  sessionStorage.setItem(DEV_PREVIEW_KEY, 'government')
}

export function exitDevPreview() {
  sessionStorage.removeItem(DEV_PREVIEW_KEY)
  sessionStorage.removeItem('civiclens_dev_gov_issues')
}
