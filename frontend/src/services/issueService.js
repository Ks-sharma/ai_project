import axios from 'axios'
import { MOCK_CITIZEN_USER } from '../data/citizenDashboardMock'
import {
  buildCanonicalNewCitizenIssue,
  formatDemoDate,
  formatDemoDateTime,
  getCanonicalCitizenIssues,
  isDemoModeActive,
  loadCanonicalDemoIssues,
  resetCanonicalDemoIssues,
  upsertCanonicalDemoIssue,
} from './demoIssueRepository'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL?.trim() || ''

export const CITIZEN_EVIDENCE_CONFIG = {
  maxFiles: 5,
  maxFileSizeBytes: 10 * 1024 * 1024, // 10 MB
  acceptedTypes: ['image/jpeg', 'image/png', 'image/webp'],
  acceptedExtensions: ['.jpg', '.jpeg', '.png', '.webp'],
  acceptAttr: 'image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp',
}

function formatFileSize(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) return '0 B'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function resetDemoCitizenIssues() {
  resetCanonicalDemoIssues()
}

export function getCitizenIssues() {
  if (!isDemoModeActive()) {
    return []
  }
  return getCanonicalCitizenIssues()
}

export function generateDemoTrackingId(existingIssues = []) {
  const existingIds = new Set(
    existingIssues.map((i) => String(i?.id || '').toUpperCase())
  )
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const candidate = `DEMO-CL-${Math.floor(1000 + Math.random() * 9000)}`
    if (!existingIds.has(candidate)) {
      return candidate
    }
  }
  let suffix = Number(Date.now().toString().slice(-4))
  for (let offset = 0; offset < 10000; offset += 1) {
    const candidate = `DEMO-CL-${String((suffix + offset) % 10000).padStart(4, '0')}`
    if (!existingIds.has(candidate)) {
      return candidate
    }
  }
  return `DEMO-CL-${Date.now()}`
}

export function validateCitizenEvidenceFiles(fileList, existingCount = 0) {
  const files = Array.from(fileList || [])
  const accepted = []
  const errors = []
  let remaining = Math.max(0, CITIZEN_EVIDENCE_CONFIG.maxFiles - existingCount)

  for (const file of files) {
    const lowerName = (file.name || '').toLowerCase()
    const isImage =
      CITIZEN_EVIDENCE_CONFIG.acceptedTypes.includes(file.type) ||
      CITIZEN_EVIDENCE_CONFIG.acceptedExtensions.some((ext) =>
        lowerName.endsWith(ext)
      )

    if (!isImage) {
      errors.push(
        `"${file.name}" is not a supported image format (JPG, JPEG, PNG, or WEBP).`
      )
      continue
    }

    if (file.size > CITIZEN_EVIDENCE_CONFIG.maxFileSizeBytes) {
      errors.push(`"${file.name}" exceeds the 10 MB size limit.`)
      continue
    }

    if (remaining <= 0) {
      errors.push(
        `Maximum ${CITIZEN_EVIDENCE_CONFIG.maxFiles} images allowed per submission.`
      )
      break
    }

    remaining -= 1
    accepted.push({
      id: `ev-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      file,
      name: file.name,
      sizeLabel: formatFileSize(file.size),
      type: file.type || 'image/jpeg',
      previewUrl: URL.createObjectURL(file),
    })
  }

  return { accepted, errors }
}

/**
 * Submits a citizen issue report.
 * In demo mode (!VITE_API_BASE_URL), persists the new report into the canonical
 * sessionStorage-backed demo repository so both Citizen and Government portals
 * reflect it immediately.
 */
export async function submitIssueReport(reportData) {
  if (isDemoModeActive()) {
    await new Promise((resolve) => setTimeout(resolve, 650))
    const allCanonical = loadCanonicalDemoIssues()
    const trackingId = generateDemoTrackingId(allCanonical)
    const newIssue = buildCanonicalNewCitizenIssue({
      trackingId,
      reportData,
      citizenName: MOCK_CITIZEN_USER.name,
    })

    upsertCanonicalDemoIssue(newIssue, { prepend: true })

    return {
      isDemo: true,
      trackingId,
      submittedAt: newIssue.submittedAt,
    }
  }

  const formData = new FormData()
  formData.append('title', reportData.title.trim())
  formData.append('category', reportData.category)
  formData.append('description', reportData.description.trim())
  formData.append('street_address', reportData.streetAddress.trim())
  formData.append('locality', reportData.locality.trim())
  if (reportData.landmark?.trim()) {
    formData.append('landmark', reportData.landmark.trim())
  }
  formData.append('city', reportData.city.trim())
  formData.append('pin_code', reportData.pinCode.trim())

  for (const photo of reportData.photos || []) {
    formData.append('photos', photo.file)
  }

  try {
    const response = await axios.post(`${API_BASE_URL}/issues`, formData, {
      timeout: 20000,
    })
    return {
      isDemo: false,
      trackingId: response.data?.tracking_id || response.data?.id || 'PENDING',
      submittedAt: formatDemoDate(),
    }
  } catch (err) {
    if (err.response?.data?.detail) {
      throw new Error(err.response.data.detail)
    }
    throw new Error('Unable to submit your report right now. Please try again.')
  }
}

export async function fetchIssueById(issueId) {
  const normalizedId = String(issueId || '').trim().toLowerCase()

  if (isDemoModeActive()) {
    await new Promise((resolve) => setTimeout(resolve, 180))
    const issues = getCanonicalCitizenIssues()
    return issues.find((item) => item.id.toLowerCase() === normalizedId) || null
  }

  try {
    const response = await axios.get(
      `${API_BASE_URL}/issues/${encodeURIComponent(issueId)}`,
      { timeout: 15000 }
    )
    return response.data || null
  } catch (err) {
    if (err.response?.status === 404) {
      return null
    }
    if (err.response?.data?.detail) {
      throw new Error(err.response.data.detail)
    }
    throw new Error('Unable to load issue details right now.')
  }
}

export async function addCitizenComment(issueId, commentText) {
  const trimmed = typeof commentText === 'string' ? commentText.trim() : ''
  if (!trimmed) {
    throw new Error('Please enter a comment before submitting.')
  }

  if (!isDemoModeActive()) {
    const response = await axios.post(
      `${API_BASE_URL}/issues/${encodeURIComponent(issueId)}/comments`,
      { text: trimmed },
      { timeout: 15000 }
    )
    return response.data
  }

  await new Promise((resolve) => setTimeout(resolve, 200))
  const issues = getCanonicalCitizenIssues()
  const target = issues.find(
    (item) => item.id.toLowerCase() === String(issueId).toLowerCase()
  )
  if (!target) {
    throw new Error('Issue could not be found.')
  }

  const timestamp = formatDemoDateTime()
  const newComment = {
    id: `cmt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    author: MOCK_CITIZEN_USER.name,
    authorRole: 'Citizen',
    text: trimmed,
    timestamp,
  }

  target.comments = [...(target.comments || []), newComment]
  target.lastUpdated = timestamp
  target.activities = [
    ...(target.activities || []),
    {
      id: `act-${Date.now()}-cmt`,
      createdAtMs: Date.now(),
      eventType: 'Citizen follow-up comment (Demo)',
      action: 'Citizen follow-up comment (Demo)',
      source: 'citizen',
      department: 'Citizen Portal',
      official: MOCK_CITIZEN_USER.name,
      remarks: trimmed,
      remark: trimmed,
      timestamp,
      date: timestamp,
    },
  ]

  return upsertCanonicalDemoIssue(target)
}

export async function addCitizenEvidence(issueId, evidenceItems = []) {
  if (!Array.isArray(evidenceItems) || evidenceItems.length === 0) {
    throw new Error('Please select at least one image to attach.')
  }

  if (!isDemoModeActive()) {
    const formData = new FormData()
    for (const item of evidenceItems) {
      formData.append('photos', item.file)
    }
    const response = await axios.post(
      `${API_BASE_URL}/issues/${encodeURIComponent(issueId)}/evidence`,
      formData,
      { timeout: 20000 }
    )
    return response.data
  }

  await new Promise((resolve) => setTimeout(resolve, 220))
  const issues = getCanonicalCitizenIssues()
  const target = issues.find(
    (item) => item.id.toLowerCase() === String(issueId).toLowerCase()
  )
  if (!target) {
    throw new Error('Issue could not be found.')
  }

  const timestamp = formatDemoDateTime()
  const addedItems = evidenceItems.map((item) => ({
    id: item.id,
    name: item.name,
    sizeLabel: item.sizeLabel,
    type: item.type,
    addedAt: timestamp,
    url: item.previewUrl || '',
    previewUnavailableAfterRefresh: false,
  }))

  target.extraEvidence = [...(target.extraEvidence || []), ...addedItems]
  target.lastUpdated = timestamp
  target.activities = [
    ...(target.activities || []),
    {
      id: `act-${Date.now()}-ev`,
      createdAtMs: Date.now(),
      eventType: `Citizen added ${addedItems.length} evidence photo${addedItems.length > 1 ? 's' : ''} (Demo)`,
      action: `Citizen added ${addedItems.length} evidence photo${addedItems.length > 1 ? 's' : ''} (Demo)`,
      source: 'citizen',
      department: 'Citizen Portal',
      official: MOCK_CITIZEN_USER.name,
      remarks: addedItems.map((e) => e.name).join(', '),
      remark: addedItems.map((e) => e.name).join(', '),
      timestamp,
      date: timestamp,
    },
  ]

  return upsertCanonicalDemoIssue(target)
}

export async function requestIssueWithdrawal(issueId, reason) {
  const trimmedReason = typeof reason === 'string' ? reason.trim() : ''
  if (!trimmedReason) {
    throw new Error('Please provide a reason for requesting withdrawal.')
  }

  if (!isDemoModeActive()) {
    const response = await axios.post(
      `${API_BASE_URL}/issues/${encodeURIComponent(issueId)}/withdrawal-request`,
      { reason: trimmedReason },
      { timeout: 15000 }
    )
    return response.data
  }

  await new Promise((resolve) => setTimeout(resolve, 220))
  const issues = getCanonicalCitizenIssues()
  const target = issues.find(
    (item) => item.id.toLowerCase() === String(issueId).toLowerCase()
  )
  if (!target) {
    throw new Error('Issue could not be found.')
  }

  if (
    target.status === 'resolved' ||
    target.status === 'rejected' ||
    target.status === 'withdrawn'
  ) {
    throw new Error(
      'Resolved, rejected, or withdrawn reports cannot be withdrawn.'
    )
  }
  if (target.withdrawalRequest) {
    throw new Error(
      'A withdrawal request has already been submitted for this report.'
    )
  }

  const timestamp = formatDemoDateTime()
  target.withdrawalRequest = {
    status: 'pending_demo_review',
    reason: trimmedReason,
    requestedAt: timestamp,
    isDemo: true,
  }
  target.lastUpdated = timestamp
  target.activities = [
    ...(target.activities || []),
    {
      id: `act-${Date.now()}-wd`,
      createdAtMs: Date.now(),
      eventType: 'Withdrawal requested (Demo)',
      action: 'Withdrawal requested (Demo)',
      source: 'citizen',
      department: 'Citizen Portal',
      official: MOCK_CITIZEN_USER.name,
      remarks: `Pending municipal review — ${trimmedReason}`,
      remark: `Pending municipal review — ${trimmedReason}`,
      timestamp,
      date: timestamp,
    },
  ]

  return upsertCanonicalDemoIssue(target)
}
