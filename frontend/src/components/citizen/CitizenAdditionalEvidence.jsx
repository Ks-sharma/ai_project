import { useEffect, useRef, useState } from 'react'
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  ImagePlus,
  Info,
  Upload,
  X,
} from 'lucide-react'
import {
  CITIZEN_EVIDENCE_CONFIG,
  validateCitizenEvidenceFiles,
} from '../../services/issueService'

export function CitizenAdditionalEvidence({
  evidence = [],
  onAddEvidence,
}) {
  const fileInputRef = useRef(null)
  const pendingRef = useRef([])

  const [pending, setPending] = useState([])
  const [errors, setErrors] = useState([])
  const [successMsg, setSuccessMsg] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    pendingRef.current = pending
  }, [pending])

  useEffect(() => {
    return () => {
      for (const item of pendingRef.current) {
        if (item.previewUrl) {
          URL.revokeObjectURL(item.previewUrl)
        }
      }
    }
  }, [])

  function handleFilesSelected(event) {
    setSuccessMsg('')
    if (!event.target.files?.length) return

    const { accepted, errors: nextErrors } = validateCitizenEvidenceFiles(
      event.target.files,
      pending.length
    )
    if (accepted.length > 0) {
      setPending((prev) => [...prev, ...accepted])
    }
    setErrors(nextErrors)
    event.target.value = ''
  }

  function handleRemovePending(id) {
    setPending((prev) => {
      const target = prev.find((p) => p.id === id)
      if (target?.previewUrl) {
        URL.revokeObjectURL(target.previewUrl)
      }
      return prev.filter((p) => p.id !== id)
    })
    setErrors([])
  }

  async function handleSubmitEvidence(event) {
    event.preventDefault()
    if (pending.length === 0 || isSubmitting) return

    setErrors([])
    setSuccessMsg('')
    setIsSubmitting(true)
    try {
      const toSend = [...pending]
      await onAddEvidence(toSend)
      setPending([])
      setSuccessMsg(
        `Added ${toSend.length} evidence photo${toSend.length > 1 ? 's' : ''} (Demo Mode).`
      )
    } catch (err) {
      setErrors([err?.message || 'Unable to attach evidence right now.'])
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section
      className="details-card"
      aria-labelledby="citizen-evidence-heading"
    >
      <div className="details-card-header">
        <ImagePlus size={18} aria-hidden="true" />
        <h2 id="citizen-evidence-heading">
          Additional Evidence ({evidence.length})
        </h2>
      </div>

      <div className="citizen-demo-note" role="note">
        <Info size={14} aria-hidden="true" />
        <span>
          Attachments are demo-local until FastAPI storage is connected. Image
          thumbnails do not persist after a full page refresh.
        </span>
      </div>

      {evidence.length > 0 && (
        <div className="citizen-submitted-evidence">
          <span className="citizen-sub-label">Previously submitted evidence</span>
          <div className="citizen-evidence-grid">
            {evidence.map((item) => (
              <div key={item.id} className="citizen-evidence-card">
                {item.url ? (
                  <img
                    src={item.url}
                    alt={item.name}
                    className="citizen-evidence-thumb"
                  />
                ) : (
                  <div className="citizen-evidence-placeholder">
                    <Camera size={18} aria-hidden="true" />
                    <span>Preview unavailable after refresh</span>
                  </div>
                )}
                <div className="citizen-evidence-meta">
                  <strong title={item.name}>{item.name}</strong>
                  <span>
                    {item.sizeLabel}
                    {item.addedAt ? ` · ${item.addedAt}` : ''}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <form className="citizen-followup-form" onSubmit={handleSubmitEvidence}>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept={CITIZEN_EVIDENCE_CONFIG.acceptAttr}
          className="sr-only"
          onChange={handleFilesSelected}
          aria-label="Choose additional evidence photos"
        />

        <div className="citizen-evidence-upload-row">
          <button
            type="button"
            className="citizen-secondary-btn"
            disabled={
              isSubmitting || pending.length >= CITIZEN_EVIDENCE_CONFIG.maxFiles
            }
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload size={15} aria-hidden="true" />
            <span>Select Photos (JPG, PNG, WEBP)</span>
          </button>
          <span className="citizen-upload-hint">
            Up to {CITIZEN_EVIDENCE_CONFIG.maxFiles} files, max 10 MB each
          </span>
        </div>

        {pending.length > 0 && (
          <div
            className="citizen-pending-evidence-list"
            aria-label="Selected evidence previews"
          >
            {pending.map((item) => (
              <div key={item.id} className="citizen-pending-evidence-item">
                <img
                  src={item.previewUrl}
                  alt={item.name}
                  className="citizen-pending-thumb"
                />
                <div className="citizen-evidence-meta">
                  <strong title={item.name}>{item.name}</strong>
                  <span>{item.sizeLabel}</span>
                </div>
                <button
                  type="button"
                  className="citizen-remove-btn"
                  onClick={() => handleRemovePending(item.id)}
                  aria-label={`Remove ${item.name}`}
                  title={`Remove ${item.name}`}
                >
                  <X size={14} aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        )}

        {errors.length > 0 && (
          <div className="citizen-inline-error" role="alert">
            <AlertCircle size={15} aria-hidden="true" />
            <div className="citizen-error-stack">
              {errors.map((err) => (
                <span key={err}>{err}</span>
              ))}
            </div>
          </div>
        )}

        {successMsg && (
          <div className="citizen-inline-success" role="status">
            <CheckCircle2 size={15} aria-hidden="true" />
            <span>{successMsg}</span>
          </div>
        )}

        {pending.length > 0 && (
          <div className="citizen-form-actions">
            <button
              type="submit"
              className="citizen-primary-btn"
              disabled={isSubmitting}
            >
              <Upload size={15} aria-hidden="true" />
              <span>
                {isSubmitting ? 'Attaching...' : 'Attach Additional Evidence'}
              </span>
            </button>
          </div>
        )}
      </form>
    </section>
  )
}
