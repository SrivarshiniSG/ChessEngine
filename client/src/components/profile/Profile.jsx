import { useState } from 'react'
import NavBar from '../shared/NavBar'
import './profile.css'

const CHART_DATA = {
  bullet: {
    points: [
      { x: 0,   y: 140 },
      { x: 75,  y: 128 },
      { x: 150, y: 135 },
      { x: 225, y: 118 },
      { x: 300, y: 110 },
      { x: 375, y: 100 },
      { x: 450, y: 92  },
      { x: 525, y: 85  },
      { x: 600, y: 75  },
    ],
    elo: '1895',
    delta: '+14 ELO (30d)',
    peak: 'PEAK: 1920',
  },
  blitz: {
    points: [
      { x: 0,   y: 130 },
      { x: 75,  y: 115 },
      { x: 150, y: 122 },
      { x: 225, y: 95  },
      { x: 300, y: 88  },
      { x: 375, y: 65  },
      { x: 450, y: 72  },
      { x: 525, y: 42  },
      { x: 600, y: 30  },
    ],
    elo: '1940',
    delta: '+64 ELO (30d)',
    peak: 'PEAK: 1968',
  },
  rapid: {
    points: [
      { x: 0,   y: 110 },
      { x: 75,  y: 105 },
      { x: 150, y: 95  },
      { x: 225, y: 85  },
      { x: 300, y: 90  },
      { x: 375, y: 75  },
      { x: 450, y: 60  },
      { x: 525, y: 50  },
      { x: 600, y: 40  },
    ],
    elo: '2012',
    delta: '+31 ELO (30d)',
    peak: 'PEAK: 2035',
  },
  classical: {
    points: [
      { x: 0,   y: 120 },
      { x: 75,  y: 115 },
      { x: 150, y: 118 },
      { x: 225, y: 112 },
      { x: 300, y: 108 },
      { x: 375, y: 105 },
      { x: 450, y: 102 },
      { x: 525, y: 100 },
      { x: 600, y: 98  },
    ],
    elo: '1980',
    delta: '+0 ELO (30d)',
    peak: 'PEAK: 2010',
  },
}

export default function Profile() {
  const [format, setFormat] = useState('blitz')
  const [historyFilter, setHistoryFilter] = useState('all')

  const formatTabs = [
    { key: 'bullet',    label: 'Bullet',    rating: '1895', delta: '+14' },
    { key: 'blitz',     label: 'Blitz',     rating: '1940', delta: '+64' },
    { key: 'rapid',     label: 'Rapid',     rating: '2012', delta: '+31' },
    { key: 'classical', label: 'Classical', rating: '1980', delta: '+0'  },
  ]

  const matchHistory = [
    { opponent: 'A_Volkov',      title: 'GM',  rating: 2015, timeFormat: '3+2',  timeType: 'Blitz',  result: 'win',  accuracy: '93.4%' },
    { opponent: 'SilentKnight92',title: 'IM',  rating: 1865, timeFormat: '1+0',  timeType: 'Bullet', result: 'loss', accuracy: '81.2%' },
    { opponent: 'S_Nakamura',    title: 'IM',  rating: 1952, timeFormat: '10+0', timeType: 'Rapid',  result: 'draw', accuracy: '91.8%' },
    { opponent: 'E_Kovacs',      title: 'PRO', rating: 1910, timeFormat: '3+2',  timeType: 'Blitz',  result: 'win',  accuracy: '89.5%' },
  ]

  const chart = CHART_DATA[format]
  const pathData = `M${chart.points.map(p => `${p.x},${p.y}`).join(' L')} L600,160 L0,160 Z`
  const lineData = `M${chart.points.map(p => `${p.x},${p.y}`).join(' L')}`
  const lastPoint = chart.points[chart.points.length - 1]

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
                    src="https://pbs.twimg.com/media/F_tYP7QacAAY_1p?format=webp&name=large"
                    alt="Leo Das Avatar"
                    className="profile-avatar"
                  />
                  <span className="profile-avatar-badge">ONLINE</span>
                </div>

                <div className="profile-info">
                  <div className="profile-name-row">
                    <span className="profile-title-badge im">IM</span>
                    <h1 className="profile-username">Leo Das</h1>
                  </div>
                  <p className="profile-meta">Username: leodas • Country: India</p>
                  <div className="profile-badges">
                    <span className="profile-badge verified">
                      <span className="material-symbols-outlined">verified</span>
                      Verified Fair-Play
                    </span>
                    <span className="profile-badge">
                      <span className="material-symbols-outlined">schedule</span>
                      Member since 2022
                    </span>
                  </div>
                </div>
              </div>

              {/* Right: Stats Cards */}
              <div className="profile-stats-cards">
                <div className="stat-card">
                  <span className="stat-label">Current Rating</span>
                  <div className="stat-value-row">
                    <span className="stat-value">1940</span>
                    <span className="stat-unit">ELO</span>
                  </div>
                  <span className="stat-change">+28 this week</span>
                </div>

                <div className="stat-card">
                  <span className="stat-label">Win Percentage</span>
                  <div className="stat-value-row">
                    <span className="stat-value">62.4%</span>
                    <svg className="stat-circle-chart" viewBox="0 0 36 36">
                      <circle cx="18" cy="18" r="15" fill="none" stroke="currentColor" strokeOpacity="0.15" strokeWidth="3"></circle>
                      <circle cx="18" cy="18" r="15" fill="none" stroke="currentColor" strokeDasharray="94.2" strokeDashoffset="35.4" strokeLinecap="round" strokeWidth="3"></circle>
                    </svg>
                  </div>
                  <span className="stat-footnote">925W / 412L / 145D</span>
                </div>

                <div className="stat-card">
                  <span className="stat-label">Avg Accuracy</span>
                  <div className="stat-value-row">
                    <span className="stat-value secondary">88.7%</span>
                  </div>
                  <span className="stat-footnote">Top 4%</span>
                </div>

                <div className="stat-card">
                  <span className="stat-label">Total Games</span>
                  <div className="stat-value-row">
                    <span className="stat-value">1,482</span>
                  </div>
                  <span className="stat-footnote">42h 18m played</span>
                </div>
              </div>
            </div>
          </div>
        </section>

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

          <div className="history-table-wrapper">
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
          </div>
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
