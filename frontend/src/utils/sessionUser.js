function currentUser() {
  try {
    return JSON.parse(sessionStorage.getItem('civiclens_session') || 'null')?.user || {}
  } catch {
    return {}
  }
}

function initials(name = '') {
  const words = String(name).trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return ''
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase()
  return `${words[0][0]}${words.at(-1)[0]}`.toUpperCase()
}

export function getCitizenUser() {
  const user = currentUser()
  const name = user.full_name || user.name || ''
  return {
    id: user.id || '',
    name,
    initials: initials(name),
    email: user.email || '',
    role: 'citizen',
    neighborhood: '',
  }
}

export function getGovernmentUser() {
  const user = currentUser()
  const name = user.full_name || user.name || ''
  return {
    id: user.id || '',
    employeeId: user.employee_id || '',
    name,
    initials: initials(name),
    role: 'government',
    title: '',
    department: '',
    municipalityName: '',
  }
}
