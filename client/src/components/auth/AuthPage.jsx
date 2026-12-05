import './auth.css'
import AuthCard from './AuthCard'

export default function AuthPage() {
  return (
    <div className="auth-page">
      <div className="auth-glow-primary" />
      <div className="auth-glow-secondary" />

      <div className="auth-content">
        <div className="auth-brand">
          <img src="/logo.png" alt="ChessEngine Logo" className="auth-logo" />
          <h1 className="auth-title">ChessEngine</h1>
          <p className="auth-subtitle">
            High-stakes competitive blitz, bullet &amp; rapid chess
          </p>
        </div>

        <AuthCard />
      </div>
    </div>
  )
}
