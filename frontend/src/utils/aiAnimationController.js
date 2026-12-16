export const COMPANION_ANIMATION_STATES = {
  IDLE_FLOAT: 'idle_float',
  WAKE_UP: 'wake_up',
  GREETING: 'greeting',
  THINKING: 'thinking',
  RESPONDING: 'responding',
  SUCCESS: 'success',
  ERROR: 'error',
  SLEEP: 'sleep',
}

/**
 * Resolves the current companion animation state from real chat lifecycle
 * flags rather than arbitrary timers.
 */
export function resolveCompanionAnimationState({
  isOpen,
  isMinimized,
  isWakingUp,
  isLoading,
  isTyping,
  hasError,
  isSuccess,
}) {
  if (isLoading) {
    return COMPANION_ANIMATION_STATES.THINKING
  }
  if (hasError) {
    return COMPANION_ANIMATION_STATES.ERROR
  }
  if (isSuccess) {
    return COMPANION_ANIMATION_STATES.SUCCESS
  }
  if (isWakingUp) {
    return COMPANION_ANIMATION_STATES.WAKE_UP
  }
  if (isOpen && isTyping) {
    return COMPANION_ANIMATION_STATES.RESPONDING
  }
  if (isOpen) {
    return COMPANION_ANIMATION_STATES.GREETING
  }
  if (isMinimized) {
    return COMPANION_ANIMATION_STATES.SLEEP
  }
  return COMPANION_ANIMATION_STATES.IDLE_FLOAT
}

export const STATE_TO_GLB_ANIMATION = {
  [COMPANION_ANIMATION_STATES.IDLE_FLOAT]: {
    clip: 'IDLE_FLOAT',
    expression: 'Expr_Happy',
  },
  [COMPANION_ANIMATION_STATES.WAKE_UP]: {
    clip: 'GREETING_WAVE',
    expression: 'Expr_Happy',
  },
  [COMPANION_ANIMATION_STATES.GREETING]: {
    clip: 'GREETING_WAVE',
    expression: 'Expr_Happy',
  },
  [COMPANION_ANIMATION_STATES.THINKING]: {
    clip: 'THINKING',
    expression: 'Expr_Thinking',
  },
  [COMPANION_ANIMATION_STATES.RESPONDING]: {
    clip: 'RESPONDING',
    expression: 'Expr_Normal',
  },
  [COMPANION_ANIMATION_STATES.SUCCESS]: {
    clip: 'SUCCESS',
    expression: 'Expr_Happy',
  },
  [COMPANION_ANIMATION_STATES.ERROR]: {
    clip: 'ERROR',
    expression: 'Expr_Error',
  },
  [COMPANION_ANIMATION_STATES.SLEEP]: {
    clip: 'SLEEP_OR_HIDDEN',
    expression: 'Expr_Happy',
  },
}

export function getGLBAnimationForState(state) {
  return (
    STATE_TO_GLB_ANIMATION[state] ||
    STATE_TO_GLB_ANIMATION[COMPANION_ANIMATION_STATES.IDLE_FLOAT]
  )
}
