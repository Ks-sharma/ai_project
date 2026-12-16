import { useEffect, useRef, useState } from 'react'
import {
  AlertCircle,
  FileText,
  Mic,
  MicOff,
  Paperclip,
  Send,
  X,
} from 'lucide-react'
import {
  AI_ATTACHMENT_CONFIG,
  getAILanguageOption,
  validateAssistantFiles,
} from '../../utils/aiAssistantConfig'

function getSpeechRecognitionCtor() {
  if (typeof window === 'undefined') return null
  return window.SpeechRecognition || window.webkitSpeechRecognition || null
}

export function AIMessageInput({
  inputRef,
  disabled,
  language = 'en',
  onSend,
  onTypingChange,
}) {
  const fileInputRef = useRef(null)
  const recognitionRef = useRef(null)
  const attachmentsRef = useRef([])

  const [value, setValue] = useState('')
  const [attachments, setAttachments] = useState([])
  const [attachmentErrors, setAttachmentErrors] = useState([])
  const [isDragging, setIsDragging] = useState(false)
  const [isListening, setIsListening] = useState(false)
  const [voiceError, setVoiceError] = useState('')

  useEffect(() => {
    attachmentsRef.current = attachments
  }, [attachments])

  // Revoke any unsent draft object URLs on unmount
  useEffect(() => {
    return () => {
      for (const att of attachmentsRef.current) {
        if (att.previewUrl) {
          URL.revokeObjectURL(att.previewUrl)
        }
      }
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort()
        } catch {
          // Ignore abort errors
        }
      }
    }
  }, [])

  function handleChange(event) {
    const nextValue = event.target.value
    setValue(nextValue)
    if (onTypingChange) {
      onTypingChange(nextValue.trim().length > 0)
    }
  }

  function handleAddFiles(fileList) {
    if (disabled) return
    const { accepted, errors } = validateAssistantFiles(
      fileList,
      attachments.length,
      AI_ATTACHMENT_CONFIG
    )
    if (accepted.length > 0) {
      setAttachments((prev) => [...prev, ...accepted])
    }
    setAttachmentErrors(errors)
  }

  function handleFileInputChange(event) {
    if (event.target.files?.length) {
      handleAddFiles(event.target.files)
    }
    event.target.value = ''
  }

  function handleRemoveAttachment(id) {
    setAttachments((prev) => {
      const target = prev.find((item) => item.id === id)
      if (target?.previewUrl) {
        URL.revokeObjectURL(target.previewUrl)
      }
      return prev.filter((item) => item.id !== id)
    })
    setAttachmentErrors([])
  }

  function handleDragOver(event) {
    event.preventDefault()
    if (!disabled) {
      setIsDragging(true)
    }
  }

  function handleDragLeave(event) {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      setIsDragging(false)
    }
  }

  function handleDrop(event) {
    event.preventDefault()
    setIsDragging(false)
    if (!disabled && event.dataTransfer?.files?.length) {
      handleAddFiles(event.dataTransfer.files)
    }
  }

  function handleToggleVoice() {
    if (disabled) return
    setVoiceError('')

    if (isListening && recognitionRef.current) {
      try {
        recognitionRef.current.stop()
      } catch {
        setIsListening(false)
      }
      return
    }

    const SpeechRecognitionCtor = getSpeechRecognitionCtor()
    if (!SpeechRecognitionCtor) {
      setVoiceError(
        'Voice input is not supported in this browser. Please type your message instead.'
      )
      return
    }

    try {
      const recognition = new SpeechRecognitionCtor()
      recognition.lang = getAILanguageOption(language).speechLocale
      recognition.interimResults = false
      recognition.maxAlternatives = 1

      recognition.onstart = () => {
        setIsListening(true)
        setVoiceError('')
      }

      recognition.onresult = (event) => {
        const transcript = Array.from(event.results || [])
          .map((res) => res[0]?.transcript || '')
          .join(' ')
          .trim()

        if (transcript) {
          setValue((prev) => {
            const next = prev.trim() ? `${prev.trim()} ${transcript}` : transcript
            if (onTypingChange) {
              onTypingChange(next.trim().length > 0)
            }
            return next
          })
          inputRef?.current?.focus()
        }
      }

      recognition.onerror = (event) => {
        setIsListening(false)
        if (
          event.error === 'not-allowed' ||
          event.error === 'service-not-allowed'
        ) {
          setVoiceError(
            'Microphone permission was denied. Allow microphone access in your browser settings to use voice input.'
          )
        } else if (event.error === 'no-speech') {
          setVoiceError('No speech was detected. Please try speaking again.')
        } else {
          setVoiceError(
            'Voice recognition could not complete. Please try again or type your message.'
          )
        }
      }

      recognition.onend = () => {
        setIsListening(false)
        recognitionRef.current = null
      }

      recognitionRef.current = recognition
      recognition.start()
    } catch {
      setIsListening(false)
      setVoiceError('Unable to start voice recognition in this browser.')
    }
  }

  function submitMessage() {
    const trimmed = value.trim()
    if ((!trimmed && attachments.length === 0) || disabled) {
      return
    }
    const sentAttachments = [...attachments]
    onSend(trimmed, sentAttachments)
    setValue('')
    setAttachments([])
    setAttachmentErrors([])
    setVoiceError('')
    if (onTypingChange) {
      onTypingChange(false)
    }
  }

  function handleKeyDown(event) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      submitMessage()
    }
  }

  function handleSubmit(event) {
    event.preventDefault()
    submitMessage()
  }

  const canSend = !disabled && (Boolean(value.trim()) || attachments.length > 0)

  return (
    <div
      className={`ai-composer-container ${isDragging ? 'is-dragging' : ''}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {isDragging && (
        <div className="ai-drop-banner" aria-hidden="true">
          Drop images (JPG, PNG, WEBP) or PDF documents here
        </div>
      )}

      {attachmentErrors.length > 0 && (
        <div className="ai-composer-alert" role="alert">
          <AlertCircle size={14} aria-hidden="true" />
          <div className="ai-composer-alert-text">
            {attachmentErrors.map((err) => (
              <span key={err}>{err}</span>
            ))}
          </div>
          <button
            type="button"
            className="ai-composer-alert-close"
            onClick={() => setAttachmentErrors([])}
            aria-label="Dismiss attachment warning"
          >
            <X size={13} aria-hidden="true" />
          </button>
        </div>
      )}

      {voiceError && (
        <div className="ai-composer-alert" role="alert">
          <AlertCircle size={14} aria-hidden="true" />
          <span className="ai-composer-alert-text">{voiceError}</span>
          <button
            type="button"
            className="ai-composer-alert-close"
            onClick={() => setVoiceError('')}
            aria-label="Dismiss voice warning"
          >
            <X size={13} aria-hidden="true" />
          </button>
        </div>
      )}

      {isListening && (
        <div className="ai-listening-banner" role="status">
          <span className="ai-listening-dot" aria-hidden="true" />
          <span>
            Listening ({getAILanguageOption(language).label})… Click mic to stop.
          </span>
        </div>
      )}

      {attachments.length > 0 && (
        <div
          className="ai-attachment-preview-strip"
          aria-label="Pending attachments"
        >
          {attachments.map((att) => (
            <div key={att.id} className="ai-attachment-chip">
              {att.kind === 'image' && att.previewUrl ? (
                <img
                  src={att.previewUrl}
                  alt={att.name}
                  className="ai-attachment-thumb"
                />
              ) : (
                <span className="ai-attachment-pdf-icon" aria-hidden="true">
                  <FileText size={16} />
                </span>
              )}
              <div className="ai-attachment-meta">
                <span className="ai-attachment-name" title={att.name}>
                  {att.name}
                </span>
                <span className="ai-attachment-size">{att.sizeLabel}</span>
              </div>
              <button
                type="button"
                className="ai-attachment-remove"
                onClick={() => handleRemoveAttachment(att.id)}
                aria-label={`Remove ${att.name}`}
                title={`Remove ${att.name}`}
              >
                <X size={13} aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      )}

      <form className="ai-message-input-form" onSubmit={handleSubmit}>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept={AI_ATTACHMENT_CONFIG.acceptAttr}
          className="sr-only"
          onChange={handleFileInputChange}
          aria-label="Choose images or PDF documents"
        />

        <button
          type="button"
          className="ai-composer-tool-btn"
          disabled={disabled || attachments.length >= AI_ATTACHMENT_CONFIG.maxFiles}
          onClick={() => fileInputRef.current?.click()}
          aria-label="Attach images or PDF"
          title="Attach JPG, PNG, WEBP or PDF (max 5, 10 MB each)"
        >
          <Paperclip size={16} aria-hidden="true" />
        </button>

        <button
          type="button"
          className={`ai-composer-tool-btn ${isListening ? 'is-listening' : ''}`}
          disabled={disabled}
          onClick={handleToggleVoice}
          aria-label={isListening ? 'Stop voice input' : 'Start voice input'}
          aria-pressed={isListening}
          title={isListening ? 'Stop voice input' : 'Voice input'}
        >
          {isListening ? (
            <MicOff size={16} aria-hidden="true" />
          ) : (
            <Mic size={16} aria-hidden="true" />
          )}
        </button>

        <label htmlFor="ai-companion-input" className="sr-only">
          Ask CivicLens Assistant
        </label>
        <textarea
          ref={inputRef}
          id="ai-companion-input"
          className="ai-message-textarea"
          rows={1}
          placeholder="Ask a question… (Enter to send)"
          value={value}
          disabled={disabled}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          aria-label="Message CivicLens Assistant"
        />

        <button
          type="submit"
          className="ai-send-btn"
          disabled={!canSend}
          aria-label="Send message"
        >
          <Send size={16} aria-hidden="true" />
        </button>
      </form>
    </div>
  )
}
