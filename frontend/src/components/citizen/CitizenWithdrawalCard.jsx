import { useState } from 'react'
import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react'

export function CitizenWithdrawalCard({
  status,
  withdrawalRequest,
  onRequestWithdrawal,
}) {
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)
  const [reason, setReason] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const isClosedOutcome =
    status === 'resolved' || status === 'rejected' || status === 'withdrawn'
  const withdrawalStatus = withdrawalRequest?.status || ''

  async function handleConfirm(event) {
    event.preventDefault()
    const trimmed = reason.trim()
    if (!trimmed) {
      setError('Please provide a reason for your withdrawal request.')
      return
    }

    setError('')
    setIsSubmitting(true)
    try {
      await onRequestWithdrawal(trimmed)
      setReason('')
      setIsConfirmOpen(false)
    } catch (err) {
      setError(err?.message || 'Unable to submit withdrawal request.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section
      className="details-card citizen-withdrawal-card"
      aria-labelledby="withdrawal-heading"
    >
      <div className="details-card-header">
        <AlertTriangle size={18} aria-hidden="true" />
        <h2 id="withdrawal-heading">Withdrawal Request</h2>
      </div>

      {withdrawalStatus === 'approved' ? (
        <div className="citizen-withdrawal-approved" role="status">
          <div className="citizen-withdrawal-badge-row">
            <CheckCircle2 size={16} aria-hidden="true" />
            <strong>Withdrawal Approved</strong>
          </div>
          <p className="citizen-withdrawal-reason">
            <strong>Your Reason:</strong> {withdrawalRequest.reason}
          </p>
          {withdrawalRequest.reviewedBy && (
            <span className="citizen-withdrawal-time">
              Approved by {withdrawalRequest.reviewedBy}
              {withdrawalRequest.reviewedAt
                ? ` on ${withdrawalRequest.reviewedAt}`
                : ''}
            </span>
          )}
          {withdrawalRequest.reviewRemarks && (
            <p className="citizen-withdrawal-reason">
              <strong>Reviewer Remarks:</strong>{' '}
              {withdrawalRequest.reviewRemarks}
            </p>
          )}
          <p className="citizen-withdrawal-disclaimer">
            This report has been closed as Withdrawn at your request.
          </p>
        </div>
      ) : withdrawalStatus === 'rejected' ? (
        <div className="citizen-withdrawal-declined" role="status">
          <div className="citizen-withdrawal-badge-row">
            <XCircle size={16} aria-hidden="true" />
            <strong>Withdrawal Request Declined</strong>
          </div>
          <p className="citizen-withdrawal-reason">
            <strong>Your Reason:</strong> {withdrawalRequest.reason}
          </p>
          {withdrawalRequest.reviewedBy && (
            <span className="citizen-withdrawal-time">
              Reviewed by {withdrawalRequest.reviewedBy}
              {withdrawalRequest.reviewedAt
                ? ` on ${withdrawalRequest.reviewedAt}`
                : ''}
            </span>
          )}
          {withdrawalRequest.reviewRemarks && (
            <p className="citizen-withdrawal-reason">
              <strong>Decline Reason:</strong> {withdrawalRequest.reviewRemarks}
            </p>
          )}
          <p className="citizen-withdrawal-disclaimer">
            Your withdrawal request was declined, so the original municipal
            workflow continues for this issue.
          </p>
        </div>
      ) : isClosedOutcome ? (
        <div className="citizen-withdrawal-locked">
          <XCircle size={16} aria-hidden="true" />
          <span>
            Withdrawal is not available for{' '}
            {status === 'resolved'
              ? 'resolved'
              : status === 'withdrawn'
                ? 'withdrawn'
                : 'rejected'}{' '}
            reports.
          </span>
        </div>
      ) : withdrawalRequest ? (
        <div className="citizen-withdrawal-pending" role="status">
          <div className="citizen-withdrawal-badge-row">
            <CheckCircle2 size={16} aria-hidden="true" />
            <strong>Withdrawal Request Pending (Demo)</strong>
          </div>
          <p className="citizen-withdrawal-reason">
            <strong>Reason:</strong> {withdrawalRequest.reason}
          </p>
          <span className="citizen-withdrawal-time">
            Requested on {withdrawalRequest.requestedAt}
          </span>
          <p className="citizen-withdrawal-disclaimer">
            This is a withdrawal request only. Cancellation requires municipal
            review once backend integration is active.
          </p>
        </div>
      ) : (
        <>
          <p className="details-muted citizen-withdrawal-copy">
            No longer need municipal action on this issue? You can submit a
            withdrawal request for reviewer consideration.
          </p>

          {!isConfirmOpen ? (
            <button
              type="button"
              className="citizen-danger-outline-btn"
              onClick={() => setIsConfirmOpen(true)}
            >
              Request Withdrawal
            </button>
          ) : (
            <form
              className="citizen-withdrawal-dialog"
              role="region"
              aria-label="Confirm withdrawal request"
              onSubmit={handleConfirm}
            >
              <div className="citizen-demo-note" role="note">
                <Info size={14} aria-hidden="true" />
                <span>
                  Demo Mode: Submitting a request does not automatically cancel
                  the report.
                </span>
              </div>

              <label
                htmlFor="citizen-withdrawal-reason"
                className="citizen-field-label"
              >
                Reason for withdrawal
              </label>
              <textarea
                id="citizen-withdrawal-reason"
                className="citizen-textarea"
                rows={3}
                placeholder="e.g., Issue was already addressed or reported in error..."
                value={reason}
                disabled={isSubmitting}
                onChange={(e) => {
                  setReason(e.target.value)
                  if (error) setError('')
                }}
              />

              {error && (
                <div className="citizen-inline-error" role="alert">
                  <AlertTriangle size={14} aria-hidden="true" />
                  <span>{error}</span>
                </div>
              )}

              <div className="citizen-withdrawal-actions">
                <button
                  type="submit"
                  className="citizen-danger-btn"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Submitting...' : 'Confirm Request'}
                </button>
                <button
                  type="button"
                  className="citizen-secondary-btn"
                  disabled={isSubmitting}
                  onClick={() => {
                    setIsConfirmOpen(false)
                    setError('')
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </>
      )}
    </section>
  )
}
