export function AICompanionLauncher({
  buttonRef,
  isOpen,
  isMinimized,
  companionState,
  tooltipText,
  onClick,
  onHoverChange,
  children,
}) {
  if (isOpen) {
    return null
  }

  const actionLabel = isMinimized
    ? 'Restore CivicLens Assistant'
    : 'Open CivicLens Assistant'

  return (
    <div
      className={`ai-launcher-wrapper ${isMinimized ? 'is-minimized' : ''}`}
    >
      <button
        ref={buttonRef}
        type="button"
        className={`ai-launcher-btn state-${companionState}`}
        onClick={onClick}
        onMouseEnter={() => onHoverChange(true)}
        onMouseLeave={() => onHoverChange(false)}
        aria-label={actionLabel}
        aria-expanded={false}
        aria-haspopup="dialog"
      >
        {children}
        <span className="ai-launcher-pill" aria-hidden="true">
          <span className="ai-launcher-pill-desktop">
            {isMinimized ? 'Resume Assistant' : tooltipText}
          </span>
          <span className="ai-launcher-pill-mobile">
            {isMinimized ? 'Resume' : 'Ask AI'}
          </span>
        </span>
      </button>
    </div>
  )
}
