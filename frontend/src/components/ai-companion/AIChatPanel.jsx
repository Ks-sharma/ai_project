import { useEffect, useRef } from 'react'
import { Info } from 'lucide-react'
import { AIChatHeader } from './AIChatHeader'
import { AIMessageList } from './AIMessageList'
import { AISuggestedPrompts } from './AISuggestedPrompts'
import { AIMessageInput } from './AIMessageInput'
import { isAIAssistantConfigured } from '../../services/aiAssistantService'

export function AIChatPanel({
  roleConfig,
  companionState,
  language,
  clearSignal,
  messages,
  isLoading,
  error,
  onLanguageChange,
  onClearConversation,
  onSendMessage,
  onRetry,
  onTypingChange,
  onMinimize,
  onClose,
}) {
  const inputRef = useRef(null)
  const isBackendConnected = isAIAssistantConfigured()

  useEffect(() => {
    const timer = window.setTimeout(() => {
      inputRef.current?.focus()
    }, 60)
    return () => window.clearTimeout(timer)
  }, [])

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        event.stopPropagation()
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  return (
    <section
      className="ai-chat-panel"
      role="dialog"
      aria-modal="false"
      aria-labelledby="ai-companion-dialog-title"
      data-role={roleConfig.role}
    >
      <AIChatHeader
        portalLabel={roleConfig.portalLabel}
        companionState={companionState}
        language={language}
        canClear={messages.length > 0 || Boolean(error)}
        onLanguageChange={onLanguageChange}
        onClearConversation={onClearConversation}
        onMinimize={onMinimize}
        onClose={onClose}
      />

      {!isBackendConnected && (
        <div className="ai-demo-notice" role="note">
          <Info size={14} aria-hidden="true" />
          <span>
            AI backend integration is pending. Messages, attachments, and language
            preferences are handled locally in demo mode.
          </span>
        </div>
      )}

      <AIMessageList
        welcomeMessage={roleConfig.welcomeMessage}
        messages={messages}
        isLoading={isLoading}
        error={error}
        onRetry={onRetry}
      />

      <AISuggestedPrompts
        prompts={roleConfig.suggestedPrompts}
        disabled={isLoading}
        onSelectPrompt={(prompt) => onSendMessage(prompt, [])}
      />

      <AIMessageInput
        key={clearSignal}
        inputRef={inputRef}
        disabled={isLoading}
        language={language}
        onSend={onSendMessage}
        onTypingChange={onTypingChange}
      />
    </section>
  )
}
