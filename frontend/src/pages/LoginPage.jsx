import { useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import {
  Eye,
  EyeOff,
  ShieldCheck,
  ArrowRight,
  Building2,
  Users,
  AlertCircle,
  Loader2,
} from 'lucide-react'
import { AuthLayout } from '../components/AuthLayout'
import { loginUser } from '../services/authService'
import {
  enterDevCitizenPreview,
  enterDevGovernmentPreview,
} from '../utils/devPreview'

const EMAIL_PATTERN = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/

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

function validatePassword(value) {
  if (!value) {
    return 'Password is required.'
  }
  return ''
}

const LOGIN_FEATURES = [
  'Report civic issues easily',
  'Track progress transparently',
  'Build better communities',
]

export function LoginPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const initialRole =
    searchParams.get('role') === 'government' ? 'government' : 'citizen'
  const [role, setRole] = useState(initialRole)
  const [showPassword, setShowPassword] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({ email: '', password: '' })
  const [authError, setAuthError] = useState('')
  const [infoMessage, setInfoMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const emailInputRef = useRef(null)
  const passwordInputRef = useRef(null)

  function handleRoleChange(nextRole) {
    if (isLoading || nextRole === role) return
    setRole(nextRole)
    setAuthError('')
    setInfoMessage('')
  }

  function handleEmailChange(event) {
    const nextEmail = event.target.value
    setEmail(nextEmail)
    setAuthError('')
    if (errors.email) {
      setErrors((prev) => ({ ...prev, email: validateEmail(nextEmail) }))
    }
  }

  function handlePasswordChange(event) {
    const nextPassword = event.target.value
    setPassword(nextPassword)
    setAuthError('')
    if (errors.password) {
      setErrors((prev) => ({
        ...prev,
        password: validatePassword(nextPassword),
      }))
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (isLoading) return

    setAuthError('')
    setInfoMessage('')

    const emailError = validateEmail(email)
    const passwordError = validatePassword(password)

    if (emailError || passwordError) {
      setErrors({ email: emailError, password: passwordError })
      if (emailError) {
        emailInputRef.current?.focus()
      } else if (passwordError) {
        passwordInputRef.current?.focus()
      }
      return
    }

    setErrors({ email: '', password: '' })
    setIsLoading(true)

    try {
      await loginUser({
        email,
        password,
        requestedRole: role,
      })
      // Navigation or session handling will be wired here once the backend auth response schema is finalized.
    } catch (error) {
      setAuthError(
        error instanceof Error
          ? error.message
          : 'Unable to sign in right now. Please try again.'
      )
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <AuthLayout
      panelLabel="CivicLens overview"
      formLabel="Sign in"
      eyebrow="SMARTER CIVIC ENGAGEMENT"
      headlineStart="See issues."
      headlineAccent="Drive change."
      description="A connected platform bringing citizens and government together to build better communities."
      features={LOGIN_FEATURES}
      footerText="Making every neighbourhood better."
    >
      <div className="form-heading">
        <span className="welcome-label">WELCOME TO CIVICLENS</span>
        <h2>Welcome back</h2>
        <p>Sign in to continue to your account.</p>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <span id="role-selector-label" className="field-label">
          I am signing in as
        </span>

        <div
          className="role-selector"
          role="group"
          aria-labelledby="role-selector-label"
        >
          <button
            type="button"
            className={`role-option ${role === 'citizen' ? 'active' : ''}`}
            onClick={() => handleRoleChange('citizen')}
            aria-pressed={role === 'citizen'}
            disabled={isLoading}
          >
            <Users size={18} aria-hidden="true" />
            <span>Citizen</span>
          </button>

          <button
            type="button"
            className={`role-option ${
              role === 'government' ? 'active government-active' : ''
            }`}
            onClick={() => handleRoleChange('government')}
            aria-pressed={role === 'government'}
            disabled={isLoading}
          >
            <Building2 size={18} aria-hidden="true" />
            <span>Government Official</span>
          </button>
        </div>

        <div className="input-group">
          <label htmlFor="email" className="field-label">
            Email address
          </label>
          <input
            ref={emailInputRef}
            id="email"
            name="email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={handleEmailChange}
            autoComplete="email"
            aria-required="true"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'email-error' : undefined}
            className={errors.email ? 'input-error' : ''}
            disabled={isLoading}
          />
          {errors.email && (
            <p id="email-error" className="field-error" role="alert">
              <AlertCircle size={14} aria-hidden="true" />
              <span>{errors.email}</span>
            </p>
          )}
        </div>

        <div className="input-group">
          <div className="password-label">
            <label htmlFor="password" className="field-label">
              Password
            </label>
            <button
              type="button"
              className="text-button"
              onClick={() => {
                setAuthError('')
                setInfoMessage(
                  'Password recovery will be available after backend integration.'
                )
              }}
              disabled={isLoading}
            >
              Forgot password?
            </button>
          </div>

          <div className="password-wrapper">
            <input
              ref={passwordInputRef}
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your password"
              value={password}
              onChange={handlePasswordChange}
              autoComplete="current-password"
              aria-required="true"
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? 'password-error' : undefined}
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
          {errors.password && (
            <p id="password-error" className="field-error" role="alert">
              <AlertCircle size={14} aria-hidden="true" />
              <span>{errors.password}</span>
            </p>
          )}
        </div>

        {role === 'government' && (
          <div
            className="authorization-notice"
            role="note"
            aria-label="Government account authorization notice"
          >
            <ShieldCheck size={18} aria-hidden="true" />
            <div>
              <strong>Administrator Approval Required</strong>
              <p>
                Official accounts must be approved by a CivicLens administrator
                before access is granted.
              </p>
            </div>
          </div>
        )}

        {authError && (
          <div className="form-error-banner" role="alert">
            <AlertCircle size={17} aria-hidden="true" />
            <span>{authError}</span>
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
              <span>Signing in...</span>
            </>
          ) : (
            <>
              <span>
                {role === 'government' ? 'Sign in as Official' : 'Sign in'}
              </span>
              <ArrowRight size={18} aria-hidden="true" />
            </>
          )}
        </button>

        {infoMessage && (
          <div className="form-message" role="status">
            {infoMessage}
          </div>
        )}
      </form>

      {role === 'citizen' ? (
        <p className="register-text">
          Don&apos;t have an account?{' '}
          <Link to="/register" className="text-button register-button">
            Create an account
          </Link>
        </p>
      ) : (
        <p className="register-text official-text">
          Need official access? Contact your CivicLens administrator.
        </p>
      )}

      {import.meta.env.DEV && (
        <div
          className="dev-preview-box"
          role="region"
          aria-label="Development preview"
        >
          <div className="dev-preview-header">
            <span className="dev-preview-badge">DEV PREVIEW</span>
            <span>Demo mode (disabled in production)</span>
          </div>
          {role === 'citizen' ? (
            <button
              type="button"
              className="dev-preview-btn"
              onClick={() => {
                enterDevCitizenPreview()
                navigate('/dashboard')
              }}
              disabled={isLoading}
            >
              <span>Preview Citizen Dashboard</span>
              <ArrowRight size={15} aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              className="dev-preview-btn"
              onClick={() => {
                enterDevGovernmentPreview()
                navigate('/government/dashboard')
              }}
              disabled={isLoading}
            >
              <span>Preview Government Dashboard</span>
              <ArrowRight size={15} aria-hidden="true" />
            </button>
          )}
        </div>
      )}

      <div className="security-footer">
        <ShieldCheck size={15} aria-hidden="true" />
        <span>Secure access to your CivicLens account</span>
      </div>
    </AuthLayout>
  )
}
