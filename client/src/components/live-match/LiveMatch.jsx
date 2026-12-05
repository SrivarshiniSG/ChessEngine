import { useState, useCallback, useRef, useEffect } from 'react'
import { Chess } from 'chess.js'
import { Chessboard } from 'react-chessboard'
import NavBar from '../shared/NavBar'
import './live-match.css'

/* ── Sicilian Najdorf after 9 moves ─────────────────────── */
const STARTING_FEN =
  'r1bqkb1r/3n1ppp/p2ppn2/1p4B1/3NP3/2N5/PPP2PPP/R2QKB1R w KQkq - 0 10'

const MOVE_HISTORY = [
  { n:1,  w:'e4',    b:'c5'   },
  { n:2,  w:'Nf3',   b:'d6'   },
  { n:3,  w:'d4',    b:'cxd4' },
  { n:4,  w:'Nxd4',  b:'Nf6'  },
  { n:5,  w:'Nc3',   b:'e6 !' },
  { n:6,  w:'Bg5',   b:'e6'   },
  { n:7,  w:'f4',    b:'Be7'  },
  { n:8,  w:'Qf3',   b:'Qc7'  },
  { n:9,  w:'0-0-0', b:'Nbd7' },
]

/* ── Hook: measure container width → board pixel size ────── */
function useBoardSize(ref) {
  const [size, setSize] = useState(400)
  useEffect(() => {
    if (!ref.current) return
    const ro = new ResizeObserver(entries => {
      for (const entry of entries) {
        // The wrap is already constrained to a square by its parent column.
        // Use width as the board size (equals height when square).
        const { width, height } = entry.contentRect
        setSize(Math.floor(Math.min(width, height)))
      }
    })
    ro.observe(ref.current)
    return () => ro.disconnect()
  }, [ref])
  return size
}

/* ── Sub-components ─────────────────────────────────────── */
function PlayerBar({ name, badge, elo, ping, time, material, isBottom, isActive }) {
  return (
    <div className={`lm-player-bar${isBottom ? ' lm-player-bar--bottom' : ''}`}>
      <div className="lm-player-left">
        <div className="lm-player-avatar">
          <span className="material-symbols-outlined">account_circle</span>
        </div>
        <div className="lm-player-info">
          <div className="lm-player-name-row">
            {badge && <span className="lm-badge">{badge}</span>}
            <span className="lm-player-name">{name}</span>
            <span className="lm-player-elo">({elo})</span>
          </div>
          {isActive
            ? <span className="lm-your-turn"><span className="lm-turn-dot" />Your Turn</span>
            : <span className="lm-material">{material}</span>
          }
        </div>
      </div>
      <div className="lm-player-right">
        <span className="lm-ping">
          <span className="material-symbols-outlined">wifi</span>{ping}
        </span>
        <div className={`lm-clock${isActive ? ' lm-clock--active' : ''}`}>{time}</div>
      </div>
    </div>
  )
}

function MoveHistory() {
  const [current, setCurrent] = useState(9)
  return (
    <div className="lm-move-history">
      <div className="lm-mh-header">
        <span className="lm-mh-title">MOVE HISTORY</span>
        <div className="lm-mh-controls">
          <button type="button" className="lm-mh-btn"><span className="material-symbols-outlined">first_page</span></button>
          <button type="button" className="lm-mh-btn"><span className="material-symbols-outlined">chevron_left</span></button>
          <button type="button" className="lm-mh-btn"><span className="material-symbols-outlined">chevron_right</span></button>
          <button type="button" className="lm-mh-btn"><span className="material-symbols-outlined">last_page</span></button>
        </div>
      </div>
      <div className="lm-mh-list">
        {MOVE_HISTORY.map(({ n, w, b }) => (
          <div key={n} className="lm-mh-row">
            <span className="lm-mh-num">{n}.</span>
            <button type="button" className={`lm-mh-move${current === n ? ' lm-mh-move--active' : ''}`} onClick={() => setCurrent(n)}>{w}</button>
            <button type="button" className="lm-mh-move" onClick={() => setCurrent(n)}>{b}</button>
          </div>
        ))}
      </div>
    </div>
  )
}

function MatchControls() {
  return (
    <div className="lm-controls">
      <span className="lm-controls-label">MATCH CONTROLS</span>
      <div className="lm-controls-row">
        <button type="button" className="lm-ctrl-btn">
          <span className="material-symbols-outlined">handshake</span>Offer Draw
        </button>
        <button type="button" className="lm-ctrl-btn lm-ctrl-btn--danger">
          <span className="material-symbols-outlined">flag</span>Resign
        </button>
        <button type="button" className="lm-ctrl-btn">
          <span className="material-symbols-outlined">flip</span>Flip Board
        </button>
      </div>
    </div>
  )
}

function SpectatorBar() {
  return (
    <div className="lm-spectator-bar">
      <div className="lm-spec-left">
        <span className="material-symbols-outlined">visibility</span>
        <span>1,284 Spectating</span>
      </div>
      <span className="lm-spec-live">LIVE</span>
    </div>
  )
}

/* ── Main ───────────────────────────────────────────────── */
export default function LiveMatch() {
  const [game, setGame]               = useState(new Chess(STARTING_FEN))
  const [moveFrom, setMoveFrom]       = useState(null)
  const [customSquareStyles, setCustomSquareStyles] = useState({})
  const [boardOrientation, setBoardOrientation] = useState('white')

  const wrapRef  = useRef(null)
  const boardSize = useBoardSize(wrapRef)

  function getMoveOptions(square) {
    const moves = game.moves({ square, verbose: true })
    if (!moves.length) return false
    const styles = { [square]: { backgroundColor: 'rgba(73,151,208,0.45)' } }
    moves.forEach(({ to, captured }) => {
      styles[to] = captured
        ? { background: 'radial-gradient(circle, rgba(73,151,208,0) 60%, rgba(73,151,208,0.6) 60%)', borderRadius: '50%' }
        : { background: 'radial-gradient(circle, rgba(73,151,208,0.55) 28%, transparent 28%)', borderRadius: '50%' }
    })
    setCustomSquareStyles(styles)
    return true
  }

  function onSquareClick(square) {
    if (moveFrom) {
      const gameCopy = new Chess(game.fen())
      const move = gameCopy.move({ from: moveFrom, to: square, promotion: 'q' })
      if (move) {
        setGame(gameCopy)
        setMoveFrom(null)
        setCustomSquareStyles({})
        return
      }
    }
    const piece = game.get(square)
    if (piece && piece.color === game.turn()) {
      const hasMoves = getMoveOptions(square)
      if (hasMoves) setMoveFrom(square)
    } else {
      setMoveFrom(null)
      setCustomSquareStyles({})
    }
  }

  const onPieceDrop = useCallback((sourceSquare, targetSquare) => {
    const gameCopy = new Chess(game.fen())
    const move = gameCopy.move({ from: sourceSquare, to: targetSquare, promotion: 'q' })
    if (!move) return false
    setGame(gameCopy)
    setMoveFrom(null)
    setCustomSquareStyles({})
    return true
  }, [game])

  return (
    <div className="lm-page">
      <NavBar />
      <main className="lm-main">
        <div className="lm-layout">

          {/* Board column */}
          <div className="lm-col-board">
            <PlayerBar name="Magnus_Vortex" badge="GM" elo={2842} ping="18ms" time="03:48" material="+1" isBottom={false} isActive={false} />

            <div className="lm-board-wrap" ref={wrapRef}>
              <Chessboard
                boardWidth={boardSize}
                position={game.fen()}
                onSquareClick={onSquareClick}
                onPieceDrop={onPieceDrop}
                boardOrientation={boardOrientation}
                customDarkSquareStyle={{ backgroundColor: '#263241' }}
                customLightSquareStyle={{ backgroundColor: '#8EA1B5' }}
                customSquareStyles={customSquareStyles}
                customDropSquareStyle={{ boxShadow: 'inset 0 0 0 4px #4997D0' }}
                animationDuration={200}
              />
            </div>

            <PlayerBar name="Elena_Karpov" badge="IM" elo={2694} ping="14ms" time="04:12" material="+4" isBottom={true} isActive={true} />
          </div>

          {/* Panel column */}
          <div className="lm-col-panel">
            <div className="lm-opening-bar">
              <span className="lm-opening-name">Sicilian Defense: Najdorf</span>
              <span className="lm-opening-eco">ECO B90</span>
            </div>
            <div className="lm-time-label">
              <span className="lm-tl-badge">5+2 BLITZ</span>
            </div>
            <MoveHistory />
            <MatchControls />
            <SpectatorBar />
          </div>
        </div>

        <footer className="lm-footer">
          © 2025 ChessEngine. All rights reserved.
          <span className="lm-footer-links">
            <span>Real-Time Multiplayer Chess</span>
            <span>Low-Latency Telemetry</span>
          </span>
        </footer>
      </main>
    </div>
  )
}
