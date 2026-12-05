import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import AuthPage   from './components/auth/AuthPage'
import PlayLobby  from './components/play-lobby/PlayLobby'
import LiveMatch  from './components/live-match/LiveMatch'
import Analysis   from './components/analysis/Analysis'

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

        {/* Catch-all */}
        <Route path="*"            element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
