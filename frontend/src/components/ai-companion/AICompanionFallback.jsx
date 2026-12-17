import robotMascotImage from '../../assets/civiclens-robot-fallback.png'

/**
 * Lightweight visual fallback for the CivicLens 3D AI Companion.
 * Used on mobile/low-power devices, when `prefers-reduced-motion` is active,
 * when no Spline scene URL is configured, or when the 3D scene fails to load.
 */
export function AICompanionFallback({
  state = 'idle',
  compact = false,
  reason = 'fallback',
}) {
  return (
    <div
      className={`ai-companion-visual ai-companion-fallback state-${state} ${compact ? 'is-compact' : ''}`}
      data-renderer="fallback"
      data-fallback-reason={reason}
    >
      <img
        src={robotMascotImage}
        alt=""
        className="ai-companion-mascot-img"
        decoding="async"
      />
      <span className="ai-companion-visor-pulse" aria-hidden="true" />
      {state === 'thinking' && (
        <span className="ai-companion-thinking-ring" aria-hidden="true" />
      )}
    </div>
  )
}
