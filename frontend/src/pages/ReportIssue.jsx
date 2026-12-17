import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  FileText,
  MapPin,
  Camera,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  Loader2,
  Upload,
  X,
  Map,
  Copy,
  Check,
  LayoutDashboard,
} from 'lucide-react'
import { MainLayout } from '../components/MainLayout'
import { getCitizenUser } from '../utils/sessionUser'
import {
  MAX_IMAGES_COUNT,
  REPORT_CATEGORIES,
  validateImageFiles,
  validateIssueField,
  validateReportForm,
} from '../utils/reportValidation'
import { submitIssueReport } from '../services/issueService'

const INITIAL_VALUES = {
  title: '',
  category: '',
  description: '',
  streetAddress: '',
  locality: '',
  landmark: '',
  city: '',
  pinCode: '',
}

function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

const INITIAL_ERRORS = {
  title: '',
  category: '',
  description: '',
  streetAddress: '',
  locality: '',
  city: '',
  pinCode: '',
}

function createSubmissionKey() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID()
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (char) => {
    const random = Math.floor(Math.random() * 16)
    return (char === 'x' ? random : (random & 0x3) | 0x8).toString(16)
  })
}

export function ReportIssue() {
  const citizenUser = getCitizenUser()
  const [step, setStep] = useState('form') // 'form' | 'review' | 'success'
  const [values, setValues] = useState(INITIAL_VALUES)
  const [errors, setErrors] = useState(INITIAL_ERRORS)
  const [photos, setPhotos] = useState([]) // [{ id, file, previewUrl }]
  const [uploadErrors, setUploadErrors] = useState([])
  const [isDragging, setIsDragging] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [confirmation, setConfirmation] = useState(null)
  const [copiedTrackingId, setCopiedTrackingId] = useState(false)
  const idempotencyKeyRef = useRef(createSubmissionKey())

  const photosRef = useRef([])
  const fileInputRef = useRef(null)
  const fieldRefs = {
    title: useRef(null),
    category: useRef(null),
    description: useRef(null),
    streetAddress: useRef(null),
    locality: useRef(null),
    city: useRef(null),
    pinCode: useRef(null),
  }

  useEffect(() => {
    photosRef.current = photos
  }, [photos])

  useEffect(() => {
    return () => {
      for (const item of photosRef.current) {
        URL.revokeObjectURL(item.previewUrl)
      }
    }
  }, [])

  function handleFieldChange(field, nextValue) {
    setSubmitError('')
    setValues((prev) => ({ ...prev, [field]: nextValue }))
    if (errors[field]) {
      setErrors((prev) => ({
        ...prev,
        [field]: validateIssueField(field, nextValue),
      }))
    }
  }

  function handleFieldBlur(field) {
    setErrors((prev) => ({
      ...prev,
      [field]: validateIssueField(field, values[field]),
    }))
  }

  function processIncomingFiles(fileList) {
    if (!fileList || fileList.length === 0) return

    const { acceptedFiles, errors: nextUploadErrors } = validateImageFiles(
      fileList,
      photos.length
    )

    setUploadErrors(nextUploadErrors)

    if (acceptedFiles.length > 0) {
      const nextItems = acceptedFiles.map((file) => ({
        id: `${file.name}-${file.size}-${Math.random().toString(36).slice(2, 8)}`,
        file,
        previewUrl: URL.createObjectURL(file),
      }))
      setPhotos((prev) => [...prev, ...nextItems])
    }
  }

  function handleFileSelection(event) {
    processIncomingFiles(event.target.files)
    // Reset input so re-selecting the same file works cleanly
    event.target.value = ''
  }

  function handleDragOver(event) {
    event.preventDefault()
    if (photos.length < MAX_IMAGES_COUNT && !isDragging) {
      setIsDragging(true)
    }
  }

  function handleDragLeave(event) {
    event.preventDefault()
    if (!event.currentTarget.contains(event.relatedTarget)) {
      setIsDragging(false)
    }
  }

  function handleDrop(event) {
    event.preventDefault()
    setIsDragging(false)
    if (photos.length >= MAX_IMAGES_COUNT) return
    processIncomingFiles(event.dataTransfer.files)
  }

  function handleRemovePhoto(photoId) {
    setUploadErrors([])
    setPhotos((prev) => {
      const target = prev.find((item) => item.id === photoId)
      if (target) {
        URL.revokeObjectURL(target.previewUrl)
      }
      return prev.filter((item) => item.id !== photoId)
    })
  }

  function handleReviewContinue(event) {
    event.preventDefault()
    setSubmitError('')

    const nextErrors = validateReportForm(values)
    const firstInvalidKey = Object.keys(nextErrors).find(
      (key) => nextErrors[key]
    )

    if (firstInvalidKey) {
      setErrors(nextErrors)
      fieldRefs[firstInvalidKey]?.current?.focus()
      return
    }

    setErrors(INITIAL_ERRORS)
    setStep('review')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function handleFinalSubmit() {
    if (isSubmitting) return
    setSubmitError('')
    setIsSubmitting(true)

    try {
      const result = await submitIssueReport({
        ...values,
        photos,
      }, idempotencyKeyRef.current)
      setConfirmation(result)
      setStep('success')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : 'Unable to submit your report right now.'
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleCopyTrackingId() {
    if (!confirmation?.trackingId) return
    try {
      await navigator.clipboard.writeText(confirmation.trackingId)
      setCopiedTrackingId(true)
      setTimeout(() => setCopiedTrackingId(false), 2000)
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  }

  function handleStartAnother() {
    for (const item of photos) {
      URL.revokeObjectURL(item.previewUrl)
    }
    setValues(INITIAL_VALUES)
    setErrors(INITIAL_ERRORS)
    setPhotos([])
    setUploadErrors([])
    setSubmitError('')
    setConfirmation(null)
    setCopiedTrackingId(false)
    idempotencyKeyRef.current = createSubmissionKey()
    setStep('form')
  }

  return (
    <MainLayout user={citizenUser}>
      <div className="dashboard-content report-page-content">
        {/* Page Heading */}
        <section className="welcome-banner" aria-label="Report an Issue header">
          <div>
            <span className="welcome-eyebrow">CITIZEN SUBMISSION</span>
            <h1>Report an Issue</h1>
            <p>Help improve your community by reporting a civic issue.</p>
          </div>

          <ol className="report-stepper" aria-label="Submission progress">
            <li
              className={`stepper-pill ${step === 'form' ? 'active' : 'done'}`}
              aria-current={step === 'form' ? 'step' : undefined}
            >
              <span className="stepper-num">1</span>
              <span>Details</span>
            </li>
            <li
              className={`stepper-pill ${
                step === 'review'
                  ? 'active'
                  : step === 'success'
                    ? 'done'
                    : ''
              }`}
              aria-current={step === 'review' ? 'step' : undefined}
            >
              <span className="stepper-num">2</span>
              <span>Review</span>
            </li>
            <li
              className={`stepper-pill ${step === 'success' ? 'active' : ''}`}
              aria-current={step === 'success' ? 'step' : undefined}
            >
              <span className="stepper-num">3</span>
              <span>Confirmation</span>
            </li>
          </ol>
        </section>

        {/* STEP 1: FORM */}
        {step === 'form' && (
          <form
            className="report-form"
            onSubmit={handleReviewContinue}
            noValidate
          >
            {/* Section 1: Issue Information */}
            <section className="report-card" aria-labelledby="section-issue-info">
              <div className="report-card-header">
                <span className="report-section-icon" aria-hidden="true">
                  <FileText size={19} />
                </span>
                <div>
                  <h2 id="section-issue-info">Issue Information</h2>
                  <p>Describe what happened and choose the best category.</p>
                </div>
              </div>

              <div className="report-fields-grid">
                <div className="report-field full-span">
                  <label htmlFor="report-title" className="field-label">
                    Issue title
                  </label>
                  <input
                    ref={fieldRefs.title}
                    id="report-title"
                    name="title"
                    type="text"
                    maxLength={160}
                    placeholder="e.g., Broken streetlight near Oakwood crosswalk"
                    value={values.title}
                    onChange={(e) => handleFieldChange('title', e.target.value)}
                    onBlur={() => handleFieldBlur('title')}
                    aria-required="true"
                    aria-invalid={Boolean(errors.title)}
                    aria-describedby={
                      errors.title ? 'report-title-error' : undefined
                    }
                    className={errors.title ? 'input-error' : ''}
                  />
                  {errors.title && (
                    <p
                      id="report-title-error"
                      className="field-error"
                      role="alert"
                    >
                      <AlertCircle size={14} aria-hidden="true" />
                      <span>{errors.title}</span>
                    </p>
                  )}
                </div>

                <div className="report-field full-span">
                  <label htmlFor="report-category" className="field-label">
                    Category
                  </label>
                  <select
                    ref={fieldRefs.category}
                    id="report-category"
                    name="category"
                    value={values.category}
                    onChange={(e) =>
                      handleFieldChange('category', e.target.value)
                    }
                    onBlur={() => handleFieldBlur('category')}
                    aria-required="true"
                    aria-invalid={Boolean(errors.category)}
                    aria-describedby={
                      errors.category ? 'report-category-error' : undefined
                    }
                    className={errors.category ? 'input-error' : ''}
                  >
                    <option value="">Select a category...</option>
                    {REPORT_CATEGORIES.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                  {errors.category && (
                    <p
                      id="report-category-error"
                      className="field-error"
                      role="alert"
                    >
                      <AlertCircle size={14} aria-hidden="true" />
                      <span>{errors.category}</span>
                    </p>
                  )}
                </div>

                <div className="report-field full-span">
                  <div className="report-label-row">
                    <label htmlFor="report-description" className="field-label">
                      Detailed description
                    </label>
                    <span className="char-hint">
                      {values.description.trim().length} / 20+ chars
                    </span>
                  </div>
                  <textarea
                    ref={fieldRefs.description}
                    id="report-description"
                    name="description"
                    rows={4}
                    maxLength={5000}
                    placeholder="Share helpful details such as how long the issue has been present and any safety impact..."
                    value={values.description}
                    onChange={(e) =>
                      handleFieldChange('description', e.target.value)
                    }
                    onBlur={() => handleFieldBlur('description')}
                    aria-required="true"
                    aria-invalid={Boolean(errors.description)}
                    aria-describedby={
                      errors.description
                        ? 'report-description-error'
                        : undefined
                    }
                    className={errors.description ? 'input-error' : ''}
                  />
                  {errors.description && (
                    <p
                      id="report-description-error"
                      className="field-error"
                      role="alert"
                    >
                      <AlertCircle size={14} aria-hidden="true" />
                      <span>{errors.description}</span>
                    </p>
                  )}
                </div>
              </div>
            </section>

            {/* Section 2: Location Information */}
            <section
              className="report-card"
              aria-labelledby="section-location-info"
            >
              <div className="report-card-header">
                <span className="report-section-icon" aria-hidden="true">
                  <MapPin size={19} />
                </span>
                <div>
                  <h2 id="section-location-info">Location Information</h2>
                  <p>
                    Tell us where the issue is located so city teams can find
                    it.
                  </p>
                </div>
              </div>

              <div className="report-fields-grid">
                <div className="report-field full-span">
                  <label htmlFor="report-street" className="field-label">
                    Street address
                  </label>
                  <input
                    ref={fieldRefs.streetAddress}
                    id="report-street"
                    name="streetAddress"
                    type="text"
                    maxLength={300}
                    placeholder="e.g., 240 Maple Street, near Bus Stop #4"
                    value={values.streetAddress}
                    onChange={(e) =>
                      handleFieldChange('streetAddress', e.target.value)
                    }
                    onBlur={() => handleFieldBlur('streetAddress')}
                    aria-required="true"
                    aria-invalid={Boolean(errors.streetAddress)}
                    aria-describedby={
                      errors.streetAddress ? 'report-street-error' : undefined
                    }
                    className={errors.streetAddress ? 'input-error' : ''}
                  />
                  {errors.streetAddress && (
                    <p
                      id="report-street-error"
                      className="field-error"
                      role="alert"
                    >
                      <AlertCircle size={14} aria-hidden="true" />
                      <span>{errors.streetAddress}</span>
                    </p>
                  )}
                </div>

                <div className="report-field">
                  <label htmlFor="report-locality" className="field-label">
                    Area / locality
                  </label>
                  <input
                    ref={fieldRefs.locality}
                    id="report-locality"
                    name="locality"
                    type="text"
                    maxLength={160}
                    placeholder="e.g., Downtown District"
                    value={values.locality}
                    onChange={(e) =>
                      handleFieldChange('locality', e.target.value)
                    }
                    onBlur={() => handleFieldBlur('locality')}
                    aria-required="true"
                    aria-invalid={Boolean(errors.locality)}
                    aria-describedby={
                      errors.locality ? 'report-locality-error' : undefined
                    }
                    className={errors.locality ? 'input-error' : ''}
                  />
                  {errors.locality && (
                    <p
                      id="report-locality-error"
                      className="field-error"
                      role="alert"
                    >
                      <AlertCircle size={14} aria-hidden="true" />
                      <span>{errors.locality}</span>
                    </p>
                  )}
                </div>

                <div className="report-field">
                  <label htmlFor="report-landmark" className="field-label">
                    Landmark / Nearby Reference{' '}
                    <span className="optional-label">(Optional)</span>
                  </label>
                  <input
                    id="report-landmark"
                    name="landmark"
                    type="text"
                    maxLength={200}
                    placeholder="e.g., Opposite Central Library"
                    value={values.landmark}
                    onChange={(e) =>
                      handleFieldChange('landmark', e.target.value)
                    }
                  />
                </div>

                <div className="report-field">
                  <label htmlFor="report-city" className="field-label">
                    City
                  </label>
                  <input
                    ref={fieldRefs.city}
                    id="report-city"
                    name="city"
                    type="text"
                    maxLength={120}
                    placeholder="e.g., Bengaluru"
                    value={values.city}
                    onChange={(e) => handleFieldChange('city', e.target.value)}
                    onBlur={() => handleFieldBlur('city')}
                    aria-required="true"
                    aria-invalid={Boolean(errors.city)}
                    aria-describedby={
                      errors.city ? 'report-city-error' : undefined
                    }
                    className={errors.city ? 'input-error' : ''}
                  />
                  {errors.city && (
                    <p
                      id="report-city-error"
                      className="field-error"
                      role="alert"
                    >
                      <AlertCircle size={14} aria-hidden="true" />
                      <span>{errors.city}</span>
                    </p>
                  )}
                </div>

                <div className="report-field">
                  <label htmlFor="report-pin" className="field-label">
                    PIN code
                  </label>
                  <input
                    ref={fieldRefs.pinCode}
                    id="report-pin"
                    name="pinCode"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="e.g., 560001"
                    value={values.pinCode}
                    onChange={(e) =>
                      handleFieldChange('pinCode', e.target.value)
                    }
                    onBlur={() => handleFieldBlur('pinCode')}
                    aria-required="true"
                    aria-invalid={Boolean(errors.pinCode)}
                    aria-describedby={
                      errors.pinCode ? 'report-pin-error' : undefined
                    }
                    className={errors.pinCode ? 'input-error' : ''}
                  />
                  {errors.pinCode && (
                    <p
                      id="report-pin-error"
                      className="field-error"
                      role="alert"
                    >
                      <AlertCircle size={14} aria-hidden="true" />
                      <span>{errors.pinCode}</span>
                    </p>
                  )}
                </div>
              </div>

              {/* Polished location summary & planned map pin slot (no fake map) */}
              <div
                className="map-placeholder-box"
                role="note"
                aria-label="Planned map pin integration"
              >
                <Map size={20} aria-hidden="true" />
                <div className="map-placeholder-content">
                  <div className="map-placeholder-title-row">
                    <strong>Location Pin &amp; Map Selection</strong>
                    <span className="planned-badge">Planned</span>
                  </div>
                  <p>
                    Interactive map pin dropping is planned for a future update.
                    Your entered address fields above will be used to route this
                    report.
                  </p>
                  {(values.streetAddress.trim() ||
                    values.locality.trim() ||
                    values.city.trim()) && (
                    <div className="location-preview-pill">
                      <MapPin size={13} aria-hidden="true" />
                      <span>
                        {[
                          values.streetAddress.trim(),
                          values.locality.trim(),
                          values.landmark.trim()
                            ? `Near ${values.landmark.trim()}`
                            : '',
                          values.city.trim(),
                          values.pinCode.trim(),
                        ]
                          .filter(Boolean)
                          .join(', ')}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </section>

            {/* Section 3: Photo Evidence */}
            <section
              className="report-card"
              aria-labelledby="section-photo-evidence"
            >
              <div className="report-card-header">
                <span className="report-section-icon" aria-hidden="true">
                  <Camera size={19} />
                </span>
                <div>
                  <h2 id="section-photo-evidence">Photo Evidence (Optional)</h2>
                  <p>
                    Attach up to {MAX_IMAGES_COUNT} photos (JPG, PNG, or WEBP,
                    max 5 MB each).
                  </p>
                </div>
              </div>

              <div
                className={`photo-upload-area ${isDragging ? 'dragging' : ''} ${
                  photos.length >= MAX_IMAGES_COUNT ? 'upload-limit' : ''
                }`}
                onDragEnter={handleDragOver}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
              >
                <input
                  ref={fileInputRef}
                  id="report-photos"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  onChange={handleFileSelection}
                  className="sr-only"
                  disabled={photos.length >= MAX_IMAGES_COUNT}
                />
                <div className="photo-upload-copy">
                  <Upload size={20} aria-hidden="true" />
                  <div>
                    <strong>
                      {isDragging
                        ? 'Drop your photos here'
                        : 'Drag and drop images here, or browse'}
                    </strong>
                    <span>
                      JPG, PNG, or WEBP · Up to 5 MB each · {photos.length} /{' '}
                      {MAX_IMAGES_COUNT} attached
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  className="photo-upload-trigger"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={photos.length >= MAX_IMAGES_COUNT}
                >
                  <span>
                    {photos.length >= MAX_IMAGES_COUNT
                      ? `Limit Reached (${MAX_IMAGES_COUNT}/${MAX_IMAGES_COUNT})`
                      : 'Browse Photos'}
                  </span>
                </button>
              </div>

              {uploadErrors.length > 0 && (
                <div className="upload-errors-box" role="alert">
                  {uploadErrors.map((errMsg) => (
                    <p key={errMsg} className="field-error">
                      <AlertCircle size={14} aria-hidden="true" />
                      <span>{errMsg}</span>
                    </p>
                  ))}
                </div>
              )}

              {photos.length > 0 && (
                <ul className="photo-preview-grid" aria-label="Attached photos">
                  {photos.map((photo) => (
                    <li key={photo.id} className="photo-preview-card">
                      <img
                        src={photo.previewUrl}
                        alt={`Preview of ${photo.file.name}`}
                      />
                      <div className="photo-preview-meta">
                        <div className="photo-file-info">
                          <span className="photo-file-name" title={photo.file.name}>
                            {photo.file.name}
                          </span>
                          <span className="photo-file-size">
                            {formatFileSize(photo.file.size)}
                          </span>
                        </div>
                        <button
                          type="button"
                          className="photo-remove-btn"
                          onClick={() => handleRemovePhoto(photo.id)}
                          aria-label={`Remove ${photo.file.name}`}
                        >
                          <X size={14} aria-hidden="true" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <div className="report-actions-bar">
              <Link to="/dashboard" className="report-secondary-btn">
                Cancel
              </Link>
              <button type="submit" className="quick-action-btn">
                <span>Review Report</span>
                <ArrowRight size={17} aria-hidden="true" />
              </button>
            </div>
          </form>
        )}

        {/* STEP 2: REVIEW & SUBMIT */}
        {step === 'review' && (
          <section className="report-card" aria-labelledby="review-heading">
            <div className="report-card-header">
              <span className="report-section-icon" aria-hidden="true">
                <CheckCircle2 size={19} />
              </span>
              <div>
                <h2 id="review-heading">Review Your Report</h2>
                <p>
                  Please verify all details before submitting your civic issue.
                </p>
              </div>
            </div>

            <div className="review-summary-grid">
              <div className="review-block">
                <span className="review-label">Issue Title</span>
                <strong>{values.title}</strong>
              </div>

              <div className="review-block">
                <span className="review-label">Category</span>
                <span className="category-pill">{values.category}</span>
              </div>

              <div className="review-block full-span">
                <span className="review-label">Description</span>
                <p>{values.description}</p>
              </div>

              <div className="review-block full-span">
                <span className="review-label">Location</span>
                <p>
                  {values.streetAddress}, {values.locality}
                  {values.landmark.trim()
                    ? ` (Near ${values.landmark.trim()})`
                    : ''}
                  , {values.city} — {values.pinCode}
                </p>
              </div>

              <div className="review-block full-span">
                <span className="review-label">
                  Photo Evidence ({photos.length})
                </span>
                {photos.length === 0 ? (
                  <p className="review-muted">No photos attached.</p>
                ) : (
                  <div className="review-thumbs-row">
                    {photos.map((photo) => (
                      <img
                        key={photo.id}
                        src={photo.previewUrl}
                        alt={photo.file.name}
                        className="review-thumb"
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>

            {submitError && (
              <div className="form-error-banner" role="alert">
                <AlertCircle size={17} aria-hidden="true" />
                <span>{submitError}</span>
              </div>
            )}

            <div className="report-actions-bar">
              <button
                type="button"
                className="report-secondary-btn"
                onClick={() => setStep('form')}
                disabled={isSubmitting}
              >
                <ArrowLeft size={16} aria-hidden="true" />
                <span>Edit Details</span>
              </button>

              <button
                type="button"
                className="quick-action-btn"
                onClick={handleFinalSubmit}
                disabled={isSubmitting}
                aria-busy={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2
                      size={17}
                      className="spin-icon"
                      aria-hidden="true"
                    />
                    <span>Submitting Issue...</span>
                  </>
                ) : (
                  <>
                    <span>Submit Issue</span>
                    <ArrowRight size={17} aria-hidden="true" />
                  </>
                )}
              </button>
            </div>
          </section>
        )}

        {/* STEP 3: SUCCESS CONFIRMATION */}
        {step === 'success' && confirmation && (
          <section
            className="report-card confirmation-card"
            aria-labelledby="confirmation-heading"
          >
            <div className="confirmation-icon-wrap" aria-hidden="true">
              <CheckCircle2 size={32} />
            </div>

            <h2 id="confirmation-heading">Report Submitted</h2>
            <p className="confirmation-subtitle">
              Your issue report details have been recorded for{' '}
              <strong>{values.title}</strong>.
            </p>

            <div className="confirmation-tracking-box">
              <span className="review-label">
                TRACKING ID
              </span>
              <div className="confirmation-id-row">
                <strong className="confirmation-id">
                  {confirmation.trackingId}
                </strong>
                <button
                  type="button"
                  className={`copy-id-btn ${copiedTrackingId ? 'copied' : ''}`}
                  onClick={handleCopyTrackingId}
                >
                  {copiedTrackingId ? (
                    <>
                      <Check size={13} aria-hidden="true" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy size={13} aria-hidden="true" />
                      <span>Copy ID</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="confirmation-actions">
              <Link to="/dashboard" className="report-secondary-btn">
                <LayoutDashboard size={16} aria-hidden="true" />
                <span>Return to Dashboard</span>
              </Link>
              <Link to="/issues" className="quick-action-btn">
                <FileText size={16} aria-hidden="true" />
                <span>View My Issues</span>
              </Link>
              <button
                type="button"
                className="text-button"
                onClick={handleStartAnother}
              >
                Report another issue
              </button>
            </div>
          </section>
        )}
      </div>
    </MainLayout>
  )
}
