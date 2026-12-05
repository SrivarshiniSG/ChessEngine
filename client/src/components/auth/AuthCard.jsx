import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import SignInForm from './SignInForm'
import SignUpForm from './SignUpForm'
import GoogleIcon from './GoogleIcon'

export default function AuthCard() {
  const [tab, setTab]           = useState('signin')
  const [feedback, setFeedback] = useState(null)
  const navigate                = useNavigate()

  function handleGoogleOAuth() {
    setFeedback('Redirecting to Google...')
    // In production this would kick off the OAuth flow.
    // For now, simulate success after a short delay.
    setTimeout(() => navigate('/play-lobby'), 1000)
  }

  function handleGuest() {
    setFeedback('Guest session initialized. Loading lobby...')
    setTimeout(() => navigate('/play-lobby'), 800)
  }

  // Called by SignInForm / SignUpForm on successful submit
  function handleAuthSuccess() {
    navigate('/play-lobby')
  }

  return (
    <div className="auth-card">
      <div className="auth-card-stripe" />

      <div className="auth-card-body">
        {/* Tab switcher */}
        <div className="auth-tabs" role="tablist">
          <button
            role="tab"
            type="button"
            aria-selected={tab === 'signin'}
            className={`auth-tab${tab === 'signin' ? ' auth-tab--active' : ''}`}
            onClick={() => { setTab('signin'); setFeedback(null) }}
          >
            Sign In
          </button>
          <button
            role="tab"
            type="button"
            aria-selected={tab === 'signup'}
            className={`auth-tab${tab === 'signup' ? ' auth-tab--active' : ''}`}
            onClick={() => { setTab('signup'); setFeedback(null) }}
          >
            Sign Up
          </button>
        </div>

        {/* Google OAuth */}
        <button type="button" className="auth-google-btn" onClick={handleGoogleOAuth}>
          <GoogleIcon className="auth-google-icon" />
          <span>Continue with Google</span>
        </button>

        <div className="auth-divider">
          <div className="auth-divider-line" />
          <span className="auth-divider-label">Or with email</span>
          <div className="auth-divider-line" />
        </div>

        {/* Auth form */}
        {tab === 'signin'
          ? <SignInForm  onFeedback={setFeedback} onSuccess={handleAuthSuccess} />
          : <SignUpForm  onFeedback={setFeedback} onSuccess={handleAuthSuccess} />
        }

        {/* Inline feedback */}
        {feedback && (
          <div className="auth-feedback">
            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>verified_user</span>
            <span>{feedback}</span>
          </div>
        )}

        {/* Instant Access divider */}
        <div className="auth-divider">
          <div className="auth-divider-line" />
          <span className="auth-divider-label">Instant Access</span>
          <div className="auth-divider-line" />
        </div>

        {/* Guest mode */}
        <button type="button" className="auth-guest-btn" onClick={handleGuest}>
          <span className="material-symbols-outlined auth-guest-icon">bolt</span>
          <span>Play as Guest</span>
        </button>
        <p className="auth-guest-hint">
          Jump straight into Bullet, Blitz, or Rapid games without an account
        </p>
      </div>
    </div>
  )
}
