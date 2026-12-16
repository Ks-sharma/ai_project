import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { AICompanionLauncher } from './AICompanionLauncher'
import { AICompanionScene } from './AICompanionScene'
import { AIChatPanel } from './AIChatPanel'
import { sendAssistantMessage } from '../../services/aiAssistantService'
import {
  ROLE_ASSISTANT_CONFIG,
  getAuthenticatedAssistantRole,
  getPageContextKey,
} from '../../utils/aiAssistantConfig'
import {
  clearRoleConversation,
  loadRoleConversation,
  loadRoleLanguage,
  saveRoleConversation,
  saveRoleLanguage,
} from '../../utils/aiConversationStorage'
import {
  CITIZEN_SETTINGS_EVENT,
  getCitizenSettings,
} from '../../services/citizenSettingsService'
import {
  GOV_SETTINGS_EVENT,
  getGovernmentSettings,
} from '../../services/governmentSettingsService'
import { resolveCompanionAnimationState } from '../../utils/aiAnimationController'
import '../../styles/ai-companion.css'

function useMediaQuery(query) {
  const [matches, setMatches] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) {
      return false
    }
    return window.matchMedia(query).matches
  })

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) {
      return undefined
    }
    const mediaQuery = window.matchMedia(query)
    const handleChange = (event) => setMatches(event.matches)
    mediaQuery.addEventListener('change', handleChange)
    return () => mediaQuery.removeEventListener('change', handleChange)
  }, [query])

  return matches
}

function formatMessageTime() {
  return new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  })
}

function revokeMessageAttachments(messageList) {
  for (const msg of messageList || []) {
    for (const att of msg.attachments || []) {
      if (att.previewUrl) {
        URL.revokeObjectURL(att.previewUrl)
      }
    }
  }
}

/**
 * Role-aware AI Companion coordinator shared across Citizen and Government portals.
 * Maintains a single AICompanionScene instance that transitions between the
 * closed launcher and the behind-chat position.
 */
export function AICompanion({ portalRole = null }) {
  const authenticatedRole = getAuthenticatedAssistantRole(portalRole)
  if (!authenticatedRole) {
    return null
  }
  return (
    <AICompanionSession
      key={authenticatedRole}
      authenticatedRole={authenticatedRole}
    />
  )
}

function AICompanionSession({ authenticatedRole }) {
  const location = useLocation()
  const launcherBtnRef = useRef(null)
  const wakeTimerRef = useRef(null)
  const successTimerRef = useRef(null)
  const messagesRef = useRef([])

  const roleConfig = useMemo(
    () => ROLE_ASSISTANT_CONFIG[authenticatedRole] || null,
    [authenticatedRole]
  )

  const isMobile = useMediaQuery('(max-width: 767px)')
  const osPrefersReducedMotion = useMediaQuery(
    '(prefers-reduced-motion: reduce)'
  )
  const [roleReducedMotion, setRoleReducedMotion] = useState(() => {
    if (authenticatedRole === 'citizen') {
      return getCitizenSettings().accessibility.reducedMotion
    }
    if (authenticatedRole === 'government') {
      return getGovernmentSettings().accessibility.reducedMotion
    }
    return false
  })
  const prefersReducedMotion = osPrefersReducedMotion || roleReducedMotion

  const [initialSession] = useState(() =>
    loadRoleConversation(authenticatedRole)
  )

  const [isOpen, setIsOpen] = useState(false)
  const [isMinimized, setIsMinimized] = useState(false)
  const [isHovered, setIsHovered] = useState(false)
  const [isWakingUp, setIsWakingUp] = useState(false)
  const [isTyping, setIsTyping] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [lastFailedPayload, setLastFailedPayload] = useState(null)
  const [messages, setMessages] = useState(() => initialSession.messages)
  const [conversationId, setConversationId] = useState(
    () => initialSession.conversationId
  )
  const [language, setLanguage] = useState(() =>
    loadRoleLanguage(authenticatedRole)
  )
  const [clearSignal, setClearSignal] = useState(0)
  const [isSuccess, setIsSuccess] = useState(false)

  useEffect(() => {
    if (authenticatedRole !== 'citizen' && authenticatedRole !== 'government') {
      return undefined
    }

    const eventName =
      authenticatedRole === 'citizen'
        ? CITIZEN_SETTINGS_EVENT
        : GOV_SETTINGS_EVENT
    const readFallback =
      authenticatedRole === 'citizen'
        ? getCitizenSettings
        : getGovernmentSettings

    function handleSettingsUpdated(event) {
      const next = event?.detail || readFallback()
      if (next?.language) {
        setLanguage(next.language)
      }
      setRoleReducedMotion(Boolean(next?.accessibility?.reducedMotion))
    }

    window.addEventListener(eventName, handleSettingsUpdated)
    return () => {
      window.removeEventListener(eventName, handleSettingsUpdated)
    }
  }, [authenticatedRole])

  useEffect(() => {
    messagesRef.current = messages
  }, [messages])

  useEffect(() => {
    saveRoleConversation(authenticatedRole, { messages, conversationId })
  }, [authenticatedRole, conversationId, messages])

  useEffect(() => {
    return () => {
      if (wakeTimerRef.current) {
        window.clearTimeout(wakeTimerRef.current)
      }
      if (successTimerRef.current) {
        window.clearTimeout(successTimerRef.current)
      }
      revokeMessageAttachments(messagesRef.current)
    }
  }, [])

  const companionState = useMemo(
    () =>
      resolveCompanionAnimationState({
        isOpen,
        isMinimized,
        isWakingUp,
        isLoading,
        isTyping,
        hasError: Boolean(error),
        isSuccess,
      }),
    [error, isLoading, isMinimized, isOpen, isSuccess, isTyping, isWakingUp]
  )

  const handleLanguageChange = useCallback(
    (nextLang) => {
      setLanguage(nextLang)
      saveRoleLanguage(authenticatedRole, nextLang)
    },
    [authenticatedRole]
  )

  const handleClearConversation = useCallback(() => {
    revokeMessageAttachments(messagesRef.current)
    clearRoleConversation(authenticatedRole)
    setMessages([])
    setConversationId(null)
    setError('')
    setLastFailedPayload(null)
    setIsLoading(false)
    setIsSuccess(false)
    setClearSignal((prev) => prev + 1)
  }, [authenticatedRole])

  const handleClose = useCallback(() => {
    if (wakeTimerRef.current) {
      window.clearTimeout(wakeTimerRef.current)
    }
    setIsWakingUp(false)
    setIsOpen(false)
    setIsMinimized(false)
    window.setTimeout(() => {
      launcherBtnRef.current?.focus()
    }, 0)
  }, [])

  const handleMinimize = useCallback(() => {
    if (wakeTimerRef.current) {
      window.clearTimeout(wakeTimerRef.current)
    }
    setIsWakingUp(false)
    setIsOpen(false)
    setIsMinimized(true)
    window.setTimeout(() => {
      launcherBtnRef.current?.focus()
    }, 0)
  }, [])

  const handleOpenLauncher = useCallback(() => {
    setIsMinimized(false)
    setIsOpen(true)
    setIsWakingUp(true)
    if (wakeTimerRef.current) {
      window.clearTimeout(wakeTimerRef.current)
    }
    wakeTimerRef.current = window.setTimeout(
      () => {
        setIsWakingUp(false)
      },
      prefersReducedMotion ? 0 : 420
    )
  }, [prefersReducedMotion])

  const handleSendMessage = useCallback(
    async (rawText, attachments = [], { isRetry = false } = {}) => {
      const trimmed = typeof rawText === 'string' ? rawText.trim() : ''
      const validAttachments = Array.isArray(attachments) ? attachments : []
      if (
        (!trimmed && validAttachments.length === 0) ||
        isLoading ||
        !authenticatedRole
      ) {
        return
      }

      setError('')
      setLastFailedPayload(null)

      if (!isRetry) {
        setMessages((prev) => [
          ...prev,
          {
            id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            sender: 'user',
            text: trimmed,
            timestamp: formatMessageTime(),
            attachments: validAttachments.map((att) => ({
              id: att.id,
              name: att.name,
              size: att.size,
              sizeLabel: att.sizeLabel,
              kind: att.kind,
              type: att.type,
              previewUrl: att.previewUrl || null,
            })),
          },
        ])
      }

      setIsLoading(true)
      try {
        const result = await sendAssistantMessage({
          message: trimmed,
          attachments: validAttachments,
          conversationId,
          context: {
            role: authenticatedRole,
            page: getPageContextKey(location.pathname),
            language,
          },
        })

        setConversationId(result.conversationId)
        setMessages((prev) => [
          ...prev,
          {
            id: `assistant-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            sender: 'assistant',
            text: result.message,
            timestamp: formatMessageTime(),
            attachments: [],
          },
        ])
        setIsSuccess(true)
        if (successTimerRef.current) {
          window.clearTimeout(successTimerRef.current)
        }
        successTimerRef.current = window.setTimeout(() => {
          setIsSuccess(false)
        }, 1400)
      } catch (err) {
        setError(
          err?.message ||
            'Unable to reach the CivicLens AI assistant right now.'
        )
        setLastFailedPayload({ text: trimmed, attachments: validAttachments })
      } finally {
        setIsLoading(false)
      }
    },
    [authenticatedRole, conversationId, isLoading, language, location.pathname]
  )

  const handleRetry = useCallback(() => {
    if (!lastFailedPayload || isLoading) {
      return
    }
    handleSendMessage(
      lastFailedPayload.text,
      lastFailedPayload.attachments,
      { isRetry: true }
    )
  }, [handleSendMessage, isLoading, lastFailedPayload])

  if (!roleConfig) {
    return null
  }

  return (
    <div
      className={`ai-companion-root ${isOpen ? 'is-open' : 'is-closed'} ${isHovered ? 'is-hovered' : ''}`}
      data-ai-companion-role={roleConfig.role}
      data-companion-state={companionState}
    >
      {isOpen && (
        <AIChatPanel
          roleConfig={roleConfig}
          companionState={companionState}
          language={language}
          clearSignal={clearSignal}
          messages={messages}
          isLoading={isLoading}
          error={error}
          onLanguageChange={handleLanguageChange}
          onClearConversation={handleClearConversation}
          onSendMessage={(text, attachments) =>
            handleSendMessage(text, attachments)
          }
          onRetry={lastFailedPayload ? handleRetry : null}
          onTypingChange={setIsTyping}
          onMinimize={handleMinimize}
          onClose={handleClose}
        />
      )}

      {/* Single persistent 3D/fallback stage shared between closed launcher and behind-chat position */}
      <div
        className={`ai-companion-stage ${isOpen ? 'is-behind-chat' : 'is-in-launcher'} state-${companionState}`}
        aria-hidden="true"
      >
        <AICompanionScene
          state={companionState}
          isInHeader={isOpen}
          isMobile={isMobile}
          prefersReducedMotion={prefersReducedMotion}
        />
      </div>

      <AICompanionLauncher
        buttonRef={launcherBtnRef}
        isOpen={isOpen}
        isMinimized={isMinimized}
        companionState={companionState}
        tooltipText={roleConfig.tooltipText}
        onClick={handleOpenLauncher}
        onHoverChange={setIsHovered}
      />
    </div>
  )
}
