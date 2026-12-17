export const REPORT_CATEGORIES = [
  'Roads & Potholes',
  'Street Lighting',
  'Sanitation',
  'Drainage & Water',
  'Public Safety',
  'Parks & Public Spaces',
  'Other',
]

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024 // 5 MB
export const MAX_IMAGES_COUNT = 5

const PIN_CODE_PATTERN = /^\d{6}$/

export function validateIssueField(name, value) {
  const trimmed = typeof value === 'string' ? value.trim() : ''

  switch (name) {
    case 'title':
      if (!trimmed) return 'Issue title is required.'
      if (trimmed.length < 5) {
        return 'Please enter a brief title (at least 5 characters).'
      }
      if (trimmed.length > 160) return 'Issue title must be 160 characters or fewer.'
      return ''

    case 'category':
      if (!trimmed) return 'Please select an issue category.'
      if (!REPORT_CATEGORIES.includes(trimmed)) {
        return 'Please select a valid category.'
      }
      return ''

    case 'description':
      if (!trimmed) return 'Detailed description is required.'
      if (trimmed.length < 20) {
        return 'Please describe the issue in at least 20 characters.'
      }
      if (trimmed.length > 5000) return 'Description must be 5,000 characters or fewer.'
      return ''

    case 'streetAddress':
      if (!trimmed) return 'Street address is required.'
      if (trimmed.length > 300) return 'Street address must be 300 characters or fewer.'
      return ''

    case 'locality':
      if (!trimmed) return 'Area or locality is required.'
      if (trimmed.length > 160) return 'Area or locality must be 160 characters or fewer.'
      return ''

    case 'city':
      if (!trimmed) return 'City is required.'
      if (trimmed.length > 120) return 'City must be 120 characters or fewer.'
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

export function validateReportForm(values) {
  return {
    title: validateIssueField('title', values.title),
    category: validateIssueField('category', values.category),
    description: validateIssueField('description', values.description),
    streetAddress: validateIssueField('streetAddress', values.streetAddress),
    locality: validateIssueField('locality', values.locality),
    city: validateIssueField('city', values.city),
    pinCode: validateIssueField('pinCode', values.pinCode),
  }
}

export function validateImageFiles(fileList, existingCount = 0) {
  const incoming = Array.from(fileList || [])
  const acceptedFiles = []
  const errors = []

  let remainingSlots = Math.max(0, MAX_IMAGES_COUNT - existingCount)

  for (const file of incoming) {
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      errors.push(
        `"${file.name}" is not a supported format. Please upload JPG, PNG, or WEBP images.`
      )
      continue
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      errors.push(
        `"${file.name}" exceeds the 5 MB file size limit.`
      )
      continue
    }

    if (remainingSlots <= 0) {
      errors.push(`You can attach up to ${MAX_IMAGES_COUNT} photos per report.`)
      break
    }

    acceptedFiles.push(file)
    remainingSlots -= 1
  }

  return { acceptedFiles, errors }
}
