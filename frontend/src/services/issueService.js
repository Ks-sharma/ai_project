import { apiRequest, getApiErrorMessage } from './apiClient'

export const CITIZEN_EVIDENCE_CONFIG = {
  maxFiles: 5,
  maxFileSizeBytes: 10 * 1024 * 1024,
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

// The backend issue-list endpoint is not implemented yet; do not substitute sample records.
export function getCitizenIssues() {
  return []
}

export function validateCitizenEvidenceFiles(fileList, existingCount = 0) {
  const accepted = []
  const errors = []
  let remaining = Math.max(0, CITIZEN_EVIDENCE_CONFIG.maxFiles - existingCount)

  for (const file of Array.from(fileList || [])) {
    const name = (file.name || '').toLowerCase()
    const isImage =
      CITIZEN_EVIDENCE_CONFIG.acceptedTypes.includes(file.type) ||
      CITIZEN_EVIDENCE_CONFIG.acceptedExtensions.some((ext) => name.endsWith(ext))

    if (!isImage) {
      errors.push(`"${file.name}" is not a supported image format (JPG, JPEG, PNG, or WEBP).`)
    } else if (file.size > CITIZEN_EVIDENCE_CONFIG.maxFileSizeBytes) {
      errors.push(`"${file.name}" exceeds the 10 MB size limit.`)
    } else if (remaining <= 0) {
      errors.push(`Maximum ${CITIZEN_EVIDENCE_CONFIG.maxFiles} images allowed per submission.`)
      break
    } else {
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
  }

  return { accepted, errors }
}

export async function submitIssueReport(reportData) {
  const formData = new FormData()
  formData.append('title', reportData.title.trim())
  formData.append('category', reportData.category)
  formData.append('description', reportData.description.trim())
  formData.append('street_address', reportData.streetAddress.trim())
  formData.append('locality', reportData.locality.trim())
  if (reportData.landmark?.trim()) formData.append('landmark', reportData.landmark.trim())
  formData.append('city', reportData.city.trim())
  formData.append('pin_code', reportData.pinCode.trim())
  for (const photo of reportData.photos || []) formData.append('photos', photo.file)

  try {
    const data = await apiRequest('post', '/issues', { data: formData, timeout: 20000 })
    return {
      trackingId: data?.tracking_id || data?.id,
      submittedAt: data?.submitted_at || '',
    }
  } catch (error) {
    throw new Error(getApiErrorMessage(error, 'Issue reporting is not connected to the backend yet.'))
  }
}

export async function fetchIssueById(issueId) {
  try {
    return (await apiRequest('get', `/issues/${encodeURIComponent(issueId)}`)) || null
  } catch (error) {
    if (error.response?.status === 404) return null
    throw new Error(getApiErrorMessage(error, 'Unable to load issue details.'))
  }
}

export async function addCitizenComment(issueId, commentText) {
  const text = typeof commentText === 'string' ? commentText.trim() : ''
  if (!text) throw new Error('Please enter a comment before submitting.')
  try {
    return await apiRequest('post', `/issues/${encodeURIComponent(issueId)}/comments`, {
      data: { text },
    })
  } catch (error) {
    throw new Error(getApiErrorMessage(error, 'Issue comments are not connected to the backend yet.'))
  }
}

export async function addCitizenEvidence(issueId, evidenceItems = []) {
  if (!Array.isArray(evidenceItems) || evidenceItems.length === 0) {
    throw new Error('Please select at least one image to attach.')
  }
  const formData = new FormData()
  for (const item of evidenceItems) formData.append('photos', item.file)
  try {
    return await apiRequest('post', `/issues/${encodeURIComponent(issueId)}/evidence`, {
      data: formData,
      timeout: 20000,
    })
  } catch (error) {
    throw new Error(getApiErrorMessage(error, 'Issue evidence is not connected to the backend yet.'))
  }
}

export async function requestIssueWithdrawal(issueId, reason) {
  const trimmedReason = typeof reason === 'string' ? reason.trim() : ''
  if (!trimmedReason) throw new Error('Please provide a reason for requesting withdrawal.')
  try {
    return await apiRequest(
      'post',
      `/issues/${encodeURIComponent(issueId)}/withdrawal-request`,
      { data: { reason: trimmedReason } }
    )
  } catch (error) {
    throw new Error(getApiErrorMessage(error, 'Issue withdrawal is not connected to the backend yet.'))
  }
}
