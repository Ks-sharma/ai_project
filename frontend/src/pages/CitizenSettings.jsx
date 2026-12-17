import { useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  Bell,
  CheckCircle2,
  Eye,
  Globe,
  Loader2,
  Moon,
  RotateCcw,
  Save,
  Sun,
} from 'lucide-react'
import { MainLayout } from '../components/MainLayout'
import {
  getCitizenSettings,
  loadCitizenSettings,
  resetCitizenSettings,
  saveCitizenSettings,
} from '../services/citizenSettingsService'
import { AI_LANGUAGES } from '../utils/aiAssistantConfig'

const FONT_SIZE_OPTIONS = [
  { value: 'small', label: 'Small', hint: 'Compact text' },
  { value: 'medium', label: 'Medium', hint: 'Default size' },
  { value: 'large', label: 'Large', hint: 'Easier reading' },
]

function areSettingsEqual(a, b) {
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

export function CitizenSettings() {
  const [savedSettings, setSavedSettings] = useState(() => getCitizenSettings())
  const [formSettings, setFormSettings] = useState(() => getCitizenSettings())
  const [isSaving, setIsSaving] = useState(false)
  const [isResetting, setIsResetting] = useState(false)
  const [isLoadingSettings, setIsLoadingSettings] = useState(true)
  const [settingsLoaded, setSettingsLoaded] = useState(false)
  const [loadAttempt, setLoadAttempt] = useState(0)
  const [feedbackSuccess, setFeedbackSuccess] = useState('')
  const [feedbackError, setFeedbackError] = useState('')

  useEffect(() => {
    let active = true
    loadCitizenSettings()
      .then((settings) => {
        if (!active) return
        setSavedSettings(settings)
        setFormSettings(settings)
        setSettingsLoaded(true)
        setFeedbackError('')
      })
      .catch((error) => {
        if (active) {
          setFeedbackError(error.message || 'Unable to load saved settings.')
        }
      })
      .finally(() => {
        if (active) setIsLoadingSettings(false)
      })

    return () => {
      active = false
    }
  }, [loadAttempt])

  const hasChanges = useMemo(
    () => !areSettingsEqual(savedSettings, formSettings),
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
    if (isSaving || isResetting || isLoadingSettings || !settingsLoaded || !hasChanges) return

    clearFeedback()
    setIsSaving(true)
    try {
      const result = await saveCitizenSettings(formSettings)
      setSavedSettings(result.settings)
      setFormSettings(result.settings)
      setFeedbackSuccess('Settings saved.')
    } catch (err) {
      setFeedbackError(
        err instanceof Error
          ? err.message
          : 'Unable to save settings right now.'
      )
    } finally {
      setIsSaving(false)
    }
  }

  async function handleReset() {
    if (isSaving || isResetting || isLoadingSettings || !settingsLoaded) return

    clearFeedback()
    setIsResetting(true)
    try {
      const result = await resetCitizenSettings()
      setSavedSettings(result.settings)
      setFormSettings(result.settings)
      setFeedbackSuccess('Settings reset.')
    } catch (err) {
      setFeedbackError(
        err instanceof Error
          ? err.message
          : 'Unable to reset settings right now.'
      )
    } finally {
      setIsResetting(false)
    }
  }

  const busy = isSaving || isResetting || isLoadingSettings
  const controlsDisabled = busy || !settingsLoaded

  function retryLoadingSettings() {
    setFeedbackError('')
    setIsLoadingSettings(true)
    setLoadAttempt((attempt) => attempt + 1)
  }

  return (
    <MainLayout>
      <div className="dashboard-content">
        <section className="welcome-banner" aria-label="Citizen settings header">
          <div>
            <span className="welcome-eyebrow">CITIZEN SETTINGS</span>
            <h1>Settings</h1>
            <p>
              Customize your language, notification channels, accessibility, and
              appearance preferences.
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
          <div
            className="profile-feedback profile-feedback--success"
            role="status"
          >
            <CheckCircle2 size={18} aria-hidden="true" />
            <span>{feedbackSuccess}</span>
          </div>
        )}

        {feedbackError && (
          <div className="profile-feedback profile-feedback--error" role="alert">
            <AlertCircle size={18} aria-hidden="true" />
            <span>{feedbackError}</span>
            {!settingsLoaded && !isLoadingSettings && (
              <button type="button" className="text-button" onClick={retryLoadingSettings}>
                Try again
              </button>
            )}
          </div>
        )}

        {isLoadingSettings && (
          <div className="profile-feedback" role="status" aria-live="polite">
            <Loader2 size={18} className="spin-icon" aria-hidden="true" />
            <span>Loading your saved settings…</span>
          </div>
        )}

        <form onSubmit={handleSave} className="profile-form-stack" noValidate>
          <div className="profile-sections-grid">
            {/* Language */}
            <section
              className="details-card"
              aria-labelledby="settings-language-heading"
            >
              <div className="details-card-header">
                <Globe size={18} aria-hidden="true" />
                <h2 id="settings-language-heading">Language</h2>
              </div>

              <div className="settings-card-body">
                <div className="report-field">
                  <label htmlFor="settings-language">Preferred Language</label>
                  <select
                    id="settings-language"
                    value={formSettings.language}
                    onChange={(e) => handleLanguageChange(e.target.value)}
                    disabled={controlsDisabled}
                  >
                    {AI_LANGUAGES.map((lang) => (
                      <option key={lang.code} value={lang.code}>
                        {lang.label}
                      </option>
                    ))}
                  </select>
                </div>
                <p className="settings-helper-text">
                  Synchronizes automatically with your CivicLens AI Assistant
                  language preference.
                </p>
              </div>
            </section>

            {/* Notifications */}
            <section
              className="details-card"
              aria-labelledby="settings-notifications-heading"
            >
              <div className="details-card-header">
                <Bell size={18} aria-hidden="true" />
                <h2 id="settings-notifications-heading">Notifications</h2>
              </div>

              <div className="settings-switch-list">
                <label className="settings-switch-row" htmlFor="notif-email">
                  <span className="settings-switch-text">
                    <strong>Email notifications</strong>
                    <span>
                      Receive issue status and resolution updates by email.
                    </span>
                  </span>
                  <input
                    id="notif-email"
                    type="checkbox"
                    role="switch"
                    className="settings-switch-input"
                    checked={formSettings.notifications.email}
                    onChange={() => handleNotificationToggle('email')}
                    disabled={controlsDisabled}
                  />
                </label>

                <label className="settings-switch-row" htmlFor="notif-sms">
                  <span className="settings-switch-text">
                    <strong>SMS notifications</strong>
                    <span>
                      Get urgent dispatch alerts via SMS on your phone.
                    </span>
                  </span>
                  <input
                    id="notif-sms"
                    type="checkbox"
                    role="switch"
                    className="settings-switch-input"
                    checked={formSettings.notifications.sms}
                    onChange={() => handleNotificationToggle('sms')}
                    disabled={controlsDisabled}
                  />
                </label>

                <label className="settings-switch-row" htmlFor="notif-inapp">
                  <span className="settings-switch-text">
                    <strong>In-app notifications</strong>
                    <span>
                      Show unread notification alerts in the Citizen Portal
                      header.
                    </span>
                  </span>
                  <input
                    id="notif-inapp"
                    type="checkbox"
                    role="switch"
                    className="settings-switch-input"
                    checked={formSettings.notifications.inApp}
                    onChange={() => handleNotificationToggle('inApp')}
                    disabled={controlsDisabled}
                  />
                </label>
              </div>
            </section>

            {/* Accessibility */}
            <section
              className="details-card"
              aria-labelledby="settings-accessibility-heading"
            >
              <div className="details-card-header">
                <Eye size={18} aria-hidden="true" />
                <h2 id="settings-accessibility-heading">Accessibility</h2>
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
                            name="citizen-font-size"
                            value={opt.value}
                            checked={active}
                            onChange={() => handleFontSizeChange(opt.value)}
                            disabled={controlsDisabled}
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
                    htmlFor="a11y-reduced-motion"
                  >
                    <span className="settings-switch-text">
                      <strong>Reduced motion</strong>
                      <span>
                        Minimize transitions and animations across the Citizen
                        Portal and AI Companion.
                      </span>
                    </span>
                    <input
                      id="a11y-reduced-motion"
                      type="checkbox"
                      role="switch"
                      className="settings-switch-input"
                      checked={formSettings.accessibility.reducedMotion}
                      onChange={() =>
                        handleAccessibilityToggle('reducedMotion')
                      }
                      disabled={controlsDisabled}
                    />
                  </label>

                  <label
                    className="settings-switch-row"
                    htmlFor="a11y-high-contrast"
                  >
                    <span className="settings-switch-text">
                      <strong>High contrast</strong>
                      <span>
                        Increase border definition and text contrast for
                        readability.
                      </span>
                    </span>
                    <input
                      id="a11y-high-contrast"
                      type="checkbox"
                      role="switch"
                      className="settings-switch-input"
                      checked={formSettings.accessibility.highContrast}
                      onChange={() => handleAccessibilityToggle('highContrast')}
                      disabled={controlsDisabled}
                    />
                  </label>
                </div>
              </div>
            </section>

            {/* Appearance */}
            <section
              className="details-card"
              aria-labelledby="settings-appearance-heading"
            >
              <div className="details-card-header">
                <Sun size={18} aria-hidden="true" />
                <h2 id="settings-appearance-heading">Appearance</h2>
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
                        name="citizen-theme"
                        value="light"
                        checked={formSettings.appearance.theme === 'light'}
                        onChange={() => handleThemeChange('light')}
                        disabled={controlsDisabled}
                      />
                      <span className="settings-theme-icon" aria-hidden="true">
                        <Sun size={18} />
                      </span>
                      <span className="settings-theme-text">
                        <strong>Light Mode</strong>
                        <span>Clean daylight civic palette</span>
                      </span>
                    </label>

                    <label
                      className={`settings-theme-card ${formSettings.appearance.theme === 'dark' ? 'is-selected' : ''}`}
                    >
                      <input
                        type="radio"
                        name="citizen-theme"
                        value="dark"
                        checked={formSettings.appearance.theme === 'dark'}
                        onChange={() => handleThemeChange('dark')}
                        disabled={controlsDisabled}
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

          <div className="profile-actions-bar">
            <button
              type="button"
              className="report-secondary-btn"
              onClick={handleReset}
              disabled={controlsDisabled}
            >
              {isResetting ? (
                <>
                  <Loader2
                    size={16}
                    className="spin-icon"
                    aria-hidden="true"
                  />
                  <span>Resetting...</span>
                </>
              ) : (
                <>
                  <RotateCcw size={16} aria-hidden="true" />
                  <span>Reset to Defaults</span>
                </>
              )}
            </button>

            <button
              type="submit"
              className="quick-action-btn"
              disabled={!settingsLoaded || !hasChanges || busy}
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
    </MainLayout>
  )
}
