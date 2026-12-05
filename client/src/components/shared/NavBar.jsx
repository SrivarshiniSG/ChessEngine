import { useNavigate, useLocation } from 'react-router-dom'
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

  return (
    <nav className="nb-navbar">
      <div className="nb-left">
        <span className="nb-brand" onClick={() => navigate('/play-lobby')}>
          ChessEngine
        </span>
      </div>

      <div className="nb-center">
        {NAV_LINKS.map(({ label, path }) => (
          <button
            key={path}
            type="button"
            className={`nb-link${pathname === path ? ' nb-link--active' : ''}`}
            onClick={() => navigate(path)}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="nb-right">
        <button type="button" className="nb-icon-btn" aria-label="Notifications">
          <span className="material-symbols-outlined">notifications</span>
        </button>
        <span className="nb-guest-label">GUEST</span>
        <button type="button" className="nb-avatar-btn" aria-label="Profile">
          <span className="material-symbols-outlined">account_circle</span>
        </button>
      </div>
    </nav>
  )
}
