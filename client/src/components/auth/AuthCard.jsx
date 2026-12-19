import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useGoogleLogin } from '@react-oauth/google'
import SignInForm from './SignInForm'
import SignUpForm from './SignUpForm'
import GoogleIcon from './GoogleIcon'
import { apiRequest, saveSession } from '../../auth'

export default function AuthCard() {
  const [tab, setTab]           = useState('signin')
  const [feedback, setFeedback] = useState(null)
  const navigate                = useNavigate()

  async function finishGoogleSignIn(accessToken) {
    try {
      const session = await apiRequest('/auth/google', {
        method: 'POST',
        body: JSON.stringify({ accessToken }),
      })
      saveSession(session)
      handleAuthSuccess()
    } catch (error) {
      setFeedback(error.message)
    }
  }

  const startGoogleSignIn = useGoogleLogin({
    onSuccess: response => finishGoogleSignIn(response.access_token),
    onError: () => setFeedback('Google sign-in failed. Please try again.'),
  })

  function handleGuest() {
    setFeedback('Create an account or sign in to enter the arena.')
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
        <button
          type="button"
          className="auth-google-btn"
          onClick={() => {
            if (!import.meta.env.VITE_GOOGLE_CLIENT_ID) {
              setFeedback('Google sign-in is temporarily unavailable. Please use email and password.')
              return
            }
            startGoogleSignIn()
          }}
        >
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
