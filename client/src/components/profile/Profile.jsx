import { useEffect, useState } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import NavBar from '../shared/NavBar'
import { apiRequest, TOKEN_KEY, USERNAME_KEY } from '../../auth'
import './profile.css'

const EMPTY_CHART = {
  points: [{ x: 0, y: 145 }, { x: 600, y: 145 }],
  elo: '—', delta: 'No rated games yet', peak: 'PEAK: —',
}

export default function Profile() {
  const { username: routeUsername } = useParams()
  const username = routeUsername || localStorage.getItem(USERNAME_KEY)
  const token = localStorage.getItem(TOKEN_KEY)
  const isEditAllowed = Boolean(token && localStorage.getItem(USERNAME_KEY) === username)
  const [player, setPlayer] = useState(null)
  const [matchHistory, setMatchHistory] = useState([])
  const [profileError, setProfileError] = useState('')
  const [editing, setEditing] = useState(false)
  const [nameDraft, setNameDraft] = useState('')
  const [avatarDraft, setAvatarDraft] = useState('')
  const [format, setFormat] = useState('blitz')
  const [historyFilter, setHistoryFilter] = useState('all')

  useEffect(() => {
    if (!username) return
    apiRequest(`/players/${encodeURIComponent(username)}`)
      .then(({ player: result }) => {
        setPlayer(result)
        setNameDraft(result.name || result.username)
        setAvatarDraft(result.avatar || '')
      })
      .catch(error => setProfileError(error.message))
    apiRequest(`/players/${encodeURIComponent(username)}/games`)
      .then(({ games }) => setMatchHistory(games.map(game => {
        const [minutes = '0'] = String(game.timeControl || '0+0').split('+')
        const totalSeconds = Number(minutes) * 60
        const timeType = totalSeconds < 180 ? 'Bullet' : totalSeconds < 600 ? 'Blitz' : totalSeconds < 1800 ? 'Rapid' : 'Classical'
        return { ...game, timeFormat: game.timeControl, timeType, rating: '—', accuracy: game.accuracy == null ? '—' : `${game.accuracy}%` }
      })))
      .catch(() => setMatchHistory([]))
  }, [username])

  async function saveProfile(event) {
    event.preventDefault()
    try {
      const { player: updated } = await apiRequest(`/players/${encodeURIComponent(username)}`, {
        method: 'PATCH', token, body: JSON.stringify({ name: nameDraft, avatar: avatarDraft }),
      })
      setPlayer(current => ({ ...current, ...updated }))
      setEditing(false)
      setProfileError('')
    } catch (error) { setProfileError(error.message) }
  }

  if (!username) return <Navigate to="/" replace />

  const ratingFor = key => player?.ratings?.[key] || { rating: 1200, games: 0, wins: 0, losses: 0, draws: 0, peak: 1200 }
  const formatTabs = ['bullet', 'blitz', 'rapid', 'classical'].map(key => ({
    key, label: key[0].toUpperCase() + key.slice(1), rating: ratingFor(key).rating,
    delta: `${ratingFor(key).games} games`,
  }))
  const chart = EMPTY_CHART
  const pathData = `M${chart.points.map(p => `${p.x},${p.y}`).join(' L')} L600,160 L0,160 Z`
  const lineData = `M${chart.points.map(p => `${p.x},${p.y}`).join(' L')}`
  const lastPoint = chart.points[chart.points.length - 1]
  const totalGames = player?.totalGamesPlayed || 0
  const profileAvatar = player?.avatar || 'https://placehold.co/80x80?text=Chess'
  const wins = player?.wins || 0
  const losses = player?.losses || 0
  const draws = player?.draws || 0
  const winRate = totalGames ? ((wins / totalGames) * 100).toFixed(1) : '0.0'

  const getTimeIcon = (timeType) => {
    switch (timeType) {
      case 'Bullet':
        return 'bolt'
      case 'Blitz':
        return 'local_fire_department'
      case 'Rapid':
        return 'timer'
      case 'Classical':
        return 'hourglass_top'
      default:
        return 'schedule'
    }
  }

  return (
    <div className="profile-page">
      <NavBar />
      <main className="profile-main">

        {/* Profile Header Section */}
        <section className="profile-header-section">
          <div className="profile-header-card">
            {/* Background gradients */}
            <div className="profile-header-blur-top"></div>
            <div className="profile-header-blur-bottom"></div>

            {/* Content */}
            <div className="profile-header-content">
              {/* Left: Avatar & Info */}
              <div className="profile-header-left">
                <div className="profile-avatar-container">
                  <img
                    src={profileAvatar}
                    alt={`${player?.name || username} avatar`}
                    className="profile-avatar"
                  />
                  <span className="profile-avatar-badge">ONLINE</span>
                </div>

                <div className="profile-info">
                  <div className="profile-name-row">
                    {player?.title && <span className="profile-title-badge im">{player.title}</span>}
                    <h1 className="profile-username">{player?.name || player?.username || username}</h1>
                  </div>
                  <p className="profile-meta">Username: {player?.username || username}</p>
                  <div className="profile-badges">
                    <span className="profile-badge">
                      <span className="material-symbols-outlined">schedule</span>
                      Member since {player?.createdAt ? new Date(player.createdAt).toLocaleDateString(undefined, { month: 'long', year: 'numeric' }) : '…'}
                    </span>
                  </div>
                </div>
              </div>

              {isEditAllowed && <button type="button" className="form-submit" onClick={() => setEditing(value => !value)}>{editing ? 'Cancel edit' : 'Edit profile'}</button>}

              {/* Right: Stats Cards */}
              <div className="profile-stats-cards">
                <div className="stat-card">
                  <span className="stat-label">Current Rating</span>
                  <div className="stat-value-row">
                    <span className="stat-value">{ratingFor(format).rating}</span>
                    <span className="stat-unit">ELO</span>
                  </div>
                  <span className="stat-change">Peak {ratingFor(format).peak}</span>
                </div>

                <div className="stat-card">
                  <span className="stat-label">Win Percentage</span>
                  <div className="stat-value-row">
                    <span className="stat-value">{winRate}%</span>
                    <svg className="stat-circle-chart" viewBox="0 0 36 36">
                      <circle cx="18" cy="18" r="15" fill="none" stroke="currentColor" strokeOpacity="0.15" strokeWidth="3"></circle>
                      <circle cx="18" cy="18" r="15" fill="none" stroke="currentColor" strokeDasharray="94.2" strokeDashoffset={94.2 - (94.2 * Number(winRate) / 100)} strokeLinecap="round" strokeWidth="3"></circle>
                    </svg>
                  </div>
                  <span className="stat-footnote">{wins}W / {losses}L / {draws}D</span>
                </div>

                <div className="stat-card">
                  <span className="stat-label">Avg Accuracy</span>
                  <div className="stat-value-row">
                    <span className="stat-value secondary">{player?.averageAccuracy || 0}%</span>
                  </div>
                  <span className="stat-footnote">Average accuracy</span>
                </div>

                <div className="stat-card">
                  <span className="stat-label">Total Games</span>
                  <div className="stat-value-row">
                    <span className="stat-value">{totalGames.toLocaleString()}</span>
                  </div>
                  <span className="stat-footnote">Across all time controls</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {editing && isEditAllowed && <form className="profile-edit-form" onSubmit={saveProfile}>
          <label>Name <input value={nameDraft} onChange={event => setNameDraft(event.target.value)} maxLength={60} /></label>
          <label>Avatar URL <input value={avatarDraft} onChange={event => setAvatarDraft(event.target.value)} maxLength={2048} type="url" /></label>
          <button type="submit">Save profile</button>
        </form>}
        {profileError && <p role="alert" className="profile-error">{profileError}</p>}
        {!player && !profileError && <p className="profile-loading">Loading player profile…</p>}

        {/* Rating Progression Section - Full Width */}
        <section className="profile-content-section">
          <div className="profile-chart-panel-full">
            {/* Chart Header */}
            <div className="profile-chart-header">
              <div>
                <h2 className="profile-section-title">Rating Progression</h2>
              </div>
              <div className="format-tabs">
                {formatTabs.map(tab => (
                  <button
                    key={tab.key}
                    type="button"
                    className={`format-tab ${format === tab.key ? 'active' : ''}`}
                    onClick={() => setFormat(tab.key)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Chart Card */}
            <div className="rating-chart-card">
              <div className="chart-header">
                <div className="chart-current">
                  <span className="chart-elo">{chart.elo}</span>
                  <span className="chart-delta">{chart.delta}</span>
                </div>
                <span className="chart-peak">{chart.peak}</span>
              </div>

              {/* SVG Chart - Expanded */}
              <div className="chart-container-expanded">
                <svg
                  className="rating-chart"
                  viewBox="0 0 600 160"
                  preserveAspectRatio="none"
                >
                  <defs>
                    <linearGradient id="eloGrad" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0%" stopColor="currentColor" stopOpacity="0.28" />
                      <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
                    </linearGradient>
                  </defs>

                  {/* Grid lines */}
                  <line x1="0" y1="40" x2="600" y2="40" stroke="currentColor" strokeDasharray="4 4" strokeOpacity="0.08"></line>
                  <line x1="0" y1="80" x2="600" y2="80" stroke="currentColor" strokeDasharray="4 4" strokeOpacity="0.08"></line>
                  <line x1="0" y1="120" x2="600" y2="120" stroke="currentColor" strokeDasharray="4 4" strokeOpacity="0.08"></line>

                  {/* Area fill */}
                  <path d={pathData} fill="url(#eloGrad)"></path>

                  {/* Line */}
                  <path
                    d={lineData}
                    fill="none"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="3"
                  ></path>

                  {/* Endpoint dot */}
                  <circle cx={lastPoint.x} cy={lastPoint.y} r="5" fill="currentColor"></circle>
                </svg>
              </div>

              {/* Chart labels */}
              <div className="chart-labels">
                <span>MAY 01</span>
                <span>MAY 08</span>
                <span>MAY 15</span>
                <span>MAY 22</span>
                <span>TODAY</span>
              </div>
            </div>

            {/* Format-specific ratings */}
            <div className="format-ratings-full">
              {formatTabs.map(tab => (
                <div key={tab.key} className={`format-rating-card ${format === tab.key ? 'active' : ''}`}>
                  <div className="format-rating-header">
                    <span className="format-rating-name">{tab.label} {tab.key === 'bullet' ? '1+0' : tab.key === 'blitz' ? '3+2' : tab.key === 'rapid' ? '10+0' : '30+0'}</span>
                    <span className="material-symbols-outlined format-icon">
                      {tab.key === 'bullet' ? 'bolt' : tab.key === 'blitz' ? 'local_fire_department' : tab.key === 'rapid' ? 'timer' : 'hourglass_top'}
                    </span>
                  </div>
                  <span className="format-rating-value">{tab.rating}</span>
                  <span className={`format-rating-delta ${format === tab.key ? 'primary' : ''}`}>{tab.delta}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Match History Section */}
        <section className="profile-history-section">
          <div className="history-header">
            <h2 className="profile-section-title">Match History</h2>
            <div className="history-filters">
              {['all', 'win', 'loss', 'draw'].map(filter => (
                <button
                  key={filter}
                  type="button"
                  className={`filter-btn ${historyFilter === filter ? 'active' : ''}`}
                  onClick={() => setHistoryFilter(filter)}
                >
                  {filter === 'all' ? 'All' : filter === 'win' ? 'Wins' : filter === 'loss' ? 'Losses' : 'Draws'}
                </button>
              ))}
            </div>
          </div>

          {matchHistory.length === 0 ? <p className="profile-empty-history">No completed games yet.</p> : <div className="history-table-wrapper">
            <table className="history-table">
              <colgroup>
                <col style={{ width: '30%' }} />
                <col style={{ width: '20%' }} />
                <col style={{ width: '12%' }} />
                <col style={{ width: '14%' }} />
                <col style={{ width: '24%' }} />
              </colgroup>
              <thead>
                <tr>
                  <th>Opponent</th>
                  <th>Time Control</th>
                  <th>Result</th>
                  <th className="hide-mobile">Accuracy</th>
                  <th className="hide-mobile">Analysis</th>
                </tr>
              </thead>
              <tbody>
                {matchHistory.map((match, idx) => (
                  <tr key={idx} className={`result-${match.result}`}>
                    <td>
                      <div className="opponent-cell">
                        {match.title && <span className={`title-badge ${match.title.toLowerCase()}`}>{match.title}</span>}
                        <span className="opponent-name">{match.opponent}</span>
                        <span className="opponent-rating">({match.rating})</span>
                      </div>
                      {/* Mobile second line */}
                      <div className="mobile-row2">
                        <span className="accuracy-cell">Accuracy - {match.accuracy}</span>
                        <a href="#" className="analysis-link">
                          <span className="material-symbols-outlined">source</span>
                          <span>Review Analysis</span>
                        </a>
                      </div>
                    </td>
                    <td>
                      <span className="time-control-cell">
                        <span className="material-symbols-outlined">
                          {getTimeIcon(match.timeType)}
                        </span>
                        <span>{match.timeFormat} {match.timeType}</span>
                      </span>
                    </td>
                    <td>
                      <span className={`result-badge ${match.result}`}>
                        {match.result.charAt(0).toUpperCase() + match.result.slice(1)}
                      </span>
                    </td>
                    <td className="hide-mobile">
                      <span className="accuracy-cell">{match.accuracy}</span>
                    </td>
                    <td className="hide-mobile">
                      <a href="#" className="analysis-link">
                        <span className="material-symbols-outlined">source</span>
                        <span>Review Analysis</span>
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>}
        </section>

        {/* Footer */}
        <footer className="profile-footer">
          <div className="footer-content">
            <span>© {new Date().getFullYear()} ChessEngine. All rights reserved.</span>
            <div className="footer-links">
              <a href="#" className="footer-link">Terms of Service</a>
              <span className="footer-divider">•</span>
              <a href="#" className="footer-link">Privacy Policy</a>
            </div>
          </div>
        </footer>
      </main>
    </div>
  )
}
