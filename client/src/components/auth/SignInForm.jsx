import { useState } from 'react'

export default function SignInForm({ onFeedback }) {
  const [pwdVisible, setPwdVisible] = useState(false)

  function handleSubmit(e) {
    e.preventDefault()
    onFeedback('JWT token issued. Connecting to matchmaking...')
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
          <button type="button" className="form-forgot">Forgot?</button>
        </div>
        <div className="field-input-wrap">
          <span className="material-symbols-outlined field-icon">lock</span>
          <input
            id="signin-password"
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

      <button type="submit" className="form-submit">
        <span>Sign In to Arena</span>
        <span className="material-symbols-outlined" style={{ fontSize: 20 }}>arrow_forward</span>
      </button>
    </form>
  )
}
