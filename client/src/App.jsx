import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import AuthPage   from './components/auth/AuthPage'
import PlayLobby  from './components/play-lobby/PlayLobby'
import LiveMatch  from './components/live-match/LiveMatch'
import Analysis   from './components/analysis/Analysis'
import Spectate   from './components/spectate/Spectate'
import Profile    from './components/profile/Profile'
import ProtectedRoute from './components/auth/ProtectedRoute'
import { ForgotPasswordPage, ResetPasswordPage, VerifyEmailPage } from './components/auth/AuthActionPage'

function Protected({ children }) {
  return <ProtectedRoute>{children}</ProtectedRoute>
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Auth — landing page */}
        <Route path="/"            element={<AuthPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/verify-email" element={<VerifyEmailPage />} />

        {/* Main app routes */}
        <Route path="/play-lobby"  element={<Protected><PlayLobby /></Protected>} />
        <Route path="/live-match"  element={<Protected><LiveMatch /></Protected>} />
        <Route path="/analysis"    element={<Protected><Analysis /></Protected>} />
        <Route path="/spectate"    element={<Protected><Spectate /></Protected>} />
        <Route path="/profile/:username" element={<Profile />} />
        <Route path="/profile"     element={<Protected><Profile /></Protected>} />
        <Route path="/:username"   element={<Profile />} />

        {/* Catch-all */}
        <Route path="*"            element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
