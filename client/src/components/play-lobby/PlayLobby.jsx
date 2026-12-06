import { useState } from 'react'
import './play-lobby.css'
import NavBar from '../shared/NavBar'

/* ── Data ───────────────────────────────────────────────── */
const TIME_CONTROLS = [
  { id: 'bullet',    label: 'BULLET',    icon: 'bolt',        time: '1+0',  sub: '1 min',   queue: '3,412' },
  { id: 'blitz',     label: 'BLITZ',     icon: 'local_fire_department', time: '5+0', sub: '5 min', queue: '6,890' },
  { id: 'rapid',     label: 'RAPID',     icon: 'timer',       time: '10+0', sub: '10 min',  queue: '2,940' },
  { id: 'classical', label: 'CLASSICAL', icon: 'hourglass_bottom', time: '30+0', sub: '30 min', queue: '1,038' },
]

const PLAYERS = [
  { id: 1, initials: 'GK', badge: 'GM', name: 'GM_Kasparov_99',  elo: 2450, ping: '9ms',  color: '#4997D0' },
  { id: 2, initials: 'IC', badge: 'IM', name: 'IM_Carlsen_Fan',  elo: 2315, ping: '18ms', color: '#7c6fcd' },
  { id: 3, initials: 'E',  badge: null, name: 'Elena_V_2100',    elo: 2184, ping: '24ms', color: '#ffb95f' },
  { id: 4, initials: 'BK', badge: null, name: 'BlitzKing_99',    elo: 1890, ping: '14ms', color: '#e05c5c' },
  { id: 5, initials: 'G',  badge: 'GUEST', name: 'Guest_8492',  elo: null, ping: '31ms',  color: '#86948a' },
]

/* ── Sub-components ─────────────────────────────────────── */

function GuestBanner() {
  const [dismissed, setDismissed] = useState(false)
  return (
    <div className="pl-banners">
      {/* Guest mode strip */}
      <div className="pl-banner pl-banner--guest">
        <div className="pl-banner-icon">
          <span className="material-symbols-outlined">bolt</span>
        </div>
        <div className="pl-banner-body">
          <div className="pl-banner-tags">
            <span className="pl-tag pl-tag--guest">GUEST MODE</span>
            <span className="pl-tag pl-tag--ping">12ms Ping</span>
          </div>
          <p className="pl-banner-text">
            Playing as <strong>Guest_4092</strong>. Jump straight into unrated matchmaking or sign in to track ELO.
          </p>
        </div>
        <button type="button" className="pl-banner-cta">Quick Play</button>
      </div>

      {/* Install banner */}
      {!dismissed && (
        <div className="pl-banner pl-banner--install">
          <div className="pl-banner-icon pl-banner-icon--install">
            <span className="material-symbols-outlined">download</span>
          </div>
          <div className="pl-banner-body">
            <p className="pl-banner-title">Download ChessEngine App</p>
            <p className="pl-banner-text">Play anywhere, analyze games</p>
          </div>
          <button type="button" className="pl-banner-install-btn">INSTALL</button>
          <button
            type="button"
            className="pl-banner-dismiss"
            aria-label="Dismiss"
            onClick={() => setDismissed(true)}
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
      )}
    </div>
  )
}

function TimeControlCard({ tc, selected, onSelect }) {
  return (
    <button
      type="button"
      className={`pl-tc-card${selected ? ' pl-tc-card--selected' : ''}`}
      onClick={() => onSelect(tc.id)}
    >
      <div className="pl-tc-header">
        <span className="pl-tc-label">{tc.label}</span>
        <span className="material-symbols-outlined pl-tc-icon">{tc.icon}</span>
      </div>
      <div className="pl-tc-time">{tc.time}</div>
      <div className="pl-tc-sub">{tc.sub}</div>
      <div className="pl-tc-queue">
        {tc.queue} in queue{selected && <span className="pl-tc-selected-badge">Selected</span>}
      </div>
    </button>
  )
}

function PlayerAvatar({ player }) {
  return (
    <div
      className="pl-player-avatar"
      style={{ background: player.color }}
      aria-label={player.name}
    >
      {player.initials}
    </div>
  )
}

function PlayerSearch() {
  const [query, setQuery] = useState('')
  const filtered = PLAYERS.filter(p =>
    p.name.toLowerCase().includes(query.toLowerCase())
  )
  return (
    <div className="pl-player-search">
      <div className="pl-ps-header">
        <span className="pl-ps-title">Player Search</span>
        <span className="pl-tag pl-tag--online">Online</span>
      </div>
      <div className="pl-ps-input-wrap">
        <span className="material-symbols-outlined pl-ps-search-icon">search</span>
        <input
          type="text"
          className="pl-ps-input"
          placeholder="Search username (e.g. GM_Kasparov_99)…"
          value={query}
          onChange={e => setQuery(e.target.value)}
        />
      </div>
      <ul className="pl-ps-list">
        {filtered.map(p => (
          <li key={p.id} className="pl-ps-row">
            <PlayerAvatar player={p} />
            <div className="pl-ps-info">
              <span className="pl-ps-name">
                {p.badge && (
                  <span className={`pl-tag pl-tag--badge${p.badge === 'GUEST' ? ' pl-tag--guest-sm' : ''}`}>
                    {p.badge}
                  </span>
                )}
                {p.name}
              </span>
              <span className="pl-ps-meta">
                {p.elo != null ? `${p.elo} ELO` : 'Unrated'} · {p.ping}
              </span>
            </div>
            <button type="button" className="pl-challenge-btn">CHALLENGE</button>
          </li>
        ))}
      </ul>
    </div>
  )
}

function FindMatchBar({ selected }) {
  const tc = TIME_CONTROLS.find(t => t.id === selected)
  return (
    <div className="pl-find-bar">
      <div className="pl-find-bar-left">
        <div className="pl-find-avatar">S</div>
        <div className="pl-find-info">
          <span className="pl-find-label">
            {tc.label} {tc.time}
          </span>
          <span className="pl-find-wait">· Est. wait 3s</span>
        </div>
      </div>
      <button type="button" className="pl-find-btn">
        <span className="material-symbols-outlined">play_arrow</span>
        Find Match
      </button>
    </div>
  )
}

function DailyArena() {
  return (
    <div className="pl-arena">
      <div className="pl-arena-bg" />
      <div className="pl-arena-content">
        <span className="pl-tag pl-tag--arena">DAILY ARENA</span>
        <h3 className="pl-arena-title">Titled Blitz Cup</h3>
        <p className="pl-arena-meta">Starts in 14m 20s · 412 Grandmasters &amp; IMs</p>
      </div>
    </div>
  )
}

function ServerStatus() {
  return (
    <div className="pl-server-status">
      <div className="pl-ss-header">
        <span className="pl-ss-label">LIVE SERVER STATUS</span>
        <span className="pl-ss-uptime">99.98%</span>
      </div>
      <div className="pl-ss-chart">
        <svg viewBox="0 0 160 40" preserveAspectRatio="none" className="pl-ss-svg">
          <polyline
            points="0,35 20,28 40,30 60,20 80,22 100,15 120,18 140,10 160,8"
            fill="none"
            stroke="#4997D0"
            strokeWidth="2"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <div className="pl-ss-footer">
        <span className="pl-ss-info">Worldwide Servers · 99.98% Uptime</span>
        <span className="pl-ss-ping">12ms</span>
      </div>
    </div>
  )
}

function IncomingChallenge({ onDismiss }) {
  return (
    <div className="pl-challenge-popup">
      <div className="pl-cp-header">
        <span className="pl-tag pl-tag--challenge">INCOMING CHALLENGE</span>
      </div>
      <div className="pl-cp-body">
        <div className="pl-cp-avatar">GK</div>
        <div className="pl-cp-info">
          <span className="pl-cp-name">GM_Kasparov_99</span>
          <span className="pl-cp-elo">(2450)</span>
          <span className="pl-cp-mode">5+0 Blitz · Rated</span>
        </div>
      </div>
      <div className="pl-cp-actions">
        <button type="button" className="pl-cp-accept">ACCEPT</button>
        <button type="button" className="pl-cp-decline" onClick={onDismiss}>DECLINE</button>
      </div>
    </div>
  )
}

/* ── Main Page ───────────────────────────────────────────── */
export default function PlayLobby() {
  const [selectedTc, setSelectedTc] = useState('blitz')
  const [showChallenge, setShowChallenge] = useState(true)
  const [playersOnline] = useState('14,280')

  return (
    <div className="pl-page">
      <NavBar />

      <main className="pl-main">
        {/* Banners */}
        <div className="pl-section-full">
          <GuestBanner />
        </div>

        {/* Two-column layout */}
        <div className="pl-layout">
          {/* Left column */}
          <div className="pl-col-left">
            {/* Time control heading */}
            <div className="pl-tc-heading">
              <h2 className="pl-tc-title">Select Time Control</h2>
              <span className="pl-tc-online">
                <span className="pl-online-dot" />
                {playersOnline} Players Online
              </span>
            </div>

            {/* Time control grid */}
            <div className="pl-tc-grid">
              {TIME_CONTROLS.map(tc => (
                <TimeControlCard
                  key={tc.id}
                  tc={tc}
                  selected={selectedTc === tc.id}
                  onSelect={setSelectedTc}
                />
              ))}
            </div>

            {/* Find Match bar */}
            <FindMatchBar selected={selectedTc} />

            {/* Bottom row */}
            <div className="pl-bottom-row">
              <DailyArena />
              <ServerStatus />
            </div>
          </div>

          {/* Right column */}
          <div className="pl-col-right">
            <PlayerSearch />
          </div>
        </div>

        {/* Footer */}
        <footer className="pl-footer">
          © {new Date().getFullYear()} ChessEngine. All rights reserved.
        </footer>
      </main>

      {/* Incoming challenge overlay */}
      {showChallenge && (
        <IncomingChallenge onDismiss={() => setShowChallenge(false)} />
      )}
    </div>
  )
}
