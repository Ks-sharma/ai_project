import { Sparkles } from 'lucide-react'

export function AISuggestedPrompts({ prompts, disabled, onSelectPrompt }) {
  if (!prompts || prompts.length === 0) {
    return null
  }

  return (
    <div className="ai-suggested-prompts" aria-label="Suggested prompts">
      <div className="ai-suggested-prompts-label">
        <Sparkles size={13} aria-hidden="true" />
        <span>Suggested questions</span>
      </div>
      <div className="ai-suggested-prompts-list">
        {prompts.map((prompt) => (
          <button
            key={prompt}
            type="button"
            className="ai-prompt-chip"
            disabled={disabled}
            onClick={() => onSelectPrompt(prompt)}
          >
            {prompt}
          </button>
        ))}
      </div>
    </div>
  )
}
