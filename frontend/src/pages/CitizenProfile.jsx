import { useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  Edit3,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Save,
  ShieldCheck,
  User,
  X,
} from 'lucide-react'
import { MainLayout } from '../components/MainLayout'
import {
  getCitizenProfile,
  isDemoProfileModeActive,
  PROFILE_COUNTRY_CODES,
  saveCitizenProfile,
  validateCitizenProfileField,
  validateCitizenProfileForm,
} from '../services/citizenProfileService'

function toFormValues(profile) {
  return {
    name: profile.name || '',
    email: profile.email || '',
    countryCode: profile.countryCode || '+91',
    phone: profile.phone || '',
    streetAddress: profile.streetAddress || '',
    neighborhood: profile.neighborhood || '',
    city: profile.city || '',
    pinCode: profile.pinCode || '',
  }
}

export function CitizenProfile() {
  const [profile, setProfile] = useState(() => getCitizenProfile())
  const [formValues, setFormValues] = useState(() =>
    toFormValues(getCitizenProfile())
  )
  const [isEditing, setIsEditing] = useState(false)
  const [errors, setErrors] = useState({})
  const [saveError, setSaveError] = useState('')
  const [saveSuccess, setSaveSuccess] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  const isDemo = isDemoProfileModeActive()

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
    const nextValues = { ...formValues, [field]: value }
    setFormValues(nextValues)
    setSaveError('')
    setSaveSuccess('')

    if (errors[field]) {
      const nextErr = validateCitizenProfileField(field, value, nextValues)
      setErrors((prev) => ({ ...prev, [field]: nextErr }))
    }

    if (field === 'countryCode' && errors.phone) {
      const phoneErr = validateCitizenProfileField(
        'phone',
        nextValues.phone,
        nextValues
      )
      setErrors((prev) => ({ ...prev, phone: phoneErr }))
    }
  }

  function handleFieldBlur(field) {
    const fieldError = validateCitizenProfileField(
      field,
      formValues[field],
      formValues
    )
    setErrors((prev) => ({ ...prev, [field]: fieldError }))
  }

  async function handleSave(event) {
    event.preventDefault()
    if (isSaving) return

    setSaveError('')
    setSaveSuccess('')

    const validation = validateCitizenProfileForm(formValues)
    if (!validation.isValid) {
      setErrors(validation.errors)
      setSaveError('Please fix the highlighted fields before saving.')
      return
    }

    setIsSaving(true)
    try {
      const result = await saveCitizenProfile(formValues)
      setProfile(result.profile)
      setFormValues(toFormValues(result.profile))
      setErrors({})
      setIsEditing(false)
      setSaveSuccess(
        result.isDemo
          ? 'Demo profile changes saved locally in this session (backend integration pending).'
          : 'Profile changes saved.'
      )
    } catch (err) {
      setSaveError(
        err instanceof Error
          ? err.message
          : 'Unable to save profile changes right now.'
      )
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <MainLayout user={profile}>
      <div className="dashboard-content">
        {/* Page Header */}
        <section className="welcome-banner" aria-label="Citizen profile header">
          <div>
            <span className="welcome-eyebrow">CITIZEN PROFILE</span>
            <h1>My Profile</h1>
            <p>
              View and manage your personal, contact, and residential details.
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

        {/* Feedback Banners */}
        {saveSuccess && (
          <div className="profile-feedback profile-feedback--success" role="status">
            <CheckCircle2 size={18} aria-hidden="true" />
            <span>{saveSuccess}</span>
          </div>
        )}

        {saveError && (
          <div className="profile-feedback profile-feedback--error" role="alert">
            <AlertCircle size={18} aria-hidden="true" />
            <span>{saveError}</span>
          </div>
        )}

        {/* Profile Overview Card */}
        <section
          className="details-card profile-overview-card"
          aria-labelledby="profile-overview-heading"
        >
          <div className="profile-overview-row">
            <div className="profile-overview-identity">
              <span className="profile-avatar-lg" aria-hidden="true">
                {profile.initials}
              </span>
              <div className="profile-overview-meta">
                <div className="profile-name-row">
                  <h2 id="profile-overview-heading">{profile.name}</h2>
                  <span className="profile-role-badge">
                    <ShieldCheck size={13} aria-hidden="true" />
                    <span>Citizen Account</span>
                  </span>
                </div>
                <p className="profile-location-summary">
                  <MapPin size={14} aria-hidden="true" />
                  <span>
                    {profile.neighborhood}, {profile.city} · {profile.pinCode}
                  </span>
                </p>
                <div className="profile-submeta-row">
                  <span>Member since {profile.memberSince}</span>
                  {isDemo && (
                    <span className="profile-demo-pill">
                      Demo Session Profile
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Profile Details / Edit Form */}
        <form onSubmit={handleSave} noValidate className="profile-form-stack">
          <div className="profile-sections-grid">
            {/* Personal Information */}
            <section
              className="details-card"
              aria-labelledby="personal-info-heading"
            >
              <div className="details-card-header">
                <User size={18} aria-hidden="true" />
                <h2 id="personal-info-heading">Personal Information</h2>
              </div>

              {isEditing ? (
                <div className="profile-fields-stack">
                  <div className="report-field">
                    <label htmlFor="profile-name">Full Name</label>
                    <input
                      id="profile-name"
                      type="text"
                      value={formValues.name}
                      onChange={(e) => handleFieldChange('name', e.target.value)}
                      onBlur={() => handleFieldBlur('name')}
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={
                        errors.name ? 'profile-name-error' : undefined
                      }
                      className={errors.name ? 'input-error' : ''}
                      disabled={isSaving}
                      required
                    />
                    {errors.name && (
                      <p
                        id="profile-name-error"
                        className="field-error"
                        role="alert"
                      >
                        <AlertCircle size={14} aria-hidden="true" />
                        <span>{errors.name}</span>
                      </p>
                    )}
                  </div>

                  <dl className="profile-readonly-list">
                    <div className="profile-readonly-item">
                      <dt>Account Role</dt>
                      <dd>Citizen</dd>
                    </div>
                    <div className="profile-readonly-item">
                      <dt>Member Since</dt>
                      <dd>{profile.memberSince}</dd>
                    </div>
                  </dl>
                </div>
              ) : (
                <dl className="profile-dl-grid">
                  <div className="profile-dl-item">
                    <dt>Full Name</dt>
                    <dd>{profile.name}</dd>
                  </div>
                  <div className="profile-dl-item">
                    <dt>Account Role</dt>
                    <dd>Citizen</dd>
                  </div>
                  <div className="profile-dl-item">
                    <dt>Member Since</dt>
                    <dd>{profile.memberSince}</dd>
                  </div>
                </dl>
              )}
            </section>

            {/* Contact Information */}
            <section
              className="details-card"
              aria-labelledby="contact-info-heading"
            >
              <div className="details-card-header">
                <Phone size={18} aria-hidden="true" />
                <h2 id="contact-info-heading">Contact Information</h2>
              </div>

              {isEditing ? (
                <div className="profile-fields-stack">
                  <div className="report-field">
                    <label htmlFor="profile-email">Email Address</label>
                    <input
                      id="profile-email"
                      type="email"
                      value={formValues.email}
                      onChange={(e) =>
                        handleFieldChange('email', e.target.value)
                      }
                      onBlur={() => handleFieldBlur('email')}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={
                        errors.email ? 'profile-email-error' : undefined
                      }
                      className={errors.email ? 'input-error' : ''}
                      disabled={isSaving}
                      required
                    />
                    {errors.email && (
                      <p
                        id="profile-email-error"
                        className="field-error"
                        role="alert"
                      >
                        <AlertCircle size={14} aria-hidden="true" />
                        <span>{errors.email}</span>
                      </p>
                    )}
                  </div>

                  <div className="profile-phone-row">
                    <div className="report-field">
                      <label htmlFor="profile-country-code">Code</label>
                      <select
                        id="profile-country-code"
                        value={formValues.countryCode}
                        onChange={(e) =>
                          handleFieldChange('countryCode', e.target.value)
                        }
                        disabled={isSaving}
                      >
                        {PROFILE_COUNTRY_CODES.map((c) => (
                          <option key={c.code} value={c.code}>
                            {c.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="report-field">
                      <label htmlFor="profile-phone">Phone Number</label>
                      <input
                        id="profile-phone"
                        type="tel"
                        value={formValues.phone}
                        onChange={(e) =>
                          handleFieldChange('phone', e.target.value)
                        }
                        onBlur={() => handleFieldBlur('phone')}
                        aria-invalid={Boolean(errors.phone)}
                        aria-describedby={
                          errors.phone ? 'profile-phone-error' : undefined
                        }
                        className={errors.phone ? 'input-error' : ''}
                        disabled={isSaving}
                        required
                      />
                      {errors.phone && (
                        <p
                          id="profile-phone-error"
                          className="field-error"
                          role="alert"
                        >
                          <AlertCircle size={14} aria-hidden="true" />
                          <span>{errors.phone}</span>
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <dl className="profile-dl-grid">
                  <div className="profile-dl-item">
                    <dt>Email Address</dt>
                    <dd className="profile-dd-with-icon">
                      <Mail size={14} aria-hidden="true" />
                      <span>{profile.email}</span>
                    </dd>
                  </div>
                  <div className="profile-dl-item">
                    <dt>Phone Number</dt>
                    <dd className="profile-dd-with-icon">
                      <Phone size={14} aria-hidden="true" />
                      <span>
                        {profile.countryCode} {profile.phone}
                      </span>
                    </dd>
                  </div>
                </dl>
              )}
            </section>
          </div>

          {/* Address Information */}
          <section
            className="details-card"
            aria-labelledby="address-info-heading"
          >
            <div className="details-card-header">
              <MapPin size={18} aria-hidden="true" />
              <h2 id="address-info-heading">Address Information</h2>
            </div>

            {isEditing ? (
              <div className="report-fields-grid">
                <div className="report-field report-field-full">
                  <label htmlFor="profile-street">Street Address</label>
                  <input
                    id="profile-street"
                    type="text"
                    value={formValues.streetAddress}
                    onChange={(e) =>
                      handleFieldChange('streetAddress', e.target.value)
                    }
                    onBlur={() => handleFieldBlur('streetAddress')}
                    aria-invalid={Boolean(errors.streetAddress)}
                    aria-describedby={
                      errors.streetAddress ? 'profile-street-error' : undefined
                    }
                    className={errors.streetAddress ? 'input-error' : ''}
                    disabled={isSaving}
                    required
                  />
                  {errors.streetAddress && (
                    <p
                      id="profile-street-error"
                      className="field-error"
                      role="alert"
                    >
                      <AlertCircle size={14} aria-hidden="true" />
                      <span>{errors.streetAddress}</span>
                    </p>
                  )}
                </div>

                <div className="report-field">
                  <label htmlFor="profile-neighborhood">
                    Area / Neighborhood
                  </label>
                  <input
                    id="profile-neighborhood"
                    type="text"
                    value={formValues.neighborhood}
                    onChange={(e) =>
                      handleFieldChange('neighborhood', e.target.value)
                    }
                    onBlur={() => handleFieldBlur('neighborhood')}
                    aria-invalid={Boolean(errors.neighborhood)}
                    aria-describedby={
                      errors.neighborhood
                        ? 'profile-neighborhood-error'
                        : undefined
                    }
                    className={errors.neighborhood ? 'input-error' : ''}
                    disabled={isSaving}
                    required
                  />
                  {errors.neighborhood && (
                    <p
                      id="profile-neighborhood-error"
                      className="field-error"
                      role="alert"
                    >
                      <AlertCircle size={14} aria-hidden="true" />
                      <span>{errors.neighborhood}</span>
                    </p>
                  )}
                </div>

                <div className="report-field">
                  <label htmlFor="profile-city">City</label>
                  <input
                    id="profile-city"
                    type="text"
                    value={formValues.city}
                    onChange={(e) => handleFieldChange('city', e.target.value)}
                    onBlur={() => handleFieldBlur('city')}
                    aria-invalid={Boolean(errors.city)}
                    aria-describedby={
                      errors.city ? 'profile-city-error' : undefined
                    }
                    className={errors.city ? 'input-error' : ''}
                    disabled={isSaving}
                    required
                  />
                  {errors.city && (
                    <p
                      id="profile-city-error"
                      className="field-error"
                      role="alert"
                    >
                      <AlertCircle size={14} aria-hidden="true" />
                      <span>{errors.city}</span>
                    </p>
                  )}
                </div>

                <div className="report-field">
                  <label htmlFor="profile-pin">PIN Code</label>
                  <input
                    id="profile-pin"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={formValues.pinCode}
                    onChange={(e) =>
                      handleFieldChange('pinCode', e.target.value)
                    }
                    onBlur={() => handleFieldBlur('pinCode')}
                    aria-invalid={Boolean(errors.pinCode)}
                    aria-describedby={
                      errors.pinCode ? 'profile-pin-error' : undefined
                    }
                    className={errors.pinCode ? 'input-error' : ''}
                    disabled={isSaving}
                    required
                  />
                  {errors.pinCode && (
                    <p
                      id="profile-pin-error"
                      className="field-error"
                      role="alert"
                    >
                      <AlertCircle size={14} aria-hidden="true" />
                      <span>{errors.pinCode}</span>
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <dl className="profile-dl-grid profile-dl-grid--address">
                <div className="profile-dl-item profile-dl-item--full">
                  <dt>Street Address</dt>
                  <dd>{profile.streetAddress}</dd>
                </div>
                <div className="profile-dl-item">
                  <dt>Area / Neighborhood</dt>
                  <dd>{profile.neighborhood}</dd>
                </div>
                <div className="profile-dl-item">
                  <dt>City</dt>
                  <dd>{profile.city}</dd>
                </div>
                <div className="profile-dl-item">
                  <dt>PIN Code</dt>
                  <dd>{profile.pinCode}</dd>
                </div>
              </dl>
            )}
          </section>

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
    </MainLayout>
  )
}
