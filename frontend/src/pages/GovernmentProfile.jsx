import { useState } from 'react'
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Edit3,
  Loader2,
  Lock,
  Mail,
  MapPin,
  Phone,
  Save,
  ShieldCheck,
  UserCheck,
  X,
} from 'lucide-react'
import { GovernmentLayout } from '../components/GovernmentLayout'
import {
  getGovernmentProfile,
  isDemoGovProfileModeActive,
  updateGovernmentProfile,
  validateGovernmentProfileField,
  validateGovernmentProfileForm,
} from '../services/governmentProfileService'

function toFormValues(profile) {
  return {
    name: profile.name || '',
    email: profile.email || '',
    phone: profile.phone || '',
    officeLocation: profile.officeLocation || '',
  }
}

export function GovernmentProfile() {
  const [profile, setProfile] = useState(() => getGovernmentProfile())
  const [formValues, setFormValues] = useState(() =>
    toFormValues(getGovernmentProfile())
  )
  const [isEditing, setIsEditing] = useState(false)
  const [errors, setErrors] = useState({})
  const [saveError, setSaveError] = useState('')
  const [saveSuccess, setSaveSuccess] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  const isDemo = isDemoGovProfileModeActive()

  function handleStartEdit() {
    setFormValues(toFormValues(profile))
    setErrors({})
    setSaveError('')
    setSaveSuccess('')
    setIsEditing(true)
  }

  function handleCancelEdit() {
    setFormValues(toFormValues(profile))
    setErrors({})
    setSaveError('')
    setIsEditing(false)
  }

  function handleFieldChange(field, value) {
    setFormValues((prev) => ({ ...prev, [field]: value }))
    setSaveError('')
    setSaveSuccess('')

    if (errors[field]) {
      const nextErr = validateGovernmentProfileField(field, value)
      setErrors((prev) => ({ ...prev, [field]: nextErr }))
    }
  }

  function handleFieldBlur(field) {
    const fieldError = validateGovernmentProfileField(field, formValues[field])
    setErrors((prev) => ({ ...prev, [field]: fieldError }))
  }

  async function handleSave(event) {
    event.preventDefault()
    if (isSaving) return

    setSaveError('')
    setSaveSuccess('')

    const validation = validateGovernmentProfileForm(formValues)
    if (!validation.isValid) {
      setErrors(validation.errors)
      setSaveError('Please fix the highlighted fields before saving.')
      return
    }

    setIsSaving(true)
    try {
      const result = await updateGovernmentProfile(formValues)
      setProfile(result.profile)
      setFormValues(toFormValues(result.profile))
      setErrors({})
      setIsEditing(false)
      setSaveSuccess(
        result.isDemo
          ? 'Demo officer profile changes saved locally in this session (backend integration pending).'
          : 'Officer profile changes saved.'
      )
    } catch (err) {
      setSaveError(
        err instanceof Error
          ? err.message
          : 'Unable to save officer profile changes right now.'
      )
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <GovernmentLayout official={profile}>
      <div className="dashboard-content">
        <section
          className="welcome-banner gov-welcome-banner"
          aria-label="Government officer profile header"
        >
          <div>
            <div className="gov-context-row">
              <span className="welcome-eyebrow">MUNICIPAL OFFICER PROFILE</span>
              <span className="gov-scope-pill">
                <Building2 size={13} aria-hidden="true" />
                <span>{profile.municipalityName}</span>
              </span>
              {isDemo && (
                <span className="gov-demo-pill">Illustrative Demo Data</span>
              )}
            </div>
            <h1>Officer Profile</h1>
            <p>
              View your municipal governance assignment and manage contact and
              desk details.
            </p>
          </div>

          {!isEditing && (
            <button
              type="button"
              className="quick-action-btn"
              onClick={handleStartEdit}
            >
              <Edit3 size={17} aria-hidden="true" />
              <span>Edit Profile</span>
            </button>
          )}
        </section>

        {saveSuccess && (
          <div className="triage-success-banner" role="status">
            <CheckCircle2 size={17} aria-hidden="true" />
            <span>{saveSuccess}</span>
          </div>
        )}

        {saveError && (
          <div className="form-error-banner" role="alert">
            <AlertCircle size={17} aria-hidden="true" />
            <span>{saveError}</span>
          </div>
        )}

        {/* Officer Overview */}
        <section
          className="details-card profile-overview-card"
          aria-labelledby="gov-profile-overview-heading"
        >
          <div className="profile-overview-row">
            <div className="profile-overview-identity">
              <span className="profile-avatar-lg" aria-hidden="true">
                {profile.initials}
              </span>
              <div className="profile-overview-meta">
                <div className="profile-name-row">
                  <h2 id="gov-profile-overview-heading">{profile.name}</h2>
                  <span className="profile-role-badge">
                    <ShieldCheck size={13} aria-hidden="true" />
                    <span>Government Official</span>
                  </span>
                </div>
                <p className="profile-location-summary">
                  <UserCheck size={14} aria-hidden="true" />
                  <span>
                    {profile.title} · {profile.department}
                  </span>
                </p>
                <div className="profile-submeta-row">
                  <span>{profile.municipalityName}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Contact & Desk Information + Read-Only Official Information */}
        <form onSubmit={handleSave} noValidate className="profile-form-stack">
          <div className="profile-sections-grid">
            {/* Contact and Desk Information */}
            <section
              className="details-card"
              aria-labelledby="gov-contact-heading"
            >
              <div className="details-card-header">
                <Mail size={18} aria-hidden="true" />
                <h2 id="gov-contact-heading">Contact &amp; Desk Information</h2>
              </div>

              {isEditing ? (
                <div className="profile-fields-stack">
                  <div className="report-field">
                    <label htmlFor="gov-profile-name">Officer Name</label>
                    <input
                      id="gov-profile-name"
                      type="text"
                      value={formValues.name}
                      onChange={(e) =>
                        handleFieldChange('name', e.target.value)
                      }
                      onBlur={() => handleFieldBlur('name')}
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={
                        errors.name ? 'gov-profile-name-error' : undefined
                      }
                      className={errors.name ? 'input-error' : ''}
                      disabled={isSaving}
                      required
                    />
                    {errors.name && (
                      <p
                        id="gov-profile-name-error"
                        className="field-error"
                        role="alert"
                      >
                        <AlertCircle size={14} aria-hidden="true" />
                        <span>{errors.name}</span>
                      </p>
                    )}
                  </div>

                  <div className="report-field">
                    <label htmlFor="gov-profile-email">
                      Official Email{' '}
                      <span className="optional-label">(Optional)</span>
                    </label>
                    <input
                      id="gov-profile-email"
                      type="email"
                      placeholder="e.g. priya.nair@municipality.gov"
                      value={formValues.email}
                      onChange={(e) =>
                        handleFieldChange('email', e.target.value)
                      }
                      onBlur={() => handleFieldBlur('email')}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={
                        errors.email ? 'gov-profile-email-error' : undefined
                      }
                      className={errors.email ? 'input-error' : ''}
                      disabled={isSaving}
                    />
                    {errors.email && (
                      <p
                        id="gov-profile-email-error"
                        className="field-error"
                        role="alert"
                      >
                        <AlertCircle size={14} aria-hidden="true" />
                        <span>{errors.email}</span>
                      </p>
                    )}
                  </div>

                  <div className="report-field">
                    <label htmlFor="gov-profile-phone">
                      Phone Number{' '}
                      <span className="optional-label">(Optional)</span>
                    </label>
                    <input
                      id="gov-profile-phone"
                      type="tel"
                      placeholder="7–15 digits"
                      value={formValues.phone}
                      onChange={(e) =>
                        handleFieldChange('phone', e.target.value)
                      }
                      onBlur={() => handleFieldBlur('phone')}
                      aria-invalid={Boolean(errors.phone)}
                      aria-describedby={
                        errors.phone ? 'gov-profile-phone-error' : undefined
                      }
                      className={errors.phone ? 'input-error' : ''}
                      disabled={isSaving}
                    />
                    {errors.phone && (
                      <p
                        id="gov-profile-phone-error"
                        className="field-error"
                        role="alert"
                      >
                        <AlertCircle size={14} aria-hidden="true" />
                        <span>{errors.phone}</span>
                      </p>
                    )}
                  </div>

                  <div className="report-field">
                    <label htmlFor="gov-profile-office">
                      Office Location{' '}
                      <span className="optional-label">(Optional)</span>
                    </label>
                    <input
                      id="gov-profile-office"
                      type="text"
                      placeholder="e.g. Municipal Annex, Room 204"
                      value={formValues.officeLocation}
                      onChange={(e) =>
                        handleFieldChange('officeLocation', e.target.value)
                      }
                      onBlur={() => handleFieldBlur('officeLocation')}
                      aria-invalid={Boolean(errors.officeLocation)}
                      aria-describedby={
                        errors.officeLocation
                          ? 'gov-profile-office-error'
                          : undefined
                      }
                      className={errors.officeLocation ? 'input-error' : ''}
                      disabled={isSaving}
                    />
                    {errors.officeLocation && (
                      <p
                        id="gov-profile-office-error"
                        className="field-error"
                        role="alert"
                      >
                        <AlertCircle size={14} aria-hidden="true" />
                        <span>{errors.officeLocation}</span>
                      </p>
                    )}
                  </div>
                </div>
              ) : (
                <dl className="profile-dl-grid">
                  <div className="profile-dl-item">
                    <dt>Officer Name</dt>
                    <dd>{profile.name}</dd>
                  </div>
                  <div className="profile-dl-item">
                    <dt>Official Email</dt>
                    <dd className="profile-dd-with-icon">
                      <Mail size={14} aria-hidden="true" />
                      <span>{profile.email || 'Not provided'}</span>
                    </dd>
                  </div>
                  <div className="profile-dl-item">
                    <dt>Phone Number</dt>
                    <dd className="profile-dd-with-icon">
                      <Phone size={14} aria-hidden="true" />
                      <span>{profile.phone || 'Not provided'}</span>
                    </dd>
                  </div>
                  <div className="profile-dl-item">
                    <dt>Office Location</dt>
                    <dd className="profile-dd-with-icon">
                      <MapPin size={14} aria-hidden="true" />
                      <span>{profile.officeLocation || 'Not provided'}</span>
                    </dd>
                  </div>
                </dl>
              )}
            </section>

            {/* Official Information (Read-only) */}
            <section
              className="details-card"
              aria-labelledby="gov-official-info-heading"
            >
              <div className="details-card-header">
                <Lock size={18} aria-hidden="true" />
                <h2 id="gov-official-info-heading">Official Information</h2>
              </div>

              <div className="gov-readonly-notice" role="note">
                <ShieldCheck size={15} aria-hidden="true" />
                <span>
                  Role, title, department, and municipality assignment are
                  centrally managed and read-only.
                </span>
              </div>

              <dl className="profile-dl-grid">
                <div className="profile-dl-item">
                  <dt>Official Role</dt>
                  <dd>Government Official</dd>
                </div>
                <div className="profile-dl-item">
                  <dt>Title</dt>
                  <dd>{profile.title}</dd>
                </div>
                <div className="profile-dl-item">
                  <dt>Department</dt>
                  <dd>{profile.department}</dd>
                </div>
                <div className="profile-dl-item">
                  <dt>Municipality</dt>
                  <dd>{profile.municipalityName}</dd>
                </div>
                {profile.municipalityId && (
                  <div className="profile-dl-item profile-dl-item--full">
                    <dt>Municipality ID</dt>
                    <dd>{profile.municipalityId}</dd>
                  </div>
                )}
              </dl>
            </section>
          </div>

          {isEditing && (
            <div className="profile-actions-bar">
              <button
                type="button"
                className="report-secondary-btn"
                onClick={handleCancelEdit}
                disabled={isSaving}
              >
                <X size={16} aria-hidden="true" />
                <span>Cancel</span>
              </button>
              <button
                type="submit"
                className="quick-action-btn"
                disabled={isSaving}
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
          )}
        </form>
      </div>
    </GovernmentLayout>
  )
}
