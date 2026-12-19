import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { apiRequest } from '../../auth'
import './auth.css'

function ActionForm({ kind }) {
  const [params] = useSearchParams()
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [passwordVisible, setPasswordVisible] = useState(false)
  const [confirmPasswordVisible, setConfirmPasswordVisible] = useState(false)
  const token = params.get('token') || ''

  useEffect(() => {
    if (kind !== 'verify') return

    setBusy(true)
    apiRequest('/auth/verify-email', { method: 'POST', body: JSON.stringify({ token }) })
      .then(result => setMessage(result.message))
      .catch(error => setMessage(error.message))
      .finally(() => setBusy(false))
  }, [kind, token])

  async function handleSubmit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)

    if (kind === 'reset' && form.get('password') !== form.get('confirmPassword')) {
      setMessage('Passwords do not match.')
      return
    }
    setBusy(true)
    setMessage('')
    try {
      let result
      if (kind === 'forgot') {
        result = await apiRequest('/auth/forgot-password', {
          method: 'POST',
          body: JSON.stringify({ email: form.get('email') }),
        })
      } else {
        result = await apiRequest('/auth/reset-password', {
          method: 'POST',
          body: JSON.stringify({ token, password: form.get('password') }),
        })
      }
      setMessage(result.message)
    } catch (error) {
      setMessage(error.message)
    } finally {
      setBusy(false)
    }
  }

  const title = kind === 'forgot' ? 'Forgot Password' : kind === 'reset' ? 'Choose a New Password' : 'Verify Email'
  const subtitle = kind === 'forgot'
    ? 'We’ll email you a secure reset link.'
    : kind === 'reset'
      ? 'Reset links expire after one hour.'
      : 'Confirming your email address.'

  return (
    <div className="auth-page">
      <div className="auth-content">
        <div className="auth-brand">
          <img src="/logo.png" alt="ChessEngine" className="auth-logo" />
          <h1 className="auth-title">{title}</h1>
          <p className="auth-subtitle">{subtitle}</p>
        </div>
        <div className="auth-card">
          <div className="auth-card-stripe" />
          <div className="auth-card-body">
            {(kind === 'forgot' || kind === 'reset') && (
              <form className="auth-form" onSubmit={handleSubmit}>
                {kind === 'forgot' ? (
                  <div className="form-field">
                    <label htmlFor="reset-email" className="field-label">Email Address</label>
                    <div className="field-input-wrap">
                      <span className="material-symbols-outlined field-icon">mail</span>
                      <input
                        id="reset-email"
                        name="email"
                        type="email"
                        required
                        className="field-input"
                        autoComplete="email"
                      />
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="form-field">
                      <label htmlFor="new-password" className="field-label">New Password</label>
                      <div className="field-input-wrap">
                        <span className="material-symbols-outlined field-icon">lock</span>
                        <input
                          id="new-password"
                          name="password"
                          type={passwordVisible ? 'text' : 'password'}
                          required
                          minLength={8}
                          className="field-input field-input--with-toggle"
                          autoComplete="new-password"
                        />
                        <button
                          type="button"
                          className="field-toggle"
                          aria-label={passwordVisible ? 'Hide password' : 'Show password'}
                          onClick={() => setPasswordVisible(visible => !visible)}
                        >
                          <span className="material-symbols-outlined">
                            {passwordVisible ? 'visibility_off' : 'visibility'}
                          </span>
                        </button>
                      </div>
                    </div>
                    <div className="form-field">
                      <label htmlFor="confirm-password" className="field-label">Confirm New Password</label>
                      <div className="field-input-wrap">
                        <span className="material-symbols-outlined field-icon">lock</span>
                        <input
                          id="confirm-password"
                          name="confirmPassword"
                          type={confirmPasswordVisible ? 'text' : 'password'}
                          required
                          minLength={8}
                          className="field-input field-input--with-toggle"
                          autoComplete="new-password"
                        />
                        <button
                          type="button"
                          className="field-toggle"
                          aria-label={confirmPasswordVisible ? 'Hide password' : 'Show password'}
                          onClick={() => setConfirmPasswordVisible(visible => !visible)}
                        >
                          <span className="material-symbols-outlined">
                            {confirmPasswordVisible ? 'visibility_off' : 'visibility'}
                          </span>
                        </button>
                      </div>
                    </div>
                  </>
                )}
                <button
                  type="submit"
                  className="form-submit"
                  disabled={busy || (kind === 'reset' && !token)}
                >
                  {busy ? 'Please wait…' : kind === 'forgot' ? 'Send Reset Link' : 'Update Password'}
                </button>
              </form>
            )}
            {kind === 'reset' && !token && (
              <p className="auth-feedback" role="alert">
                This reset link is invalid or expired. Request a new one.
              </p>
            )}
            {message && <p className="auth-feedback" role="status">{message}</p>}
            <br></br>
            <p className="auth-guest-hint">
              <Link className="auth-action-back-link" to="/">Back to Sign In</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export function ForgotPasswordPage() {
  return <ActionForm kind="forgot" />
}

export function ResetPasswordPage() {
  return <ActionForm kind="reset" />
}

export function VerifyEmailPage() {
  return <ActionForm kind="verify" />
}
