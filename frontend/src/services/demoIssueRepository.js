import {
  GOVERNMENT_DEPARTMENTS,
  MOCK_GOVERNMENT_ISSUES,
  MOCK_MUNICIPALITY,
} from '../data/governmentDashboardMock'
import { MOCK_MY_ISSUES } from '../data/myIssuesMock'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL?.trim() || ''
export const CANONICAL_DEMO_STORAGE_KEY = 'civiclens_demo_canonical_issues_v1'

export function isDemoModeActive() {
  return !API_BASE_URL
}

const CATEGORY_TO_DEPARTMENT = {
  'Roads & Potholes': 'Roads and Infrastructure',
  'Street Lighting': 'Street Lighting',
  Sanitation: 'Sanitation',
  'Drainage & Water': 'Water and Drainage',
  'Parks & Public Spaces': 'Parks and Public Spaces',
  'Public Safety': 'Roads and Infrastructure',
  Other: 'Sanitation',
}

export function mapCategoryToDepartment(category) {
  return CATEGORY_TO_DEPARTMENT[category] || GOVERNMENT_DEPARTMENTS[0]
}

export function formatDemoDate() {
  return new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  })
}

export function formatDemoDateTime() {
  const now = new Date()
  const datePart = now.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  })
  const timePart = now.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  })
  return `${datePart} · ${timePart}`
}

export function getTodayISODate() {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function parseActivityTimestamp(act) {
  if (typeof act?.createdAtMs === 'number' && Number.isFinite(act.createdAtMs)) {
    return act.createdAtMs
  }
  const raw = String(act?.timestamp || act?.date || '').trim()
  if (!raw) return null
  const normalized = raw.replace(/\s*·\s*/g, ' ')
  const parsed = Date.parse(normalized)
  return Number.isFinite(parsed) ? parsed : null
}

function normalizeActivity(act, fallbackId) {
  const eventType = act.eventType || act.action || 'Activity update'
  const remarks = act.remarks ?? act.remark ?? ''
  const timestamp = act.timestamp || act.date || ''
  return {
    ...act,
    id: act.id || fallbackId,
    eventType,
    action: act.action || eventType,
    remarks,
    remark: act.remark ?? remarks,
    timestamp,
    date: act.date || timestamp,
  }
}

export function sortActivitiesChronologically(activities = []) {
  const seenIds = new Set()
  const indexed = []

  activities.forEach((act, idx) => {
    if (!act || typeof act !== 'object') return
    const normalized = normalizeActivity(act, `act-item-${idx}`)
    if (seenIds.has(normalized.id)) return
    seenIds.add(normalized.id)
    indexed.push({
      item: normalized,
      ts: parseActivityTimestamp(normalized),
      idx,
    })
  })

  indexed.sort((a, b) => {
    if (a.ts !== null && b.ts !== null) {
      if (a.ts !== b.ts) return a.ts - b.ts
      return a.idx - b.idx
    }
    if (a.ts !== null) return -1
    if (b.ts !== null) return 1
    return a.idx - b.idx
  })

  return indexed.map((entry) => entry.item)
}

function normalizePriority(priority, visibleInGovernment) {
  if (typeof priority === 'string' && priority.trim()) {
    return priority.trim().toLowerCase()
  }
  return visibleInGovernment ? 'medium' : priority
}

function normalizeAssignedOfficial(assignedOfficial) {
  if (typeof assignedOfficial !== 'string') return ''
  const trimmed = assignedOfficial.trim()
  if (!trimmed || trimmed.toLowerCase() === 'unassigned') {
    return ''
  }
  return trimmed
}

export function cloneCanonicalIssue(issue) {
  const normalizedPhotos = Array.isArray(issue.photos)
    ? issue.photos.map((p, idx) =>
        typeof p === 'string'
          ? p
          : {
              ...p,
              id: p.id || `photo-${issue.id}-${idx}`,
            }
      )
    : []

  return {
    ...issue,
    priority: normalizePriority(issue.priority, issue.visibleInGovernment),
    assignedOfficial: normalizeAssignedOfficial(issue.assignedOfficial),
    municipalityName:
      issue.municipalityName ||
      issue.municipality ||
      (issue.visibleInGovernment ? MOCK_MUNICIPALITY.name : undefined),
    locationDetails: issue.locationDetails
      ? { ...issue.locationDetails }
      : undefined,
    citizenSummary: issue.citizenSummary
      ? { ...issue.citizenSummary }
      : undefined,
    photos: normalizedPhotos,
    timeline: Array.isArray(issue.timeline)
      ? issue.timeline.map((step) => ({ ...step }))
      : undefined,
    activities: Array.isArray(issue.activities)
      ? sortActivitiesChronologically(
          issue.activities.map((a, idx) =>
            normalizeActivity(a, `act-${issue.id}-${idx}`)
          )
        )
      : [],
    comments: Array.isArray(issue.comments)
      ? issue.comments.map((c) => ({ ...c }))
      : [],
    extraEvidence: Array.isArray(issue.extraEvidence)
      ? issue.extraEvidence.map((e) => ({ ...e }))
      : [],
    withdrawalRequest: issue.withdrawalRequest
      ? { ...issue.withdrawalRequest }
      : null,
  }
}

function sanitizeIssueForStorage(issue) {
  return {
    ...issue,
    photos: (issue.photos || []).map((p, idx) => {
      if (typeof p === 'string') return p
      return {
        id: p.id || `photo-${issue.id}-${idx}`,
        label: p.label,
        name: p.name,
        sizeLabel: p.sizeLabel,
        type: p.type,
        url: '',
        previewUnavailableAfterRefresh: true,
      }
    }),
    extraEvidence: (issue.extraEvidence || []).map((e) => ({
      id: e.id,
      name: e.name,
      sizeLabel: e.sizeLabel,
      type: e.type,
      addedAt: e.addedAt,
      url: '',
      previewUnavailableAfterRefresh: true,
    })),
  }
}

function seedCanonicalIssues() {
  const govSeeded = MOCK_GOVERNMENT_ISSUES.map((issue) =>
    cloneCanonicalIssue({
      ...issue,
      visibleInGovernment: true,
      visibleInCitizen: false,
      isUserSubmitted: false,
    })
  )

  const govIds = new Set(govSeeded.map((i) => i.id))
  const citizenSeeded = MOCK_MY_ISSUES.filter((i) => !govIds.has(i.id)).map(
    (issue) =>
      cloneCanonicalIssue({
        ...issue,
        visibleInCitizen: true,
        visibleInGovernment: false,
        isUserSubmitted: false,
      })
  )

  return [...citizenSeeded, ...govSeeded]
}

let inMemoryCanonicalStore = null

export function saveCanonicalDemoIssues(issues) {
  if (!isDemoModeActive()) return
  inMemoryCanonicalStore = issues.map(cloneCanonicalIssue)
  try {
    const sanitized = issues.map(sanitizeIssueForStorage)
    sessionStorage.setItem(CANONICAL_DEMO_STORAGE_KEY, JSON.stringify(sanitized))
  } catch {
    // Ignore sessionStorage quota or unavailable errors
  }
}

export function loadCanonicalDemoIssues() {
  if (!isDemoModeActive()) {
    return []
  }

  try {
    const raw = sessionStorage.getItem(CANONICAL_DEMO_STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed) && parsed.length > 0) {
        const prevMap = new Map(
          (inMemoryCanonicalStore || []).map((item) => [item.id, item])
        )
        const hydrated = parsed.map((stored) => {
          const cloned = cloneCanonicalIssue(stored)
          const mem = prevMap.get(cloned.id)
          if (mem) {
            const memPhotoById = new Map(
              (mem.photos || [])
                .filter((p) => p && typeof p === 'object')
                .map((p) => [p.id, p.url])
            )
            cloned.photos = (cloned.photos || []).map((p) => {
              if (typeof p === 'string') return p
              const restoredUrl = memPhotoById.get(p.id) || p.url || ''
              return {
                ...p,
                url: restoredUrl,
                previewUnavailableAfterRefresh: !restoredUrl,
              }
            })

            const memEvMap = new Map(
              (mem.extraEvidence || []).map((e) => [e.id, e.url])
            )
            cloned.extraEvidence = (cloned.extraEvidence || []).map((e) => {
              const restoredUrl = memEvMap.get(e.id) || e.url || ''
              return {
                ...e,
                url: restoredUrl,
                previewUnavailableAfterRefresh: !restoredUrl,
              }
            })
          }
          return cloned
        })
        inMemoryCanonicalStore = hydrated
        return hydrated
      }
    }
  } catch {
    // Ignore malformed sessionStorage and re-seed cleanly
  }

  const seeded = seedCanonicalIssues()
  saveCanonicalDemoIssues(seeded)
  return seeded
}

export function resetCanonicalDemoIssues() {
  if (!isDemoModeActive()) return
  inMemoryCanonicalStore = null
  try {
    sessionStorage.removeItem(CANONICAL_DEMO_STORAGE_KEY)
  } catch {
    // Ignore storage errors
  }
}

export function getCanonicalCitizenIssues() {
  return loadCanonicalDemoIssues()
    .filter((item) => item.visibleInCitizen)
    .map(cloneCanonicalIssue)
}

export function getCanonicalGovernmentIssues() {
  return loadCanonicalDemoIssues()
    .filter((item) => item.visibleInGovernment)
    .map(cloneCanonicalIssue)
}

export function upsertCanonicalDemoIssue(updatedIssue, { prepend = false } = {}) {
  if (!isDemoModeActive()) return updatedIssue
  const current = loadCanonicalDemoIssues()
  const idx = current.findIndex(
    (item) => item.id.toLowerCase() === String(updatedIssue.id).toLowerCase()
  )
  const cloned = cloneCanonicalIssue(updatedIssue)

  let next
  if (idx === -1) {
    next = prepend ? [cloned, ...current] : [...current, cloned]
  } else {
    next = current.map((item, i) => (i === idx ? cloned : item))
  }

  saveCanonicalDemoIssues(next)
  return cloneCanonicalIssue(cloned)
}

export function buildCanonicalNewCitizenIssue({
  trackingId,
  reportData,
  citizenName,
}) {
  const submittedAt = formatDemoDate()
  const submittedAtTime = formatDemoDateTime()
  const todayIso = getTodayISODate()
  const department = mapCategoryToDepartment(reportData.category)
  const street = reportData.streetAddress?.trim() || ''
  const locality = reportData.locality?.trim() || ''
  const landmark = reportData.landmark?.trim() || ''
  const city = reportData.city?.trim() || ''
  const pinCode = reportData.pinCode?.trim() || ''
  const locationText =
    [street, locality].filter(Boolean).join(', ') || city || 'Submitted Location'

  return cloneCanonicalIssue({
    id: trackingId,
    title: reportData.title.trim(),
    category: reportData.category,
    location: locationText,
    locationDetails: {
      streetAddress: street,
      locality,
      landmark,
      city,
      pinCode,
    },
    municipality: MOCK_MUNICIPALITY.name,
    municipalityId: MOCK_MUNICIPALITY.id,
    municipalityName: MOCK_MUNICIPALITY.name,
    ward: locality ? `Ward 1 - ${locality}` : 'Ward 1 - Northgate',
    submittedAt,
    submittedDate: todayIso,
    reportedAt: submittedAtTime,
    lastUpdated: submittedAtTime,
    lastUpdatedAt: submittedAtTime,
    status: 'awaiting_review',
    priority: 'medium',
    department,
    assignedOfficial: '',
    reviewed: false,
    overdue: false,
    slaTargetDays: 5,
    daysOpen: 0,
    summary: reportData.description.trim().slice(0, 140),
    description: reportData.description.trim(),
    citizenSummary: {
      reporterLabel: `${citizenName} (Citizen Portal)`,
      submittedVia: 'Citizen Web Portal (Demo)',
    },
    photos: (reportData.photos || []).map((p, idx) => ({
      id: `photo-${trackingId}-${idx}`,
      label: p.file?.name || p.name || `Photo ${idx + 1}`,
      name: p.file?.name || p.name || `Photo ${idx + 1}`,
      sizeLabel: p.file ? `${Math.max(1, Math.round(p.file.size / 1024))} KB` : p.sizeLabel || '',
      type: p.file?.type || p.type || 'image/jpeg',
      url: p.previewUrl || '',
      previewUnavailableAfterRefresh: false,
    })),
    comments: [],
    extraEvidence: [],
    withdrawalRequest: null,
    visibleInCitizen: true,
    visibleInGovernment: true,
    isUserSubmitted: true,
    activities: [
      {
        id: `act-${trackingId}-submit`,
        createdAtMs: Date.now(),
        eventType: 'Issue submitted (Demo)',
        action: 'Issue submitted (Demo)',
        previousStatus: null,
        newStatus: 'awaiting_review',
        source: 'citizen',
        official: citizenName,
        department: 'Citizen Portal',
        remarks: 'Submitted via Citizen Portal; synced to municipal triage queue (Demo).',
        remark: 'Submitted via Citizen Portal; synced to municipal triage queue (Demo).',
        timestamp: submittedAtTime,
        date: submittedAtTime,
      },
    ],
  })
}
