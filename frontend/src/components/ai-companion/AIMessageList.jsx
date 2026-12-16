import { useEffect, useRef } from 'react'
import { AlertCircle, FileText, Image as ImageIcon, RotateCcw } from 'lucide-react'

export function AIMessageList({
  welcomeMessage,
  messages,
  isLoading,
  error,
  onRetry,
}) {
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, isLoading, error])

  return (
    <div
      className="ai-message-list"
      role="log"
      aria-live="polite"
      aria-label="Conversation history"
    >
      <div className="ai-message ai-message-assistant ai-message-welcome">
        <div className="ai-message-bubble">
          <p>{welcomeMessage}</p>
        </div>
      </div>

      {messages.length === 0 && !isLoading && !error && (
        <div className="ai-empty-hint">
          Select a suggested question below or type your own message to begin.
        </div>
      )}

      {messages.map((msg) => (
        <div
          key={msg.id}
          className={`ai-message ai-message-${msg.sender}`}
        >
          <div className="ai-message-bubble">
            {Array.isArray(msg.attachments) && msg.attachments.length > 0 && (
              <div className="ai-sent-attachments">
                {msg.attachments.map((att) =>
                  att.kind === 'image' && att.previewUrl ? (
                    <div key={att.id} className="ai-sent-image-card">
                      <img
                        src={att.previewUrl}
                        alt={att.name}
                        className="ai-sent-image-thumb"
                      />
                      <div className="ai-sent-att-meta">
                        <span className="ai-sent-att-name">{att.name}</span>
                        {att.sizeLabel && (
                          <span className="ai-sent-att-size">{att.sizeLabel}</span>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div key={att.id} className="ai-sent-doc-card">
                      {att.kind === 'image' ? (
                        <ImageIcon size={15} aria-hidden="true" />
                      ) : (
                        <FileText size={15} aria-hidden="true" />
                      )}
                      <div className="ai-sent-att-meta">
                        <span className="ai-sent-att-name">{att.name}</span>
                        <span className="ai-sent-att-size">
                          {att.sizeLabel}
                          {att.previewUnavailableAfterRefresh
                            ? ' · Local preview unavailable after refresh'
                            : ''}
                        </span>
                      </div>
                    </div>
                  )
                )}
              </div>
            )}
            {msg.text && <p>{msg.text}</p>}
          </div>
          {msg.timestamp && (
            <span className="ai-message-time">{msg.timestamp}</span>
          )}
        </div>
      ))}

      {isLoading && (
        <div
          className="ai-message ai-message-assistant ai-message-thinking"
          role="status"
          aria-label="CivicLens Assistant is thinking"
        >
          <div className="ai-message-bubble ai-thinking-bubble">
            <span className="ai-thinking-dots" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
            <span>Thinking…</span>
          </div>
        </div>
      )}

      {error && (
        <div className="ai-error-card" role="alert">
          <div className="ai-error-header">
            <AlertCircle size={16} aria-hidden="true" />
            <span>Assistant Unavailable</span>
          </div>
          <p className="ai-error-text">{error}</p>
          {onRetry && (
            <button
              type="button"
              className="ai-retry-btn"
              onClick={onRetry}
            >
              <RotateCcw size={14} aria-hidden="true" />
              <span>Retry</span>
            </button>
          )}
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  )
}
