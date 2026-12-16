import { useEffect, useState } from 'react'
import { Camera, ImageOff, Maximize2, X } from 'lucide-react'

export function IssueEvidence({ photos = [], extraEvidence = [] }) {
  const [previewPhoto, setPreviewPhoto] = useState(null)
  const [failedKeys, setFailedKeys] = useState({})

  const combinedEvidence = []
  const seenKeys = new Set()
  for (const item of [...(photos || []), ...(extraEvidence || [])]) {
    if (!item) continue
    const normalized =
      typeof item === 'string' ? { name: item, url: item } : item
    const dedupKey =
      normalized.id ||
      `${normalized.name || ''}-${normalized.sizeLabel || ''}-${normalized.url || ''}`
    if (seenKeys.has(dedupKey)) continue
    seenKeys.add(dedupKey)
    combinedEvidence.push(normalized)
  }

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

  return (
    <section className="details-card" aria-labelledby="gov-evidence-heading">
      <div className="details-card-header">
        <Camera size={18} aria-hidden="true" />
        <h2 id="gov-evidence-heading">Evidence &amp; Attachments</h2>
      </div>

      {combinedEvidence.length === 0 ? (
        <div className="details-empty-inline">
          <Camera size={18} aria-hidden="true" />
          <span>No citizen photo evidence was attached to this report.</span>
        </div>
      ) : (
        <div className="photo-preview-grid">
          {combinedEvidence.map((photo, idx) => {
            const key = photo.id || photo.url || `gov-photo-${idx}`
            const label = photo.name || `Citizen evidence ${idx + 1}`
            const isBroken = Boolean(failedKeys[key]) || !photo.url

            return (
              <div key={key} className="photo-preview-card">
                {isBroken ? (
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
                        {photo.sizeLabel ? ` (${photo.sizeLabel})` : ''}
                      </small>
                    )}
                  </div>
                ) : (
                  <button
                    type="button"
                    className="photo-thumb-btn"
                    onClick={() => setPreviewPhoto({ url: photo.url, label })}
                    aria-label={`Expand ${label}`}
                  >
                    <img
                      src={photo.url}
                      alt={label}
                      onError={() =>
                        setFailedKeys((prev) => ({ ...prev, [key]: true }))
                      }
                    />
                    <span className="photo-zoom-hint" aria-hidden="true">
                      <Maximize2 size={13} />
                    </span>
                  </button>
                )}
              </div>
            )
          })}
        </div>
      )}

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
    </section>
  )
}
