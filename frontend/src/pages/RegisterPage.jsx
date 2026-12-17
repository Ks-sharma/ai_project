import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Eye,
  EyeOff,
  ShieldCheck,
  ArrowRight,
  AlertCircle,
  Loader2,
  User,
  Mail,
  Phone,
  Lock,
} from 'lucide-react'
import { AuthLayout } from '../components/AuthLayout'
import { registerCitizen } from '../services/authService'

const EMAIL_PATTERN = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
const PHONE_ALLOWED_CHARS = /^[\d\s()-]+$/

const COUNTRY_CODES = [
  { code: '+91', label: 'IN (+91)', minDigits: 10, maxDigits: 10 },
  { code: '+1', label: 'US/CA (+1)', minDigits: 10, maxDigits: 10 },
  { code: '+44', label: 'UK (+44)', minDigits: 10, maxDigits: 11 },
  { code: '+61', label: 'AU (+61)', minDigits: 9, maxDigits: 9 },
  { code: '+65', label: 'SG (+65)', minDigits: 8, maxDigits: 8 },
  { code: '+971', label: 'UAE (+971)', minDigits: 9, maxDigits: 9 },
  { code: '+49', label: 'DE (+49)', minDigits: 10, maxDigits: 11 },
  { code: '+33', label: 'FR (+33)', minDigits: 9, maxDigits: 9 },
  { code: '+81', label: 'JP (+81)', minDigits: 10, maxDigits: 10 },
]

function validateFullName(value) {
  const trimmed = value.trim()
  if (!trimmed) {
    return 'Full name is required.'
  }
  if (trimmed.length < 2) {
    return 'Please enter your full name.'
  }
  return ''
}

function validateEmail(value) {
  const trimmed = value.trim()
  if (!trimmed) {
    return 'Email address is required.'
  }
  if (!EMAIL_PATTERN.test(trimmed)) {
    return 'Please enter a valid email address.'
  }
  return ''
}

function validatePhone(value, countryCode) {
  const trimmed = value.trim()
  if (!trimmed) {
    return 'Phone number is required.'
  }
  if (!PHONE_ALLOWED_CHARS.test(trimmed)) {
    return 'Please enter digits only for the phone number.'
  }
  const digits = trimmed.replace(/\D/g, '')
  const country = COUNTRY_CODES.find((c) => c.code === countryCode)
  const minDigits = country?.minDigits ?? 7
  const maxDigits = country?.maxDigits ?? 15

  if (digits.length < minDigits || digits.length > maxDigits) {
    if (minDigits === maxDigits) {
      return `Please enter a valid ${minDigits}-digit phone number for ${countryCode}.`
    }
    return `Please enter a valid ${minDigits} to ${maxDigits} digit phone number for ${countryCode}.`
  }
  return ''
}

function validatePassword(value) {
  if (!value) {
    return 'Password is required.'
  }
  if (value.length < 8) {
    return 'Password must be at least 8 characters.'
  }
  return ''
}

function validateConfirmPassword(value, passwordValue) {
  if (!value) {
    return 'Please confirm your password.'
  }
  if (value !== passwordValue) {
    return 'Passwords do not match.'
  }
  return ''
}

function validateTerms(accepted) {
  if (!accepted) {
    return 'You must accept the Terms and Conditions to create an account.'
  }
  return ''
}

function getPasswordStrength(value) {
  if (!value) return null

  const hasLower = /[a-z]/.test(value)
  const hasUpper = /[A-Z]/.test(value)
  const hasDigit = /\d/.test(value)
  const hasSymbol = /[^A-Za-z0-9]/.test(value)
  const criteriaCount = [hasLower, hasUpper, hasDigit, hasSymbol].filter(
    Boolean
  ).length

  if (value.length < 8 || criteriaCount <= 1) {
    return { label: 'Weak', level: 'weak', bars: 1 }
  }
  if (value.length >= 10 && criteriaCount >= 3) {
    return { label: 'Strong', level: 'strong', bars: 3 }
  }
  if (criteriaCount === 4 && value.length >= 8) {
    return { label: 'Strong', level: 'strong', bars: 3 }
  }
  return { label: 'Medium', level: 'medium', bars: 2 }
}

const REGISTER_FEATURES = [
  'Report local issues in seconds',
  'Follow updates from city teams',
  'Participate in transparent civic action',
]

export function RegisterPage() {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [countryCode, setCountryCode] = useState('+91')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [acceptTerms, setAcceptTerms] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [errors, setErrors] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    acceptTerms: '',
  })
  const [authError, setAuthError] = useState('')
  const [infoMessage, setInfoMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const fullNameRef = useRef(null)
  const emailRef = useRef(null)
  const phoneRef = useRef(null)
  const passwordRef = useRef(null)
  const confirmPasswordRef = useRef(null)
  const termsRef = useRef(null)

  const passwordStrength = getPasswordStrength(password)

  function validateField(field, value, overrides = {}) {
    const nextCountryCode = overrides.countryCode ?? countryCode
    const nextPassword = overrides.password ?? password

    switch (field) {
      case 'fullName':
        return validateFullName(value)
      case 'email':
        return validateEmail(value)
      case 'phone':
        return validatePhone(value, nextCountryCode)
      case 'password':
        return validatePassword(value)
      case 'confirmPassword':
        return validateConfirmPassword(value, nextPassword)
      case 'acceptTerms':
        return validateTerms(value)
      default:
        return ''
    }
  }

  function handleFieldBlur(field) {
    const currentValues = {
      fullName,
      email,
      phone,
      password,
      confirmPassword,
      acceptTerms,
    }
    const errorMessage = validateField(field, currentValues[field])
    setErrors((prev) => ({ ...prev, [field]: errorMessage }))
  }

  function handleFieldChange(field, value) {
    setAuthError('')
    setInfoMessage('')

    if (field === 'fullName') {
      setFullName(value)
      if (errors.fullName) {
        setErrors((prev) => ({ ...prev, fullName: validateFullName(value) }))
      }
    } else if (field === 'email') {
      setEmail(value)
      if (errors.email) {
        setErrors((prev) => ({ ...prev, email: validateEmail(value) }))
      }
    } else if (field === 'countryCode') {
      setCountryCode(value)
      if (errors.phone) {
        setErrors((prev) => ({
          ...prev,
          phone: validatePhone(phone, value),
        }))
      }
    } else if (field === 'phone') {
      setPhone(value)
      if (errors.phone) {
        setErrors((prev) => ({
          ...prev,
          phone: validatePhone(value, countryCode),
        }))
      }
    } else if (field === 'password') {
      setPassword(value)
      setErrors((prev) => ({
        ...prev,
        password: prev.password ? validatePassword(value) : '',
        confirmPassword: prev.confirmPassword
          ? validateConfirmPassword(confirmPassword, value)
          : '',
      }))
    } else if (field === 'confirmPassword') {
      setConfirmPassword(value)
      if (errors.confirmPassword) {
        setErrors((prev) => ({
          ...prev,
          confirmPassword: validateConfirmPassword(value, password),
        }))
      }
    } else if (field === 'acceptTerms') {
      setAcceptTerms(value)
      if (errors.acceptTerms) {
        setErrors((prev) => ({
          ...prev,
          acceptTerms: validateTerms(value),
        }))
      }
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (isLoading) return

    setAuthError('')

    const nextErrors = {
      fullName: validateFullName(fullName),
      email: validateEmail(email),
      phone: validatePhone(phone, countryCode),
      password: validatePassword(password),
      confirmPassword: validateConfirmPassword(confirmPassword, password),
      acceptTerms: validateTerms(acceptTerms),
    }

    const hasErrors = Object.values(nextErrors).some(Boolean)
    if (hasErrors) {
      setErrors(nextErrors)
      if (nextErrors.fullName) fullNameRef.current?.focus()
      else if (nextErrors.email) emailRef.current?.focus()
      else if (nextErrors.phone) phoneRef.current?.focus()
      else if (nextErrors.password) passwordRef.current?.focus()
      else if (nextErrors.confirmPassword) confirmPasswordRef.current?.focus()
      else if (nextErrors.acceptTerms) termsRef.current?.focus()
      return
    }

    setErrors({
      fullName: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
      acceptTerms: '',
    })
    setIsLoading(true)

    const formattedPhone = `${countryCode}${phone.replace(/\D/g, '')}`

    try {
      const result = await registerCitizen({
        fullName,
        email,
        phone: formattedPhone,
        password,
      })
      setInfoMessage(result.message || 'Account created. You can now sign in.')
    } catch (error) {
      setAuthError(
        error instanceof Error
          ? error.message
          : 'Unable to create account right now. Please try again.'
      )
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <AuthLayout
      panelLabel="CivicLens citizen registration overview"
      formLabel="Create citizen account"
      eyebrow="CITIZEN PARTICIPATION"
      headlineStart="Your voice."
      headlineAccent="Your community."
      description="Join neighbours and local civic teams working together to surface issues, track progress, and strengthen every neighbourhood."
      features={REGISTER_FEATURES}
      footerText="Empowering citizens to shape better cities."
    >
      <div className="form-heading register-heading">
        <span className="welcome-label">CITIZEN REGISTRATION</span>
        <h2>Create your account</h2>
        <p>Get started with CivicLens today.</p>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <div className="input-group compact-group">
          <label htmlFor="fullName" className="field-label">
            Full name
          </label>
          <div className="input-with-icon">
            <User
              size={17}
              className="input-leading-icon"
              aria-hidden="true"
            />
            <input
              ref={fullNameRef}
              id="fullName"
              name="fullName"
              type="text"
              placeholder="Alex Rivera"
              value={fullName}
              onChange={(e) => handleFieldChange('fullName', e.target.value)}
              onBlur={() => handleFieldBlur('fullName')}
              autoComplete="name"
              aria-required="true"
              aria-invalid={Boolean(errors.fullName)}
              aria-describedby={errors.fullName ? 'fullName-error' : undefined}
              className={errors.fullName ? 'input-error' : ''}
              disabled={isLoading}
            />
          </div>
          {errors.fullName && (
            <p id="fullName-error" className="field-error" role="alert">
              <AlertCircle size={14} aria-hidden="true" />
              <span>{errors.fullName}</span>
            </p>
          )}
        </div>

        <div className="input-group compact-group">
          <label htmlFor="reg-email" className="field-label">
            Email address
          </label>
          <div className="input-with-icon">
            <Mail
              size={17}
              className="input-leading-icon"
              aria-hidden="true"
            />
            <input
              ref={emailRef}
              id="reg-email"
              name="email"
              type="email"
              placeholder="citizen@example.com"
              value={email}
              onChange={(e) => handleFieldChange('email', e.target.value)}
              onBlur={() => handleFieldBlur('email')}
              autoComplete="email"
              aria-required="true"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'reg-email-error' : undefined}
              className={errors.email ? 'input-error' : ''}
              disabled={isLoading}
            />
          </div>
          {errors.email && (
            <p id="reg-email-error" className="field-error" role="alert">
              <AlertCircle size={14} aria-hidden="true" />
              <span>{errors.email}</span>
            </p>
          )}
        </div>

        <div className="input-group compact-group">
          <label htmlFor="phone" className="field-label">
            Phone number
          </label>
          <div className="phone-input-row">
            <select
              id="countryCode"
              name="countryCode"
              aria-label="Country code"
              className="country-code-select"
              value={countryCode}
              onChange={(e) => handleFieldChange('countryCode', e.target.value)}
              onBlur={() => handleFieldBlur('phone')}
              disabled={isLoading}
            >
              {COUNTRY_CODES.map((item) => (
                <option key={item.code} value={item.code}>
                  {item.label}
                </option>
              ))}
            </select>

            <div className="input-with-icon phone-number-wrap">
              <Phone
                size={17}
                className="input-leading-icon"
                aria-hidden="true"
              />
              <input
                ref={phoneRef}
                id="phone"
                name="phone"
                type="tel"
                inputMode="tel"
                placeholder="9876543210"
                value={phone}
                onChange={(e) => handleFieldChange('phone', e.target.value)}
                onBlur={() => handleFieldBlur('phone')}
                autoComplete="tel-national"
                aria-required="true"
                aria-invalid={Boolean(errors.phone)}
                aria-describedby={errors.phone ? 'phone-error' : undefined}
                className={errors.phone ? 'input-error' : ''}
                disabled={isLoading}
              />
            </div>
          </div>
          {errors.phone && (
            <p id="phone-error" className="field-error" role="alert">
              <AlertCircle size={14} aria-hidden="true" />
              <span>{errors.phone}</span>
            </p>
          )}
        </div>

        <div className="input-group compact-group">
          <label htmlFor="reg-password" className="field-label">
            Password
          </label>
          <div className="password-wrapper input-with-icon">
            <Lock
              size={17}
              className="input-leading-icon"
              aria-hidden="true"
            />
            <input
              ref={passwordRef}
              id="reg-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Minimum 8 characters"
              value={password}
              onChange={(e) => handleFieldChange('password', e.target.value)}
              onBlur={() => handleFieldBlur('password')}
              autoComplete="new-password"
              aria-required="true"
              aria-invalid={Boolean(errors.password)}
              aria-describedby={
                [
                  passwordStrength ? 'password-strength' : '',
                  errors.password ? 'reg-password-error' : '',
                ]
                  .filter(Boolean)
                  .join(' ') || undefined
              }
              className={errors.password ? 'input-error' : ''}
              disabled={isLoading}
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              aria-pressed={showPassword}
              disabled={isLoading}
            >
              {showPassword ? (
                <EyeOff size={18} aria-hidden="true" />
              ) : (
                <Eye size={18} aria-hidden="true" />
              )}
            </button>
          </div>

          {passwordStrength && (
            <div
              id="password-strength"
              className={`password-strength strength-${passwordStrength.level}`}
              aria-live="polite"
            >
              <div className="strength-bars" aria-hidden="true">
                {[1, 2, 3].map((segment) => (
                  <span
                    key={segment}
                    className={`strength-bar ${
                      segment <= passwordStrength.bars ? 'filled' : ''
                    }`}
                  />
                ))}
              </div>
              <span className="strength-text">
                Strength: <strong>{passwordStrength.label}</strong>
              </span>
            </div>
          )}

          {errors.password && (
            <p id="reg-password-error" className="field-error" role="alert">
              <AlertCircle size={14} aria-hidden="true" />
              <span>{errors.password}</span>
            </p>
          )}
        </div>

        <div className="input-group compact-group">
          <label htmlFor="confirmPassword" className="field-label">
            Confirm password
          </label>
          <div className="password-wrapper input-with-icon">
            <Lock
              size={17}
              className="input-leading-icon"
              aria-hidden="true"
            />
            <input
              ref={confirmPasswordRef}
              id="confirmPassword"
              name="confirmPassword"
              type={showConfirmPassword ? 'text' : 'password'}
              placeholder="Re-enter your password"
              value={confirmPassword}
              onChange={(e) =>
                handleFieldChange('confirmPassword', e.target.value)
              }
              onBlur={() => handleFieldBlur('confirmPassword')}
              autoComplete="new-password"
              aria-required="true"
              aria-invalid={Boolean(errors.confirmPassword)}
              aria-describedby={
                errors.confirmPassword ? 'confirmPassword-error' : undefined
              }
              className={errors.confirmPassword ? 'input-error' : ''}
              disabled={isLoading}
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowConfirmPassword((prev) => !prev)}
              aria-label={
                showConfirmPassword
                  ? 'Hide confirm password'
                  : 'Show confirm password'
              }
              aria-pressed={showConfirmPassword}
              disabled={isLoading}
            >
              {showConfirmPassword ? (
                <EyeOff size={18} aria-hidden="true" />
              ) : (
                <Eye size={18} aria-hidden="true" />
              )}
            </button>
          </div>
          {errors.confirmPassword && (
            <p id="confirmPassword-error" className="field-error" role="alert">
              <AlertCircle size={14} aria-hidden="true" />
              <span>{errors.confirmPassword}</span>
            </p>
          )}
        </div>

        <div className="terms-group">
          <div className="terms-row">
            <input
              ref={termsRef}
              id="acceptTerms"
              name="acceptTerms"
              type="checkbox"
              checked={acceptTerms}
              onChange={(e) =>
                handleFieldChange('acceptTerms', e.target.checked)
              }
              onBlur={() => handleFieldBlur('acceptTerms')}
              aria-required="true"
              aria-invalid={Boolean(errors.acceptTerms)}
              aria-describedby={
                errors.acceptTerms ? 'acceptTerms-error' : undefined
              }
              disabled={isLoading}
            />
            <span className="terms-copy">
              <label htmlFor="acceptTerms" className="terms-text-label">
                I agree to the CivicLens{' '}
              </label>
              <Link to="/terms" className="terms-link">
                Terms and Conditions
              </Link>{' '}
              and{' '}
              <Link to="/privacy" className="terms-link">
                Privacy Policy
              </Link>
              .
            </span>
          </div>
          {errors.acceptTerms && (
            <p id="acceptTerms-error" className="field-error" role="alert">
              <AlertCircle size={14} aria-hidden="true" />
              <span>{errors.acceptTerms}</span>
            </p>
          )}
        </div>

        {authError && (
          <div className="form-error-banner" role="alert">
            <AlertCircle size={17} aria-hidden="true" />
            <span>{authError}</span>
          </div>
        )}

        {infoMessage && (
          <div className="form-message" role="status">
            {infoMessage}{' '}
            <Link to="/login" className="text-button register-button">
              Sign in
            </Link>
          </div>
        )}

        <button
          type="submit"
          className="login-button"
          disabled={isLoading}
          aria-busy={isLoading}
        >
          {isLoading ? (
            <>
              <Loader2 size={18} className="spin-icon" aria-hidden="true" />
              <span>Creating account...</span>
            </>
          ) : (
            <>
              <span>Create Account</span>
              <ArrowRight size={18} aria-hidden="true" />
            </>
          )}
        </button>
      </form>

      <p className="register-text compact-register-text">
        Already have an account?{' '}
        <Link to="/" className="text-button register-button">
          Sign in
        </Link>
      </p>

      <div className="security-footer compact-security-footer">
        <ShieldCheck size={15} aria-hidden="true" />
        <span>
          Citizen registration only. Official access requires admin approval.
        </span>
      </div>
    </AuthLayout>
  )
}
