import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import AuthPage   from './components/auth/AuthPage'
import PlayLobby  from './components/play-lobby/PlayLobby'
import LiveMatch  from './components/live-match/LiveMatch'
import Analysis   from './components/analysis/Analysis'
import Spectate   from './components/spectate/Spectate'
import Profile    from './components/profile/Profile'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Auth — landing page */}
        <Route path="/"            element={<AuthPage />} />

        {/* Main app routes */}
        <Route path="/play-lobby"  element={<PlayLobby />} />
        <Route path="/live-match"  element={<LiveMatch />} />
        <Route path="/analysis"    element={<Analysis />} />
        <Route path="/spectate"    element={<Spectate />} />
        <Route path="/profile"     element={<Profile />} />

        {/* Catch-all */}
        <Route path="*"            element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
