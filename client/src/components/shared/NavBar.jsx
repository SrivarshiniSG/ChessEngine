import { useEffect, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { apiRequest, clearSession, TOKEN_KEY, USERNAME_KEY } from '../../auth'
import './navbar.css'

const NAV_LINKS = [
  { label: 'Play Lobby', path: '/play-lobby' },
  { label: 'Live Match', path: '/live-match' },
  { label: 'Spectate',   path: '/spectate'   },
  { label: 'Analysis',   path: '/analysis'   },
  { label: 'Profile',    path: '/profile'    },
]

export default function NavBar() {
  const navigate = useNavigate()
  const { pathname } = useLocation()

  const username = localStorage.getItem(USERNAME_KEY) || 'Player'
  const [avatarUrl, setAvatarUrl] = useState('https://placehold.co/80x80?text=Chess')
  const currentPage = NAV_LINKS.find(link => link.path === pathname)?.label || 'ChessEngine'

  useEffect(() => {
    function loadAvatar() {
      const token = localStorage.getItem(TOKEN_KEY)
      if (!token) {
        setAvatarUrl('https://placehold.co/80x80?text=Chess')
        return
      }

      apiRequest('/auth/me', { token })
        .then(({ player }) => setAvatarUrl(player.avatar || 'https://placehold.co/80x80?text=Chess'))
        .catch(() => setAvatarUrl('https://placehold.co/80x80?text=Chess'))
    }

    loadAvatar()
  }, [])

  return (
    <>
      <nav className="nb-navbar">
        {/* Desktop: Left brand */}
        <div className="nb-left">
          <span className="nb-brand" onClick={() => navigate('/play-lobby')}>
            <img src="/logo.png" alt="ChessEngine" className="nb-logo" />
            ChessEngine
          </span>
        </div>

        {/* Mobile: Page title */}
        <div className="nb-mobile-title">
          <img src="/logo.png" alt="ChessEngine" className="nb-mobile-logo" />
          <div className="nb-mobile-text">
            <span className="nb-mobile-page">{currentPage}</span>
            <span className="nb-mobile-brand">CHESSENGINE</span>
          </div>
        </div>

        {/* Desktop: Center nav links */}
        <div className="nb-center">
          {NAV_LINKS.map(({ label, path }) => (
            <button
              key={path}
              type="button"
              className={`nb-link${pathname === path ? ' nb-link--active' : ''}`}
              onClick={() => navigate(path)}
              data-path={path.replace('/', '')}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Right: Notifications & Avatar */}
        <div className="nb-right">
          <button type="button" className="nb-icon-btn" aria-label="Notifications">
            <span className="material-symbols-outlined">notifications</span>
          </button>
          <span className="nb-guest-label">Hi, {username} &nbsp;</span>
          <button type="button" className="nb-avatar-btn" aria-label="Profile" onClick={() => navigate(`/${encodeURIComponent(username)}`)}>
            <img src={avatarUrl} alt="Profile" className="nb-avatar-img" />
          </button>
          <button type="button" className="nb-link" onClick={() => { clearSession(); navigate('/', { replace: true }) }}>Sign out</button>
        </div>
      </nav>

      {/* Mobile: Bottom navigation */}
      <nav className="nb-center nb-bottom-nav">
        {NAV_LINKS.map(({ label, path }) => (
          <button
            key={path}
            type="button"
            className={`nb-link${pathname === path ? ' nb-link--active' : ''}`}
            onClick={() => navigate(path)}
            data-path={path.replace('/', '')}
          >
            {label}
          </button>
        ))}
      </nav>
    </>
  )
}
