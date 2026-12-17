import { useState } from 'react'
import { Globe, Minus, RotateCcw, X } from 'lucide-react'
import { AI_LANGUAGES } from '../../utils/aiAssistantConfig'

export function AIChatHeader({
  portalLabel,
  language,
  canClear,
  onLanguageChange,
  onClearConversation,
  onMinimize,
  onClose,
}) {
  const [confirmingClear, setConfirmingClear] = useState(false)

  function handleConfirmClear() {
    setConfirmingClear(false)
    onClearConversation()
  }

  return (
    <div className="ai-chat-header-wrap">
      <div className="ai-chat-header">
        <div className="ai-chat-header-identity">
          <div className="ai-chat-header-text">
            <div className="ai-chat-title-row">
              <h2 className="ai-chat-title" id="ai-companion-dialog-title">
                CivicLens Assistant
              </h2>
              <span className="ai-chat-status-dot" aria-hidden="true" />
            </div>
            <span className="ai-chat-role-badge">{portalLabel}</span>
          </div>
        </div>

        <div className="ai-chat-header-actions">
          <label className="ai-lang-select-wrap" title="Assistant language">
            <Globe size={13} aria-hidden="true" />
            <select
              className="ai-lang-select"
              value={language}
              onChange={(e) => onLanguageChange(e.target.value)}
              aria-label="Select assistant language"
            >
              {AI_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.label}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            className="ai-chat-icon-btn"
            onClick={() => setConfirmingClear((prev) => !prev)}
            disabled={!canClear}
            aria-label="New conversation"
            title="New conversation"
          >
            <RotateCcw size={15} aria-hidden="true" />
          </button>

          <button
            type="button"
            className="ai-chat-icon-btn"
            onClick={onMinimize}
            aria-label="Minimize CivicLens Assistant"
            title="Minimize"
          >
            <Minus size={16} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="ai-chat-icon-btn"
            onClick={onClose}
            aria-label="Close CivicLens Assistant"
            title="Close"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      </div>

      {confirmingClear && (
        <div
          className="ai-clear-confirm-bar"
          role="region"
          aria-label="Confirm new conversation"
        >
          <span>Start a new conversation? Current messages will be cleared.</span>
          <div className="ai-clear-confirm-actions">
            <button
              type="button"
              className="ai-clear-confirm-btn is-danger"
              onClick={handleConfirmClear}
            >
              Clear
            </button>
            <button
              type="button"
              className="ai-clear-confirm-btn"
              onClick={() => setConfirmingClear(false)}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
