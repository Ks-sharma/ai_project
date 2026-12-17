import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  LayoutDashboard,
  Copy,
  Check,
  Calendar,
  MapPin,
  Building2,
  FileText,
  Camera,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Loader2,
  SearchX,
  RotateCcw,
  ExternalLink,
  ImageOff,
  Maximize2,
  X,
  UserCheck,
  FilePlus2,
  RefreshCw,
} from 'lucide-react'
import { MainLayout } from '../components/MainLayout'
import { getCitizenUser } from '../utils/sessionUser'
import { getIssueTimeline, ISSUE_STATUS_META } from '../data/myIssuesMock'
import {
  addCitizenComment,
  addCitizenEvidence,
  fetchIssueById,
  requestIssueWithdrawal,
} from '../services/issueService'
import { CitizenFollowUpComments } from '../components/citizen/CitizenFollowUpComments'
import { CitizenAdditionalEvidence } from '../components/citizen/CitizenAdditionalEvidence'
import { CitizenWithdrawalCard } from '../components/citizen/CitizenWithdrawalCard'

function getActivityMeta(item) {
  const actionLower = (item.action || '').toLowerCase()
  const deptLower = (item.department || '').toLowerCase()
  const isCitizen =
    item.source === 'citizen' || deptLower.includes('citizen portal')

  if (actionLower.includes('reject')) {
    return {
      Icon: XCircle,
      tone: 'rejected',
      badgeLabel: 'Official Update',
      isCitizen: false,
    }
  }
  if (actionLower.includes('resolv')) {
    return {
      Icon: CheckCircle2,
      tone: 'resolved',
      badgeLabel: 'Official Update',
      isCitizen: false,
    }
  }
  if (
    actionLower.includes('assign') ||
    actionLower.includes('work order') ||
    actionLower.includes('dispatch') ||
    actionLower.includes('routed')
  ) {
    return {
      Icon: UserCheck,
      tone: 'official',
      badgeLabel: 'Official Update',
      isCitizen: false,
    }
  }
  if (isCitizen) {
    return {
      Icon: FilePlus2,
      tone: 'citizen',
      badgeLabel: 'Citizen Activity',
      isCitizen: true,
    }
  }
  return {
    Icon: RefreshCw,
    tone: 'official',
    badgeLabel: 'Official Update',
    isCitizen: false,
  }
}

function formatFullAddress(issue) {
  const loc = issue?.locationDetails
  if (!loc) return issue?.location || ''
  const formattedLandmark = loc.landmark
    ? /^(near|opposite|beside|behind|next to)\b/i.test(loc.landmark.trim())
      ? loc.landmark.trim()
      : `Near ${loc.landmark.trim()}`
    : ''

  return [
    loc.streetAddress,
    loc.locality,
    formattedLandmark,
    loc.city,
    loc.pinCode,
  ]
    .filter(Boolean)
    .join(', ')
}

function hasValidCoordinates(coordinates) {
  return (
    coordinates &&
    typeof coordinates.lat === 'number' &&
    typeof coordinates.lng === 'number' &&
    Number.isFinite(coordinates.lat) &&
    Number.isFinite(coordinates.lng)
  )
}

export function IssueDetails() {
  const citizenUser = getCitizenUser()
  const { issueId } = useParams()
  const [issue, setIssue] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [retryToken, setRetryToken] = useState(0)
  const [copiedId, setCopiedId] = useState(false)
  const [copiedAddress, setCopiedAddress] = useState(false)
  const [previewPhoto, setPreviewPhoto] = useState(null)
  const [failedPhotos, setFailedPhotos] = useState({})
  const copyIdTimerRef = useRef(null)
  const copyAddrTimerRef = useRef(null)

  useEffect(() => {
    let cancelled = false

    async function runFetch() {
      try {
        const data = await fetchIssueById(issueId)
        if (!cancelled) {
          setIssue(data)
          setError('')
          setFailedPhotos({})
          setPreviewPhoto(null)
          setIsLoading(false)
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : 'Unable to load issue details.'
          )
          setIssue(null)
          setIsLoading(false)
        }
      }
    }

    runFetch()
    return () => {
      cancelled = true
    }
  }, [issueId, retryToken])

  useEffect(() => {
    return () => {
      if (copyIdTimerRef.current) clearTimeout(copyIdTimerRef.current)
      if (copyAddrTimerRef.current) clearTimeout(copyAddrTimerRef.current)
    }
  }, [])

  useEffect(() => {
    if (!previewPhoto) return
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setPreviewPhoto(null)
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [previewPhoto])

  function handleRetry() {
    setIsLoading(true)
    setError('')
    setRetryToken((prev) => prev + 1)
  }

  async function handleCopyId() {
    if (!issue?.id) return
    try {
      await navigator.clipboard.writeText(issue.id)
      setCopiedId(true)
      if (copyIdTimerRef.current) clearTimeout(copyIdTimerRef.current)
      copyIdTimerRef.current = setTimeout(() => setCopiedId(false), 2000)
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  }

  async function handleCopyAddress() {
    const fullAddress = formatFullAddress(issue)
    if (!fullAddress) return
    try {
      await navigator.clipboard.writeText(fullAddress)
      setCopiedAddress(true)
      if (copyAddrTimerRef.current) clearTimeout(copyAddrTimerRef.current)
      copyAddrTimerRef.current = setTimeout(() => setCopiedAddress(false), 2000)
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  }

  const statusInfo = issue
    ? ISSUE_STATUS_META[issue.status] || {
        label: issue.status,
        className: 'status-reported',
        description: '',
      }
    : null

  const timeline = issue ? getIssueTimeline(issue) : []
  const activities = Array.isArray(issue?.activities) ? issue.activities : []
  const lastUpdated = activities.length > 0 ? activities[0]?.date : ''
  const photos = Array.isArray(issue?.photos) ? issue.photos : []
  const loc = issue?.locationDetails
  const validCoords = hasValidCoordinates(loc?.coordinates)

  return (
    <MainLayout user={citizenUser}>
      <div className="dashboard-content">
        <span className="sr-only" aria-live="polite">
          {copiedId && issue
            ? `Tracking ID ${issue.id} copied to clipboard.`
            : copiedAddress
              ? 'Location address copied to clipboard.'
              : ''}
        </span>

        {/* Top Breadcrumb / Navigation */}
        <nav className="details-nav-bar" aria-label="Issue navigation">
          <div className="details-nav-links">
            <Link to="/issues" className="details-back-link">
              <ArrowLeft size={16} aria-hidden="true" />
              <span>Back to My Issues</span>
            </Link>
            <Link to="/dashboard" className="details-back-link">
              <LayoutDashboard size={16} aria-hidden="true" />
              <span>Dashboard</span>
            </Link>
          </div>

          {issue && (
            <button
              type="button"
              className={`copy-id-btn details-copy-btn ${
                copiedId ? 'copied' : ''
              }`}
              onClick={handleCopyId}
              aria-label={`Copy tracking ID ${issue.id}`}
            >
              {copiedId ? (
                <>
                  <Check size={14} aria-hidden="true" />
                  <span>Copied {issue.id}</span>
                </>
              ) : (
                <>
                  <Copy size={14} aria-hidden="true" />
                  <span>Copy Tracking ID</span>
                </>
              )}
            </button>
          )}
        </nav>

        {/* Loading State */}
        {isLoading && (
          <section className="details-state-card" aria-busy="true">
            <Loader2 size={28} className="spin-icon" aria-hidden="true" />
            <h2>Loading issue details...</h2>
            <p>Fetching tracking status and activity history for {issueId}.</p>
          </section>
        )}

        {/* Error State */}
        {!isLoading && error && (
          <section className="details-state-card" role="alert">
            <span className="state-icon-circle error" aria-hidden="true">
              <AlertCircle size={26} />
            </span>
            <h2>Unable to Load Issue</h2>
            <p>{error}</p>
            <div className="details-state-actions">
              <button
                type="button"
                className="quick-action-btn"
                onClick={handleRetry}
              >
                <RotateCcw size={16} aria-hidden="true" />
                <span>Try Again</span>
              </button>
              <Link to="/issues" className="report-secondary-btn">
                Back to My Issues
              </Link>
            </div>
          </section>
        )}

        {/* Missing Issue State */}
        {!isLoading && !error && !issue && (
          <section className="details-state-card" role="status">
            <span className="state-icon-circle" aria-hidden="true">
              <SearchX size={26} />
            </span>
            <h2>Issue Not Found</h2>
            <p>
              We couldn&apos;t find a civic issue matching tracking ID{' '}
              <strong>{issueId}</strong>.
            </p>
            <div className="details-state-actions">
              <Link to="/issues" className="quick-action-btn">
                Back to My Issues
              </Link>
              <Link to="/dashboard" className="report-secondary-btn">
                Dashboard
              </Link>
            </div>
          </section>
        )}

        {/* Loaded Issue Details */}
        {!isLoading && !error && issue && (
          <>
            {/* Summary Header Card */}
            <section
              className="details-hero-card"
              aria-labelledby="issue-details-title"
            >
              <div className="details-hero-top">
                <div className="details-badges-row">
                  <span className="tracking-id-chip">{issue.id}</span>
                  <span className="category-pill">{issue.category}</span>
                </div>
                <span
                  className={`status-badge ${statusInfo.className}`}
                  aria-label={`Current status: ${statusInfo.label}`}
                >
                  {statusInfo.label}
                </span>
              </div>

              <h1 id="issue-details-title">{issue.title}</h1>

              {statusInfo.description && (
                <p className="details-status-explanation">
                  {statusInfo.description}
                </p>
              )}

              <div className="details-meta-strip">
                <span>
                  <Calendar size={15} aria-hidden="true" />
                  Submitted {issue.submittedAt}
                </span>
                {lastUpdated && (
                  <span>
                    <Clock size={15} aria-hidden="true" />
                    Last updated {lastUpdated}
                  </span>
                )}
                {issue.department && (
                  <span>
                    <Building2 size={15} aria-hidden="true" />
                    {issue.department}
                  </span>
                )}
              </div>
            </section>

            {/* Two-Column Desktop / Single-Column Mobile Grid */}
            <div className="issue-details-grid">
              {/* Main Column */}
              <div className="issue-details-main">
                {/* Full Description */}
                <section
                  className="details-card"
                  aria-labelledby="desc-heading"
                >
                  <div className="details-card-header">
                    <FileText size={18} aria-hidden="true" />
                    <h2 id="desc-heading">Description</h2>
                  </div>
                  <p className="details-description">
                    {issue.description || issue.summary}
                  </p>
                </section>

                {/* Complete Location Details */}
                <section className="details-card" aria-labelledby="loc-heading">
                  <div className="details-card-header-row">
                    <div className="details-card-header">
                      <MapPin size={18} aria-hidden="true" />
                      <h2 id="loc-heading">Location Details</h2>
                    </div>

                    <div className="location-actions-row">
                      <button
                        type="button"
                        className={`copy-id-btn ${
                          copiedAddress ? 'copied' : ''
                        }`}
                        onClick={handleCopyAddress}
                        aria-label="Copy full address"
                      >
                        {copiedAddress ? (
                          <>
                            <Check size={13} aria-hidden="true" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy size={13} aria-hidden="true" />
                            <span>Copy Address</span>
                          </>
                        )}
                      </button>

                      {validCoords && (
                        <a
                          href={`https://www.google.com/maps?q=${loc.coordinates.lat},${loc.coordinates.lng}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="copy-id-btn maps-link-btn"
                        >
                          <ExternalLink size={13} aria-hidden="true" />
                          <span>Open in Maps</span>
                        </a>
                      )}
                    </div>
                  </div>

                  {loc ? (
                    <dl className="details-location-grid">
                      <div>
                        <dt>Street Address</dt>
                        <dd>{loc.streetAddress}</dd>
                      </div>
                      <div>
                        <dt>Area / Locality</dt>
                        <dd>{loc.locality}</dd>
                      </div>
                      {loc.landmark && (
                        <div>
                          <dt>Landmark</dt>
                          <dd>{loc.landmark}</dd>
                        </div>
                      )}
                      <div>
                        <dt>City</dt>
                        <dd>{loc.city}</dd>
                      </div>
                      <div>
                        <dt>PIN Code</dt>
                        <dd>{loc.pinCode}</dd>
                      </div>
                    </dl>
                  ) : (
                    <p className="details-description">{issue.location}</p>
                  )}
                </section>

                {/* Photo Evidence */}
                <section
                  className="details-card"
                  aria-labelledby="photos-heading"
                >
                  <div className="details-card-header">
                    <Camera size={18} aria-hidden="true" />
                    <h2 id="photos-heading">Photo Evidence</h2>
                  </div>
                  {photos.length > 0 ? (
                    <div className="photo-preview-grid">
                      {photos.map((photo, idx) => {
                        const key = photo.url || `photo-${idx}`
                        const isBroken = Boolean(failedPhotos[key])
                        const label =
                          photo.name || `Evidence photo ${idx + 1}`

                        return (
                          <div key={key} className="photo-preview-card">
                            {isBroken || !photo.url ? (
                              <div className="photo-fallback-box">
                                <ImageOff size={20} aria-hidden="true" />
                                <span>
                                  {photo.previewUnavailableAfterRefresh
                                    ? 'Preview unavailable after refresh'
                                    : 'Image unavailable'}
                                </span>
                                {photo.name && (
                                  <small className="photo-fallback-meta">
                                    {photo.name}
                                    {photo.sizeLabel
                                      ? ` (${photo.sizeLabel})`
                                      : ''}
                                  </small>
                                )}
                              </div>
                            ) : (
                              <button
                                type="button"
                                className="photo-thumb-btn"
                                onClick={() =>
                                  setPreviewPhoto({ url: photo.url, label })
                                }
                                aria-label={`View larger preview of ${label}`}
                              >
                                <img
                                  src={photo.url}
                                  alt={label}
                                  onError={() =>
                                    setFailedPhotos((prev) => ({
                                      ...prev,
                                      [key]: true,
                                    }))
                                  }
                                />
                                <span
                                  className="photo-zoom-hint"
                                  aria-hidden="true"
                                >
                                  <Maximize2 size={13} />
                                </span>
                              </button>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  ) : (
                    <div className="details-empty-inline">
                      <Camera size={18} aria-hidden="true" />
                      <span>
                        No photo evidence was attached to this report.
                      </span>
                    </div>
                  )}
                </section>

                {/* Official Updates / Activity History */}
                <section
                  className="details-card"
                  aria-labelledby="activity-heading"
                >
                  <div className="details-card-header">
                    <Clock size={18} aria-hidden="true" />
                    <h2 id="activity-heading">
                      Official Updates &amp; Activity History
                    </h2>
                  </div>

                  {activities.length > 0 ? (
                    <ul className="activity-history-list">
                      {activities.map((item) => {
                        const meta = getActivityMeta(item)
                        const ActivityIcon = meta.Icon
                        return (
                          <li
                            key={item.id}
                            className={`activity-item ${
                              meta.isCitizen ? 'activity-citizen' : 'activity-official'
                            }`}
                          >
                            <div className="activity-icon-wrap" aria-hidden="true">
                              <ActivityIcon size={16} />
                            </div>
                            <div className="activity-content">
                              <div className="activity-top">
                                <div className="activity-title-group">
                                  <strong>{item.action}</strong>
                                  <span
                                    className={`activity-source-badge ${
                                      meta.isCitizen
                                        ? 'source-citizen'
                                        : 'source-official'
                                    }`}
                                  >
                                    {meta.badgeLabel}
                                  </span>
                                </div>
                                <span className="activity-date">
                                  {item.date}
                                </span>
                              </div>
                              {(item.department || item.official) && (
                                <span className="activity-dept">
                                  {item.official
                                    ? `${item.official} · ${item.department}`
                                    : item.department}
                                </span>
                              )}
                              {item.remark && (
                                <p className="activity-remark">{item.remark}</p>
                              )}
                            </div>
                          </li>
                        )
                      })}
                    </ul>
                  ) : (
                    <div className="details-empty-inline">
                      <Clock size={18} aria-hidden="true" />
                      <span>
                        No official department updates have been posted yet.
                        Updates will appear here as your issue is reviewed.
                      </span>
                    </div>
                  )}
                </section>
                <CitizenAdditionalEvidence
                  evidence={issue.extraEvidence || []}
                  onAddEvidence={async (items) => {
                    const updated = await addCitizenEvidence(issue.id, items)
                    setIssue(updated)
                  }}
                />

                <CitizenFollowUpComments
                  comments={issue.comments || []}
                  onAddComment={async (text) => {
                    const updated = await addCitizenComment(issue.id, text)
                    setIssue(updated)
                  }}
                />
              </div>

              {/* Right Column: Vertical Progress Timeline + Withdrawal */}
              <aside
                className="issue-details-side"
                aria-labelledby="timeline-heading"
              >
                <section className="details-card">
                  <div className="details-card-header">
                    <CheckCircle2 size={18} aria-hidden="true" />
                    <h2 id="timeline-heading">Progress Timeline</h2>
                  </div>

                  {timeline.length === 0 ? (
                    <p className="details-muted">
                      Timeline stages are not available for this issue yet.
                    </p>
                  ) : (
                    <ol className="tracking-timeline">
                      {timeline.map((step) => {
                        const state =
                          step.state ||
                          (step.completed ? 'completed' : 'pending')
                        return (
                          <li
                            key={step.stage}
                            className={`tracking-step state-${state}`}
                            aria-current={state === 'current' ? 'step' : undefined}
                          >
                            <span
                              className="tracking-marker"
                              aria-hidden="true"
                            >
                              {state === 'completed' && <Check size={12} />}
                              {state === 'rejected' && <XCircle size={13} />}
                            </span>
                            <div className="tracking-body">
                              <div className="tracking-row">
                                <div className="tracking-stage-label">
                                  <strong>{step.stage}</strong>
                                  {state === 'current' && (
                                    <span className="current-stage-pill">
                                      Current
                                    </span>
                                  )}
                                </div>
                                {step.date && <span>{step.date}</span>}
                              </div>
                              {step.note && <p>{step.note}</p>}
                            </div>
                          </li>
                        )
                      })}
                    </ol>
                  )}
                </section>

                <CitizenWithdrawalCard
                  status={issue.status}
                  withdrawalRequest={issue.withdrawalRequest}
                  onRequestWithdrawal={async (reason) => {
                    const updated = await requestIssueWithdrawal(
                      issue.id,
                      reason
                    )
                    setIssue(updated)
                  }}
                />
              </aside>
            </div>
          </>
        )}
      </div>

      {/* Photo Lightbox Preview Modal */}
      {previewPhoto && (
        <div
          className="issue-modal-backdrop"
          onClick={() => setPreviewPhoto(null)}
        >
          <div
            className="photo-lightbox"
            role="dialog"
            aria-modal="true"
            aria-label={previewPhoto.label}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="photo-lightbox-header">
              <strong>{previewPhoto.label}</strong>
              <button
                type="button"
                className="issue-modal-close"
                onClick={() => setPreviewPhoto(null)}
                aria-label="Close photo preview"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
            <img
              src={previewPhoto.url}
              alt={previewPhoto.label}
              className="photo-lightbox-img"
            />
          </div>
        </div>
      )}
    </MainLayout>
  )
}
