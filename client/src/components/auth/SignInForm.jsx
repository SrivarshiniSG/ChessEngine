import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiRequest, saveSession } from '../../auth'

export default function SignInForm({ onFeedback, onSuccess }) {
  const [pwdVisible, setPwdVisible] = useState(false)
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()

  function handleSubmit(e) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    setBusy(true)
    onFeedback('Signing in…')
    apiRequest('/auth/signin', { method: 'POST', body: JSON.stringify({ email: form.get('email'), password: form.get('password') }) })
      .then(session => { saveSession(session); onFeedback('Signed in. Loading the arena…'); onSuccess() })
      .catch(error => onFeedback(error.message))
      .finally(() => setBusy(false))
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      {/* Email */}
      <div className="form-field">
        <label htmlFor="signin-email" className="field-label">
          Email Address
        </label>
        <div className="field-input-wrap">
          <span className="material-symbols-outlined field-icon">mail</span>
          <input
            id="signin-email"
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
          <label htmlFor="signin-password" className="field-label">
            Password
          </label>
          <button
            type="button"
            className="form-forgot"
            onClick={() => navigate('/forgot-password')}
          >
            Forgot?
          </button>
        </div>
        <div className="field-input-wrap">
          <span className="material-symbols-outlined field-icon">lock</span>
          <input
            id="signin-password"
            name="password"
            type={pwdVisible ? 'text' : 'password'}
            placeholder="••••••••••••"
            required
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

      <button type="submit" className="form-submit" disabled={busy}>
        <span>Sign In to Arena</span>
        <span className="material-symbols-outlined" style={{ fontSize: 20 }}>arrow_forward</span>
      </button>
    </form>
  )
}
