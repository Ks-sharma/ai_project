import { useState } from 'react'
import { MessageSquare, Sparkles, X } from 'lucide-react'

/**
 * Reusable floating chatbot launcher for citizen pages.
 * Keeps UI self-contained until the AI assistant backend is integrated.
 */
export function ChatbotButton() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div className="chatbot-container">
      {isOpen && (
        <div
          className="chatbot-popover"
          role="dialog"
          aria-label="CivicLens Assistant"
        >
          <div className="chatbot-popover-header">
            <div className="chatbot-title">
              <Sparkles size={16} aria-hidden="true" />
              <span>CivicLens Assistant</span>
            </div>
            <button
              type="button"
              className="chatbot-close-btn"
              onClick={() => setIsOpen(false)}
              aria-label="Close assistant"
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>
          <p className="chatbot-popover-body">
            Need help reporting an issue or checking municipal guidelines? The
            CivicLens AI assistant will be available here soon.
          </p>
        </div>
      )}

      <button
        type="button"
        className="chatbot-fab"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? 'Close CivicLens assistant' : 'Open CivicLens assistant'}
        aria-expanded={isOpen}
      >
        {isOpen ? (
          <X size={22} aria-hidden="true" />
        ) : (
          <MessageSquare size={22} aria-hidden="true" />
        )}
      </button>
    </div>
  )
}
