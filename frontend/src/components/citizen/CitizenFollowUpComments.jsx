import { useState } from 'react'
import { AlertCircle, CheckCircle2, MessageSquarePlus, Send } from 'lucide-react'

export function CitizenFollowUpComments({ comments = [], onAddComment }) {
  const [commentText, setCommentText] = useState('')
  const [error, setError] = useState('')
  const [successMsg, setSuccessMsg] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    const trimmed = commentText.trim()
    setSuccessMsg('')

    if (!trimmed) {
      setError('Please enter a follow-up comment before submitting.')
      return
    }

    setError('')
    setIsSubmitting(true)
    try {
      await onAddComment(trimmed)
      setCommentText('')
      setSuccessMsg('Follow-up comment added (Demo Mode).')
    } catch (err) {
      setError(err?.message || 'Unable to add comment right now.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section
      className="details-card"
      aria-labelledby="citizen-comments-heading"
    >
      <div className="details-card-header">
        <MessageSquarePlus size={18} aria-hidden="true" />
        <h2 id="citizen-comments-heading">
          Citizen Follow-up Comments ({comments.length})
        </h2>
      </div>

      {comments.length > 0 ? (
        <ul className="citizen-comments-list" aria-label="Previous comments">
          {comments.map((comment) => (
            <li key={comment.id} className="citizen-comment-item">
              <div className="citizen-comment-meta">
                <div className="citizen-comment-author-group">
                  <strong>{comment.author}</strong>
                  <span className="citizen-comment-role-pill">
                    {comment.authorRole || 'Citizen'}
                  </span>
                </div>
                <span className="citizen-comment-time">{comment.timestamp}</span>
              </div>
              <p className="citizen-comment-text">{comment.text}</p>
            </li>
          ))}
        </ul>
      ) : (
        <div className="details-empty-inline citizen-section-empty">
          <MessageSquarePlus size={17} aria-hidden="true" />
          <span>
            No follow-up comments yet. Share updates or extra context for
            municipal reviewers below.
          </span>
        </div>
      )}

      <form className="citizen-followup-form" onSubmit={handleSubmit}>
        <label htmlFor="citizen-comment-input" className="citizen-field-label">
          Add a follow-up note
        </label>
        <textarea
          id="citizen-comment-input"
          className="citizen-textarea"
          rows={3}
          placeholder="Provide additional context, location details, or updates on this issue..."
          value={commentText}
          disabled={isSubmitting}
          onChange={(e) => {
            setCommentText(e.target.value)
            if (error) setError('')
            if (successMsg) setSuccessMsg('')
          }}
        />

        {error && (
          <div className="citizen-inline-error" role="alert">
            <AlertCircle size={15} aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="citizen-inline-success" role="status">
            <CheckCircle2 size={15} aria-hidden="true" />
            <span>{successMsg}</span>
          </div>
        )}

        <div className="citizen-form-actions">
          <button
            type="submit"
            className="citizen-primary-btn"
            disabled={isSubmitting}
          >
            <Send size={15} aria-hidden="true" />
            <span>{isSubmitting ? 'Posting...' : 'Post Comment'}</span>
          </button>
        </div>
      </form>
    </section>
  )
}
