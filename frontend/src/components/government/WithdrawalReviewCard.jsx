import { useState } from 'react'
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  XCircle,
} from 'lucide-react'
import { reviewWithdrawalRequest } from '../../services/governmentIssueService'

export function WithdrawalReviewCard({ issue, onIssueUpdated }) {
  const [remarks, setRemarks] = useState('')
  const [confirmApprove, setConfirmApprove] = useState(false)
  const [fieldError, setFieldError] = useState('')
  const [submitError, setSubmitError] = useState('')
  const [submitSuccess, setSubmitSuccess] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const req = issue?.withdrawalRequest
  if (!req) return null

  const isPending = req.status === 'pending_demo_review'
  const isApproved = req.status === 'approved'

  async function submitDecision(decision) {
    if (isSubmitting) return

    const trimmed = remarks.trim()
    if (decision === 'rejected' && !trimmed) {
      setFieldError(
        'Please provide a reason when rejecting a withdrawal request.'
      )
      return
    }

    setFieldError('')
    setSubmitError('')
    setSubmitSuccess('')
    setIsSubmitting(true)

    try {
      const result = await reviewWithdrawalRequest(issue.id, {
        decision,
        remarks: trimmed,
      })
      setConfirmApprove(false)
      setRemarks('')
      setSubmitSuccess(
        decision === 'approved'
          ? 'Withdrawal approved. Issue closed as Withdrawn.'
          : 'Withdrawal request declined. Municipal workflow remains active.'
      )
      onIssueUpdated(result.issue)
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Unable to submit withdrawal review.'
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section
      className="details-card gov-withdrawal-card"
      aria-labelledby="gov-withdrawal-heading"
    >
      <div className="gov-withdrawal-header">
        <div>
          <span className="welcome-eyebrow">CITIZEN REQUEST</span>
          <h2 id="gov-withdrawal-heading">Withdrawal Request Review</h2>
        </div>
        <span
          className={`status-badge ${
            isPending
              ? 'status-reported'
              : isApproved
                ? 'status-resolved'
                : 'status-rejected'
          }`}
        >
          {isPending
            ? 'Pending Review'
            : isApproved
              ? 'Approved'
              : 'Rejected'}
        </span>
      </div>

      {submitSuccess && (
        <div className="triage-success-banner" role="status">
          <CheckCircle2 size={16} aria-hidden="true" />
          <span>{submitSuccess}</span>
        </div>
      )}

      {submitError && (
        <div className="form-error-banner" role="alert">
          <AlertCircle size={16} aria-hidden="true" />
          <span>{submitError}</span>
        </div>
      )}

      <div className="gov-withdrawal-citizen-box">
        <p className="gov-withdrawal-reason">
          <strong>Citizen Reason:</strong> {req.reason}
        </p>
        <span className="gov-withdrawal-meta">
          Requested on {req.requestedAt}
        </span>
      </div>

      {isPending ? (
        <div className="gov-withdrawal-form">
          <div className="triage-field">
            <label htmlFor="withdrawal-review-remarks" className="field-label">
              Review Remarks{' '}
              <span className="optional-label">(Required to reject)</span>
            </label>
            <textarea
              id="withdrawal-review-remarks"
              rows={3}
              placeholder="Add approval notes or explain why this withdrawal request is declined..."
              value={remarks}
              disabled={isSubmitting}
              onChange={(e) => {
                setRemarks(e.target.value)
                if (fieldError) setFieldError('')
                if (submitError) setSubmitError('')
              }}
              aria-invalid={Boolean(fieldError)}
              aria-describedby={
                fieldError ? 'withdrawal-review-error' : undefined
              }
              className={fieldError ? 'input-error' : ''}
            />
            {fieldError && (
              <p
                id="withdrawal-review-error"
                className="field-error"
                role="alert"
              >
                <AlertCircle size={14} aria-hidden="true" />
                <span>{fieldError}</span>
              </p>
            )}
          </div>

          {confirmApprove ? (
            <div
              className="gov-withdrawal-confirm"
              role="region"
              aria-label="Confirm withdrawal approval"
            >
              <div className="gov-withdrawal-confirm-note">
                <AlertTriangle size={15} aria-hidden="true" />
                <span>
                  Approving will close this issue as <strong>Withdrawn</strong>{' '}
                  and lock further triage.
                </span>
              </div>
              <div className="gov-withdrawal-actions">
                <button
                  type="button"
                  className="quick-action-btn"
                  disabled={isSubmitting}
                  onClick={() => submitDecision('approved')}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2
                        size={15}
                        className="spin-icon"
                        aria-hidden="true"
                      />
                      <span>Approving...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 size={15} aria-hidden="true" />
                      <span>Confirm Approval</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  className="report-secondary-btn"
                  disabled={isSubmitting}
                  onClick={() => setConfirmApprove(false)}
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="gov-withdrawal-actions">
              <button
                type="button"
                className="quick-action-btn"
                disabled={isSubmitting}
                onClick={() => {
                  setFieldError('')
                  setConfirmApprove(true)
                }}
              >
                <CheckCircle2 size={15} aria-hidden="true" />
                <span>Approve Withdrawal</span>
              </button>
              <button
                type="button"
                className="gov-withdrawal-reject-btn"
                disabled={isSubmitting}
                onClick={() => submitDecision('rejected')}
              >
                <XCircle size={15} aria-hidden="true" />
                <span>Reject Withdrawal</span>
              </button>
            </div>
          )}
        </div>
      ) : (
        <dl className="gov-withdrawal-decision-summary">
          <div>
            <dt>Decision</dt>
            <dd>{isApproved ? 'Approved (Issue Withdrawn)' : 'Rejected'}</dd>
          </div>
          {req.reviewedBy && (
            <div>
              <dt>Reviewed By</dt>
              <dd>{req.reviewedBy}</dd>
            </div>
          )}
          {req.reviewedAt && (
            <div>
              <dt>Reviewed At</dt>
              <dd>{req.reviewedAt}</dd>
            </div>
          )}
          {req.reviewRemarks && (
            <div>
              <dt>Reviewer Remarks</dt>
              <dd>{req.reviewRemarks}</dd>
            </div>
          )}
        </dl>
      )}
    </section>
  )
}
