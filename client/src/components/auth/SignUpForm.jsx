import { useState } from 'react'
import { apiRequest, saveSession } from '../../auth'

export default function SignUpForm({ onFeedback, onSuccess }) {
  const [pwdVisible, setPwdVisible] = useState(false)
  const [busy, setBusy] = useState(false)

  function handleSubmit(e) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    setBusy(true)
    onFeedback('Creating your account…')
    apiRequest('/auth/signup', { method: 'POST', body: JSON.stringify({ username: form.get('username'), email: form.get('email'), password: form.get('password') }) })
      .then(result => {
        if (result.token) {
          saveSession(result)
          onFeedback('Account created. Entering the arena…')
          onSuccess()
          return
        }

        onFeedback(result.message || 'Check your email to verify your account before signing in.')
      })
      .catch(error => onFeedback(error.message))
      .finally(() => setBusy(false))
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      {/* Player Handle */}
      <div className="form-field">
        <label htmlFor="signup-handle" className="field-label">
          Player Handle
        </label>
        <div className="field-input-wrap">
          <span className="material-symbols-outlined field-icon">person</span>
          <input
            id="signup-handle"
            name="username"
            required
            minLength={3}
            maxLength={24}
            type="text"
            placeholder="GM_Magnus99"
            className="field-input"
          />
        </div>
      </div>

      {/* Email */}
      <div className="form-field">
        <label htmlFor="signup-email" className="field-label">
          Email Address
        </label>
        <div className="field-input-wrap">
          <span className="material-symbols-outlined field-icon">mail</span>
          <input
            id="signup-email"
            name="email"
            type="email"
            placeholder="player@grandmaster.arena"
            required
            className="field-input"
          />
        </div>
      </div>

      {/* Password */}
      <div className="form-field">
        <div className="field-header">
          <label htmlFor="signup-password" className="field-label">
            Password
          </label>
          <span className="field-hint">Min 8 characters</span>
        </div>
        <div className="field-input-wrap">
          <span className="material-symbols-outlined field-icon">lock</span>
          <input
            id="signup-password"
            name="password"
            type={pwdVisible ? 'text' : 'password'}
            placeholder="••••••••••••"
            required
            minLength={8}
            className="field-input field-input--with-toggle"
          />
          <button
            type="button"
            aria-label="Toggle password visibility"
            className="field-toggle"
            onClick={() => setPwdVisible(v => !v)}
          >
            <span className="material-symbols-outlined" style={{ fontSize: 20 }}>
              {pwdVisible ? 'visibility_off' : 'visibility'}
            </span>
          </button>
        </div>
      </div>

      {/* Terms */}
      <p className="form-terms">
        By signing up, you agree to the{' '}
        <a href="#" className="link-primary">Terms of Service</a>
        {' '}&amp;{' '}
        <a href="#" className="link-secondary">Fair Play Policy</a>.
      </p>

      <button type="submit" className="form-submit" disabled={busy}>
        <span className="material-symbols-outlined" style={{ fontSize: 20 }}>person_add</span>
        <span>Create Account</span>
        <span className="material-symbols-outlined" style={{ fontSize: 18 }}>arrow_forward</span>
      </button>
    </form>
  )
}
