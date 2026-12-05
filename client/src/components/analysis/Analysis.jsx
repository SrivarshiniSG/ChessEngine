import { useState, useRef, useEffect } from 'react'
import { Chess } from 'chess.js'
import { Chessboard } from 'react-chessboard'
import NavBar from '../shared/NavBar'
import './analysis.css'

/* ── Build all positions ────────────────────────────────── */
const MOVES = [
  'e4','c5','Nf3','d6','d4','cxd4','Nxd4','Nf6','Nc3','a6',
  'Bg5','e6','f4','Be7','Qf3','Qc7','O-O-O','Nbd7','Nd5',
]
function buildPositions() {
  const chess = new Chess()
  const fens = [chess.fen()]
  for (const move of MOVES) { chess.move(move); fens.push(chess.fen()) }
  return fens
}
const POSITIONS = buildPositions()

/* ── Eval data ──────────────────────────────────────────── */
const EVAL_MOVES = [
  { n:'14.', wMove:'Nd5',    wTag:'BEST',      wScore:'+0.6', bMove:'14... Nd5 (Best)',            bScore:'+0.6' },
  { n:'14.', wMove:'Nxd5',   wTag:'BEST',      wScore:'+0.5', bMove:'14... Nxd5 (Best)',           bScore:'+0.5' },
  { n:'15.', wMove:'exd5',   wTag:'BEST',      wScore:'+0.7', bMove:'15... Bf5 was better (+0.6)', bScore:'+1.1' },
  { n:'15.', wMove:'...Be7', wTag:'INACC',     wScore:null,   bMove:null,                          bScore:null   },
  { n:'16.', wMove:'Be2',    wTag:'BEST',      wScore:'+1.2', bMove:'16. Be2 (Best)',              bScore:'+1.2' },
  { n:'16.', wMove:'0–0–0',  wTag:'MISTAKE',   wScore:null,   bMove:'16... Rc8 was optimal (+1)',  bScore:'+1.9' },
  { n:'17.', wMove:'0–0',    wTag:'BEST',      wScore:'+1.8', bMove:'17. O-O (Best)',              bScore:'+1.8' },
  { n:'17.', wMove:'...f5?!',wTag:'BLUNDER',   wScore:null,   bMove:'17... Bf6 required (+1)',     bScore:'+3.4' },
  { n:'18.', wMove:'Nd5!!',  wTag:'BRILLIANT', wScore:'+1.8', bMove:'18. Nd5!! (Engine Top Ch.',   bScore:'+1.8' },
]
const TAG_CLASS = { BEST:'an-tag--best', INACC:'an-tag--inacc', MISTAKE:'an-tag--mistake', BLUNDER:'an-tag--blunder', BRILLIANT:'an-tag--brilliant' }
const WHITE_STATS = { accuracy:'91.4%', best:22, inacc:2, mistake:1, blunder:0 }
const BLACK_STATS = { accuracy:'84.2%', best:16, inacc:4, mistake:2, blunder:1 }

/* ── Hook: measure container → pixel size ───────────────── */
function useBoardSize(ref) {
  const [size, setSize] = useState(400)
  useEffect(() => {
    if (!ref.current) return
    const ro = new ResizeObserver(entries => {
      for (const entry of entries) {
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
function AccuracyPanel() {
  return (
    <div className="an-accuracy-row">
      {[['white', WHITE_STATS], ['black', BLACK_STATS]].map(([side, s]) => (
        <div key={side} className="an-accuracy-block">
          <div className="an-acc-header">
            <span className={`an-acc-side-dot an-acc-side-dot--${side}`} />
            <span className="an-acc-title">{side.toUpperCase()} ACCURACY</span>
          </div>
          <div className={`an-acc-pct${side === 'black' ? ' an-acc-pct--black' : ''}`}>{s.accuracy}</div>
          <div className="an-acc-stats">
            <span className="an-acc-stat an-acc-stat--best">Best <strong>{s.best}</strong></span>
            <span className="an-acc-stat an-acc-stat--inacc">Inacc. <strong>{s.inacc}</strong></span>
            <span className="an-acc-stat an-acc-stat--mistake">Mistake <strong>{s.mistake}</strong></span>
            <span className="an-acc-stat an-acc-stat--blunder">Blunder <strong>{s.blunder}</strong></span>
          </div>
        </div>
      ))}
    </div>
  )
}

function AdvantageLine() {
  return (
    <div className="an-advantage">
      <div className="an-adv-header">
        <span className="an-adv-label">ADVANTAGE TIMELINE</span>
        <span className="an-adv-peak">+1.8 Peak White</span>
      </div>
      <svg viewBox="0 0 320 48" preserveAspectRatio="none" className="an-adv-svg">
        <line x1="0" y1="24" x2="320" y2="24" stroke="var(--color-outline-variant)" strokeWidth="1" strokeDasharray="4 4" />
        <polyline points="0,24 30,22 60,20 90,16 120,18 150,12 180,14 210,10 240,8 270,12 290,10 320,13"
          fill="none" stroke="var(--color-primary)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
      </svg>
    </div>
  )
}

function EvalList({ currentIdx, onSelect }) {
  return (
    <div className="an-eval">
      <div className="an-eval-header">
        <span className="an-eval-title">Move-by-Move Evaluation</span>
        <span className="an-eval-hint">Click to inspect</span>
      </div>
      <div className="an-eval-list">
        {EVAL_MOVES.map((m, i) => (
          <div key={i} className={`an-eval-row${currentIdx === i ? ' an-eval-row--active' : ''}`} onClick={() => onSelect(i)}>
            <div className="an-eval-cell">
              <span className="an-eval-num">{m.n}</span>
              <span className="an-eval-move">{m.wMove}</span>
              {m.wTag && <span className={`an-move-tag ${TAG_CLASS[m.wTag]}`}>{m.wTag}</span>}
            </div>
            <div className="an-eval-cell an-eval-cell--right">
              {m.bMove  && <span className="an-eval-move an-eval-move--dim">{m.bMove}</span>}
              {m.bScore && <span className="an-eval-score">{m.bScore}</span>}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ── Main ───────────────────────────────────────────────── */
export default function Analysis() {
  const [moveIdx, setMoveIdx] = useState(POSITIONS.length - 1)
  const [evalIdx, setEvalIdx] = useState(8)
  const [flipped, setFlipped] = useState(false)

  const wrapRef   = useRef(null)
  const boardSize = useBoardSize(wrapRef)

  const isLastMove = moveIdx === POSITIONS.length - 1
  const customArrows      = isLastMove ? [['f3','d5','#4997D0']] : []
  const customSquareStyles = isLastMove ? { f3:{ backgroundColor:'#c8b862' }, d5:{ backgroundColor:'#c8b862' } } : {}

  function goTo(idx) { setMoveIdx(Math.max(0, Math.min(POSITIONS.length - 1, idx))) }
  function handleEvalSelect(i) { setEvalIdx(i); goTo(10 + i) }

  return (
    <div className="an-page">
      <NavBar />
      <main className="an-main">

        {/* Top bar */}
        <div className="an-top-bar">
          <div className="an-engine-badge">
            <span className="material-symbols-outlined">memory</span>
            <span>STOCKFISH 16.1 NNUE</span>
          </div>
          <div className="an-top-title">
            <h2 className="an-title">Post-Game Accuracy Analysis</h2>
            <span className="an-opening">/ Sicilian Defense: Najdorf</span>
          </div>
          <div className="an-top-actions">
            <span className="an-top-badge">Blitz 3+2</span>
            <span className="an-top-result">1-0 White Wins</span>
            <button type="button" className="an-flip-btn" onClick={() => setFlipped(f => !f)}>
              <span className="material-symbols-outlined">flip</span>Flip Board
            </button>
          </div>
        </div>

        <div className="an-layout">

          {/* Board column */}
          <div className="an-col-board">
            <div className="an-player-bar">
              <div className="an-player-left">
                <div className="an-player-avatar"><span className="material-symbols-outlined an-player-icon">account_circle</span></div>
                <div className="an-player-info">
                  <div className="an-player-name-row">
                    <span className="an-badge">IM</span>
                    <span className="an-player-name">Vortex_Kramnik</span>
                    <span className="an-player-elo">(2642)</span>
                  </div>
                  <span className="an-material">+8</span>
                </div>
              </div>
              <div className="an-clock">00:42</div>
            </div>

            <div className="an-board-wrap" ref={wrapRef}>
              <Chessboard
                boardWidth={boardSize}
                position={POSITIONS[moveIdx]}
                boardOrientation={flipped ? 'black' : 'white'}
                customDarkSquareStyle={{ backgroundColor: '#263241' }}
                customLightSquareStyle={{ backgroundColor: '#8EA1B5' }}
                customSquareStyles={customSquareStyles}
                customArrows={customArrows}
                arrowColor="#4997D0"
                isDraggablePiece={() => false}
                animationDuration={150}
              />
            </div>

            <div className="an-player-bar an-player-bar--bottom">
              <div className="an-player-left">
                <div className="an-player-avatar"><span className="material-symbols-outlined an-player-icon">account_circle</span></div>
                <div className="an-player-info">
                  <div className="an-player-name-row">
                    <span className="an-badge">GM</span>
                    <span className="an-player-name">Aether_Carlsen</span>
                    <span className="an-player-elo">(2788)</span>
                  </div>
                  <span className="an-material">+2</span>
                </div>
              </div>
              <div className="an-clock">01:14</div>
            </div>

            <div className="an-nav-bar">
              <div className="an-nav-btns">
                <button type="button" className="an-nav-btn" onClick={() => goTo(0)}><span className="material-symbols-outlined">first_page</span></button>
                <button type="button" className="an-nav-btn" onClick={() => goTo(moveIdx - 1)}><span className="material-symbols-outlined">chevron_left</span></button>
                <button type="button" className="an-nav-btn" onClick={() => goTo(moveIdx + 1)}><span className="material-symbols-outlined">chevron_right</span></button>
                <button type="button" className="an-nav-btn" onClick={() => goTo(POSITIONS.length - 1)}><span className="material-symbols-outlined">last_page</span></button>
              </div>
              <span className="an-engine-line">
                <span className="material-symbols-outlined">lightbulb</span>
                18. Nd5!! (Engine Top Choice) (+1.8)
              </span>
            </div>
          </div>

          {/* Analysis panel */}
          <div className="an-col-panel">
            <AccuracyPanel />
            <AdvantageLine />
            <EvalList currentIdx={evalIdx} onSelect={handleEvalSelect} />
          </div>
        </div>

        <footer className="an-footer">
          © 2025 ChessEngine. All rights reserved.
          <span className="an-footer-links">
            <span>Real-Time Multiplayer Chess</span>
            <span>Low-Latency Telemetry</span>
          </span>
        </footer>
      </main>
    </div>
  )
}
