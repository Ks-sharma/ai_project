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
import { loginUser, verifyLoginOtp } from '../services/authService'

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

function validateEmployeeId(value) {
  return value.trim() ? '' : 'Employee ID is required.'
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
  const [employeeId, setEmployeeId] = useState('')
  const [password, setPassword] = useState('')
  const [otp, setOtp] = useState('')
  const [otpChallenge, setOtpChallenge] = useState(null)
  const [errors, setErrors] = useState({ email: '', employeeId: '', password: '' })
  const [authError, setAuthError] = useState('')
  const [infoMessage, setInfoMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const emailInputRef = useRef(null)
  const employeeIdInputRef = useRef(null)
  const passwordInputRef = useRef(null)

  function handleRoleChange(nextRole) {
    if (isLoading || otpChallenge || nextRole === role) return
    setRole(nextRole)
    setAuthError('')
    setInfoMessage('')
    setErrors({ email: '', employeeId: '', password: '' })
  }

  function handleEmailChange(event) {
    const nextEmail = event.target.value
    setEmail(nextEmail)
    setAuthError('')
    if (errors.email) {
      setErrors((prev) => ({ ...prev, email: validateEmail(nextEmail) }))
    }
  }

  function handleEmployeeIdChange(event) {
    const nextId = event.target.value
    setEmployeeId(nextId)
    setAuthError('')
    if (errors.employeeId) {
      setErrors((prev) => ({ ...prev, employeeId: validateEmployeeId(nextId) }))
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

    if (otpChallenge) {
      if (!/^\d{6}$/.test(otp)) {
        setAuthError('Enter the six-digit code from your email.')
        return
      }
      setIsLoading(true)
      try {
        const result = await verifyLoginOtp({ challengeId: otpChallenge.challenge_id, otp })
        finishLogin(result, 'citizen')
      } catch (error) {
        setAuthError(error instanceof Error ? error.message : 'Unable to verify the code.')
      } finally {
        setIsLoading(false)
      }
      return
    }

    const emailError = role === 'citizen' ? validateEmail(email) : ''
    const employeeIdError = role === 'government' ? validateEmployeeId(employeeId) : ''
    const passwordError = validatePassword(password)

    if (emailError || employeeIdError || passwordError) {
      setErrors({ email: emailError, employeeId: employeeIdError, password: passwordError })
      if (emailError) {
        emailInputRef.current?.focus()
      } else if (employeeIdError) {
        employeeIdInputRef.current?.focus()
      } else if (passwordError) {
        passwordInputRef.current?.focus()
      }
      return
    }

    setErrors({ email: '', employeeId: '', password: '' })
    setIsLoading(true)

    try {
      const result = await loginUser({
        email,
        employeeId,
        password,
        requestedRole: role,
      })
      if (result.status === 'otp_required') {
        setOtpChallenge(result)
        setInfoMessage(`A verification code was sent to ${email}. It expires in ${Math.ceil(result.expires_in / 60)} minutes.`)
      } else if (result.status === 'authenticated') {
        finishLogin(result, role)
      }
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

  function finishLogin(result, accountRole) {
    const roleName = result.user_type === 'citizen' ? 'citizen' : accountRole
    sessionStorage.setItem(
      'civiclens_session',
      JSON.stringify({
        role: roleName,
        user: result.user,
        access_token: result.access_token,
        token_type: result.token_type,
        expires_in: result.expires_in,
        refresh_token: result.refresh_token,
      })
    )
    navigate(roleName === 'government' ? '/government/dashboard' : '/dashboard')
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
            disabled={isLoading || Boolean(otpChallenge)}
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
            disabled={isLoading || Boolean(otpChallenge)}
          >
            <Building2 size={18} aria-hidden="true" />
            <span>Government Official</span>
          </button>
        </div>

        {!otpChallenge ? (
          <div className="input-group">
            <label htmlFor={role === 'citizen' ? 'email' : 'employee-id'} className="field-label">
              {role === 'citizen' ? 'Email address' : 'Employee ID'}
            </label>
            {role === 'citizen' ? (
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
            ) : (
              <input
                ref={employeeIdInputRef}
                id="employee-id"
                name="employee_id"
                type="text"
                placeholder="Enter your employee ID"
                value={employeeId}
                onChange={handleEmployeeIdChange}
                autoComplete="username"
                aria-required="true"
                aria-invalid={Boolean(errors.employeeId)}
                aria-describedby={errors.employeeId ? 'employee-id-error' : undefined}
                className={errors.employeeId ? 'input-error' : ''}
                disabled={isLoading}
              />
            )}
            {errors.email && (
              <p id="email-error" className="field-error" role="alert">
                <AlertCircle size={14} aria-hidden="true" />
                <span>{errors.email}</span>
              </p>
            )}
            {errors.employeeId && (
              <p id="employee-id-error" className="field-error" role="alert">
                <AlertCircle size={14} aria-hidden="true" />
                <span>{errors.employeeId}</span>
              </p>
            )}
          </div>
        ) : (
          <div className="input-group">
            <label htmlFor="login-otp" className="field-label">Email verification code</label>
            <input
              id="login-otp"
              name="otp"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              placeholder="Enter 6-digit code"
              value={otp}
              onChange={(event) => { setOtp(event.target.value.replace(/\D/g, '').slice(0, 6)); setAuthError('') }}
              aria-required="true"
              disabled={isLoading}
            />
          </div>
        )}

        {!otpChallenge && <div className="input-group">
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
        </div>}

        {!otpChallenge && role === 'government' && (
          <div
            className="authorization-notice"
            role="note"
            aria-label="Government account authorization notice"
          >
            <ShieldCheck size={18} aria-hidden="true" />
            <div>
              <strong>Government account</strong>
              <p>Sign in with the employee ID and password provided by your administrator. No email or OTP is used.</p>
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
              <span>{otpChallenge ? 'Verify code' : role === 'government' ? 'Sign in as Official' : 'Sign in'}</span>
              <ArrowRight size={18} aria-hidden="true" />
            </>
          )}
        </button>

        {infoMessage && (
          <div className="form-message" role="status">
            {infoMessage}
          </div>
        )}
        {otpChallenge && (
          <button
            type="button"
            className="text-button"
            onClick={() => {
              setOtpChallenge(null)
              setOtp('')
              setInfoMessage('')
              setAuthError('')
            }}
            disabled={isLoading}
          >
            Back to sign in
          </button>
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

      <div className="security-footer">
        <ShieldCheck size={15} aria-hidden="true" />
        <span>Secure access to your CivicLens account</span>
      </div>
    </AuthLayout>
  )
}
