import { useMemo, useState } from 'react'
import {
  AlertCircle,
  Bell,
  Building2,
  CheckCircle2,
  Eye,
  Globe,
  Loader2,
  Moon,
  RotateCcw,
  Save,
  Sun,
} from 'lucide-react'
import { GovernmentLayout } from '../components/GovernmentLayout'
import { MOCK_MUNICIPALITY } from '../data/governmentDashboardMock'
import {
  getGovernmentSettings,
  isDemoGovSettingsModeActive,
  resetGovernmentSettings,
  saveGovernmentSettings,
} from '../services/governmentSettingsService'
import { AI_LANGUAGES } from '../utils/aiAssistantConfig'

const FONT_SIZE_OPTIONS = [
  { value: 'small', label: 'Small', hint: 'Compact text' },
  { value: 'medium', label: 'Medium', hint: 'Default size' },
  { value: 'large', label: 'Large', hint: 'Easier reading' },
]

function areGovSettingsEqual(a, b) {
  return (
    a.language === b.language &&
    a.notifications.email === b.notifications.email &&
    a.notifications.sms === b.notifications.sms &&
    a.notifications.inApp === b.notifications.inApp &&
    a.accessibility.fontSize === b.accessibility.fontSize &&
    a.accessibility.reducedMotion === b.accessibility.reducedMotion &&
    a.accessibility.highContrast === b.accessibility.highContrast &&
    a.appearance.theme === b.appearance.theme
  )
}

export function GovernmentSettings() {
  const [savedSettings, setSavedSettings] = useState(() =>
    getGovernmentSettings()
  )
  const [formSettings, setFormSettings] = useState(() =>
    getGovernmentSettings()
  )
  const [confirmReset, setConfirmReset] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [isResetting, setIsResetting] = useState(false)
  const [feedbackSuccess, setFeedbackSuccess] = useState('')
  const [feedbackError, setFeedbackError] = useState('')

  const isDemo = isDemoGovSettingsModeActive()
  const hasChanges = useMemo(
    () => !areGovSettingsEqual(savedSettings, formSettings),
    [savedSettings, formSettings]
  )

  function clearFeedback() {
    setFeedbackSuccess('')
    setFeedbackError('')
  }

  function handleLanguageChange(value) {
    clearFeedback()
    setFormSettings((prev) => ({ ...prev, language: value }))
  }

  function handleNotificationToggle(key) {
    clearFeedback()
    setFormSettings((prev) => ({
      ...prev,
      notifications: {
        ...prev.notifications,
        [key]: !prev.notifications[key],
      },
    }))
  }

  function handleFontSizeChange(size) {
    clearFeedback()
    setFormSettings((prev) => ({
      ...prev,
      accessibility: {
        ...prev.accessibility,
        fontSize: size,
      },
    }))
  }

  function handleAccessibilityToggle(key) {
    clearFeedback()
    setFormSettings((prev) => ({
      ...prev,
      accessibility: {
        ...prev.accessibility,
        [key]: !prev.accessibility[key],
      },
    }))
  }

  function handleThemeChange(theme) {
    clearFeedback()
    setFormSettings((prev) => ({
      ...prev,
      appearance: {
        ...prev.appearance,
        theme,
      },
    }))
  }

  async function handleSave(event) {
    event.preventDefault()
    if (isSaving || isResetting || !hasChanges) return

    clearFeedback()
    setIsSaving(true)
    try {
      const result = await saveGovernmentSettings(formSettings)
      setSavedSettings(result.settings)
      setFormSettings(result.settings)
      setConfirmReset(false)
      setFeedbackSuccess(
        result.isDemo
          ? 'Demo government settings saved locally in this session (backend integration pending).'
          : 'Government settings saved.'
      )
    } catch (err) {
      setFeedbackError(
        err instanceof Error
          ? err.message
          : 'Unable to save government settings right now.'
      )
    } finally {
      setIsSaving(false)
    }
  }

  async function handleConfirmReset() {
    if (isSaving || isResetting) return

    clearFeedback()
    setIsResetting(true)
    try {
      const result = await resetGovernmentSettings()
      setSavedSettings(result.settings)
      setFormSettings(result.settings)
      setConfirmReset(false)
      setFeedbackSuccess(
        'Government settings reset to defaults for this session.'
      )
    } catch (err) {
      setFeedbackError(
        err instanceof Error
          ? err.message
          : 'Unable to reset government settings right now.'
      )
    } finally {
      setIsResetting(false)
    }
  }

  const busy = isSaving || isResetting

  return (
    <GovernmentLayout>
      <div className="dashboard-content">
        <section
          className="welcome-banner gov-welcome-banner"
          aria-label="Government settings header"
        >
          <div>
            <div className="gov-context-row">
              <span className="welcome-eyebrow">MUNICIPAL SETTINGS</span>
              <span className="gov-scope-pill">
                <Building2 size={13} aria-hidden="true" />
                <span>{MOCK_MUNICIPALITY.name}</span>
              </span>
              {isDemo && (
                <span className="gov-demo-pill">Illustrative Demo Data</span>
              )}
            </div>
            <h1>Settings</h1>
            <p>
              Manage your official portal language, notification channels,
              accessibility, and appearance preferences.
            </p>
          </div>

          <div className="settings-header-badges">
            {hasChanges && (
              <span className="settings-unsaved-pill" role="status">
                Unsaved changes
              </span>
            )}
          </div>
        </section>

        {feedbackSuccess && (
          <div className="triage-success-banner" role="status">
            <CheckCircle2 size={17} aria-hidden="true" />
            <span>{feedbackSuccess}</span>
          </div>
        )}

        {feedbackError && (
          <div className="form-error-banner" role="alert">
            <AlertCircle size={17} aria-hidden="true" />
            <span>{feedbackError}</span>
          </div>
        )}

        <form onSubmit={handleSave} className="profile-form-stack" noValidate>
          <div className="profile-sections-grid">
            {/* Language */}
            <section
              className="details-card"
              aria-labelledby="gov-settings-language-heading"
            >
              <div className="details-card-header">
                <Globe size={18} aria-hidden="true" />
                <h2 id="gov-settings-language-heading">Language</h2>
              </div>

              <div className="settings-card-body">
                <div className="report-field">
                  <label htmlFor="gov-settings-language">
                    Preferred Language
                  </label>
                  <select
                    id="gov-settings-language"
                    value={formSettings.language}
                    onChange={(e) => handleLanguageChange(e.target.value)}
                    disabled={busy}
                  >
                    {AI_LANGUAGES.map((lang) => (
                      <option key={lang.code} value={lang.code}>
                        {lang.label}
                      </option>
                    ))}
                  </select>
                </div>
                <p className="settings-helper-text">
                  Synchronizes automatically with your Municipal AI Assistant
                  language preference.
                </p>
              </div>
            </section>

            {/* Notifications */}
            <section
              className="details-card"
              aria-labelledby="gov-settings-notifications-heading"
            >
              <div className="details-card-header">
                <Bell size={18} aria-hidden="true" />
                <h2 id="gov-settings-notifications-heading">Notifications</h2>
              </div>

              <div className="settings-switch-list">
                <label
                  className="settings-switch-row"
                  htmlFor="gov-notif-email"
                >
                  <span className="settings-switch-text">
                    <strong>Email notifications</strong>
                    <span>
                      Receive critical escalation summaries and daily digests by
                      email.
                    </span>
                  </span>
                  <input
                    id="gov-notif-email"
                    type="checkbox"
                    role="switch"
                    className="settings-switch-input"
                    checked={formSettings.notifications.email}
                    onChange={() => handleNotificationToggle('email')}
                    disabled={busy}
                  />
                </label>

                <label className="settings-switch-row" htmlFor="gov-notif-sms">
                  <span className="settings-switch-text">
                    <strong>SMS notifications</strong>
                    <span>
                      Receive urgent SLA breach and high-priority field alerts
                      via SMS.
                    </span>
                  </span>
                  <input
                    id="gov-notif-sms"
                    type="checkbox"
                    role="switch"
                    className="settings-switch-input"
                    checked={formSettings.notifications.sms}
                    onChange={() => handleNotificationToggle('sms')}
                    disabled={busy}
                  />
                </label>

                <label
                  className="settings-switch-row"
                  htmlFor="gov-notif-inapp"
                >
                  <span className="settings-switch-text">
                    <strong>In-app notifications</strong>
                    <span>
                      Show unread operational alert badges in the Government
                      Portal header.
                    </span>
                  </span>
                  <input
                    id="gov-notif-inapp"
                    type="checkbox"
                    role="switch"
                    className="settings-switch-input"
                    checked={formSettings.notifications.inApp}
                    onChange={() => handleNotificationToggle('inApp')}
                    disabled={busy}
                  />
                </label>
              </div>
            </section>

            {/* Accessibility */}
            <section
              className="details-card"
              aria-labelledby="gov-settings-a11y-heading"
            >
              <div className="details-card-header">
                <Eye size={18} aria-hidden="true" />
                <h2 id="gov-settings-a11y-heading">Accessibility</h2>
              </div>

              <div className="settings-card-body">
                <fieldset className="settings-fieldset">
                  <legend className="settings-legend">Font Size</legend>
                  <div className="settings-segmented-group">
                    {FONT_SIZE_OPTIONS.map((opt) => {
                      const active =
                        formSettings.accessibility.fontSize === opt.value
                      return (
                        <label
                          key={opt.value}
                          className={`settings-segment-option ${active ? 'is-selected' : ''}`}
                        >
                          <input
                            type="radio"
                            name="gov-font-size"
                            value={opt.value}
                            checked={active}
                            onChange={() => handleFontSizeChange(opt.value)}
                            disabled={busy}
                          />
                          <span className="settings-segment-label">
                            {opt.label}
                          </span>
                          <span className="settings-segment-hint">
                            {opt.hint}
                          </span>
                        </label>
                      )
                    })}
                  </div>
                </fieldset>

                <div className="settings-switch-list">
                  <label
                    className="settings-switch-row"
                    htmlFor="gov-a11y-reduced-motion"
                  >
                    <span className="settings-switch-text">
                      <strong>Reduced motion</strong>
                      <span>
                        Minimize transitions and animations across the
                        Government Portal and AI Companion.
                      </span>
                    </span>
                    <input
                      id="gov-a11y-reduced-motion"
                      type="checkbox"
                      role="switch"
                      className="settings-switch-input"
                      checked={formSettings.accessibility.reducedMotion}
                      onChange={() =>
                        handleAccessibilityToggle('reducedMotion')
                      }
                      disabled={busy}
                    />
                  </label>

                  <label
                    className="settings-switch-row"
                    htmlFor="gov-a11y-high-contrast"
                  >
                    <span className="settings-switch-text">
                      <strong>High contrast</strong>
                      <span>
                        Increase border definition and text contrast across
                        municipal tables and cards.
                      </span>
                    </span>
                    <input
                      id="gov-a11y-high-contrast"
                      type="checkbox"
                      role="switch"
                      className="settings-switch-input"
                      checked={formSettings.accessibility.highContrast}
                      onChange={() => handleAccessibilityToggle('highContrast')}
                      disabled={busy}
                    />
                  </label>
                </div>
              </div>
            </section>

            {/* Appearance */}
            <section
              className="details-card"
              aria-labelledby="gov-settings-appearance-heading"
            >
              <div className="details-card-header">
                <Sun size={18} aria-hidden="true" />
                <h2 id="gov-settings-appearance-heading">Appearance</h2>
              </div>

              <div className="settings-card-body">
                <fieldset className="settings-fieldset">
                  <legend className="settings-legend">Theme Mode</legend>
                  <div className="settings-theme-grid">
                    <label
                      className={`settings-theme-card ${formSettings.appearance.theme === 'light' ? 'is-selected' : ''}`}
                    >
                      <input
                        type="radio"
                        name="gov-theme"
                        value="light"
                        checked={formSettings.appearance.theme === 'light'}
                        onChange={() => handleThemeChange('light')}
                        disabled={busy}
                      />
                      <span className="settings-theme-icon" aria-hidden="true">
                        <Sun size={18} />
                      </span>
                      <span className="settings-theme-text">
                        <strong>Light Mode</strong>
                        <span>Clean daylight operations palette</span>
                      </span>
                    </label>

                    <label
                      className={`settings-theme-card ${formSettings.appearance.theme === 'dark' ? 'is-selected' : ''}`}
                    >
                      <input
                        type="radio"
                        name="gov-theme"
                        value="dark"
                        checked={formSettings.appearance.theme === 'dark'}
                        onChange={() => handleThemeChange('dark')}
                        disabled={busy}
                      />
                      <span className="settings-theme-icon" aria-hidden="true">
                        <Moon size={18} />
                      </span>
                      <span className="settings-theme-text">
                        <strong>Dark Mode</strong>
                        <span>Low-glare navy slate surfaces</span>
                      </span>
                    </label>
                  </div>
                </fieldset>
              </div>
            </section>
          </div>

          {confirmReset && (
            <div
              className="gov-settings-reset-confirm"
              role="region"
              aria-label="Confirm reset settings"
            >
              <span>
                Reset all Government Portal preferences back to their defaults?
              </span>
              <div className="gov-withdrawal-actions">
                <button
                  type="button"
                  className="gov-withdrawal-reject-btn"
                  onClick={handleConfirmReset}
                  disabled={busy}
                >
                  {isResetting ? (
                    <>
                      <Loader2
                        size={15}
                        className="spin-icon"
                        aria-hidden="true"
                      />
                      <span>Resetting...</span>
                    </>
                  ) : (
                    <span>Confirm Reset</span>
                  )}
                </button>
                <button
                  type="button"
                  className="report-secondary-btn"
                  onClick={() => setConfirmReset(false)}
                  disabled={busy}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          <div className="profile-actions-bar">
            <button
              type="button"
              className="report-secondary-btn"
              onClick={() => setConfirmReset(true)}
              disabled={busy || confirmReset}
            >
              <RotateCcw size={16} aria-hidden="true" />
              <span>Reset to Defaults</span>
            </button>

            <button
              type="submit"
              className="quick-action-btn"
              disabled={!hasChanges || busy}
            >
              {isSaving ? (
                <>
                  <Loader2
                    size={16}
                    className="spin-icon"
                    aria-hidden="true"
                  />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Save size={16} aria-hidden="true" />
                  <span>Save Changes</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </GovernmentLayout>
  )
}
