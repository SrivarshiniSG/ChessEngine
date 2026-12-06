import { useState, useRef, useEffect } from 'react'
import { Chessboard } from 'react-chessboard'
import NavBar from '../shared/NavBar'
import './spectate.css'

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

const POSITION = 'r1bqk2r/pp3ppp/2nppn2/3Np3/2B1P3/5N2/PPPP1PPP/R1BQK2R w KQkq - 0 7'

const SEED_MSGS = [
  { id:1, badge:'im',    label:'IM',    user:'LeviRozman',     time:'14:21', text:'That e4-d4 pawn center is looking super clean. Magnus is pressing hard.' },
  { id:2, badge:'guest', label:'GUEST', user:'TacticalPawn99', time:'14:22', text:'18... Nxe4?! looks way too risky with the open f-file.' },
  { id:3, badge:'gm',    label:'GM',    user:'Duda_Official',  time:'14:22', text:'Eval bar jumped +1.8, White has a massive initiative on the kingside.' },
  { id:4, badge:'guest', label:'GUEST', user:'BlitzEnjoyer',   time:'14:23', text:'Time scramble incoming! Both under 2 minutes.' },
]

function fmtTime(d) {
  return d.toLocaleTimeString('en-US', { hour:'2-digit', minute:'2-digit', hour12:false })
}

function LiveChat() {
  const [msgs, setMsgs]   = useState(SEED_MSGS)
  const [input, setInput] = useState('')
  const bottomRef         = useRef(null)

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior:'smooth' }) }, [msgs])

  function send(e) {
    e.preventDefault()
    const text = input.trim()
    if (!text) return
    setMsgs(prev => [...prev, { id:prev.length+1, badge:'guest', label:'GUEST', user:'You', time:fmtTime(new Date()), text }])
    setInput('')
  }

  return (
    <div className="sp-chat">
      <div className="sp-chat-header">
        <div className="sp-chat-header-left">
          <span className="material-symbols-outlined sp-chat-header-icon">forum</span>
          <h2 className="sp-chat-title">Live Spectator Chat</h2>
        </div>
        <span className="sp-chat-online">1.2k online</span>
      </div>
      <div className="sp-chat-messages">
        {msgs.map(m => (
          <div key={m.id} className="sp-chat-msg">
            <div className="sp-chat-msg-header">
              <div className="sp-chat-msg-meta">
                <span className={`sp-chat-badge sp-chat-badge--${m.badge}`}>{m.label}</span>
                <span className="sp-chat-username">{m.user}</span>
              </div>
              <span className="sp-chat-timestamp">{m.time}</span>
            </div>
            <p className="sp-chat-text">{m.text}</p>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
      <form className="sp-chat-form" onSubmit={send}>
        <input
          className="sp-chat-input"
          type="text"
          placeholder="Join the discussion..."
          value={input}
          onChange={e => setInput(e.target.value)}
        />
        <button type="submit" className="sp-chat-send" aria-label="Send">
          <span className="material-symbols-outlined">send</span>
        </button>
      </form>
    </div>
  )
}

export default function Spectate() {
  const [flipped, setFlipped] = useState(false)
  const wrapRef   = useRef(null)
  const boardSize = useBoardSize(wrapRef)

  const topPlayer    = { name:'Hikaru_N',      title:'GM', elo:2794, clock:'01:47', isActive:false, material:'♙ ♙ ♞' }
  const bottomPlayer = { name:'MagnusCarlsen', title:'GM', elo:2830, clock:'00:24', isActive:true,  material:null }
  const upper = flipped ? bottomPlayer : topPlayer
  const lower = flipped ? topPlayer    : bottomPlayer

  const customSquareStyles = {
    d5: { backgroundColor: 'rgba(202,138,4,0.45)' },
    e4: { backgroundColor: 'rgba(254,240,138,0.5)' },
  }

  return (
    <div className="sp-page">
      <NavBar />
      <main className="sp-main">

        <div className="sp-top-bar">
          <div className="sp-top-left">
            <div className="sp-live-badge">
              <span className="sp-live-dot" />
              <span className="sp-live-text">LIVE · 1,248 Spectators</span>
            </div>
          </div>
          <div className="sp-top-actions">
            <button type="button" className="sp-btn sp-btn--default" onClick={() => setFlipped(f => !f)}>
              <span className="material-symbols-outlined">swap_vert</span>
              Flip Board
            </button>
            <button type="button" className="sp-btn sp-btn--primary">
              <span className="material-symbols-outlined">share</span>
              Share
            </button>
          </div>
        </div>

        <div className="sp-layout">

          <div className="sp-col-board">
            <div className="sp-player-bar">
              <div className="sp-player-left">
                <div className="sp-player-avatar">
                  <span className="material-symbols-outlined">account_circle</span>
                </div>
                <div className="sp-player-info">
                  <div className="sp-player-name-row">
                    <span className={`sp-title-badge sp-title-badge--${upper.title.toLowerCase()}`}>{upper.title}</span>
                    <span className="sp-player-name">{upper.name}</span>
                    <span className="sp-player-elo">({upper.elo})</span>
                  </div>
                  <div className="sp-player-meta">
                    <span className="sp-player-online">
                      <span className="material-symbols-outlined">wifi</span> Online
                    </span>
                    {upper.material && <span className="sp-player-material">{upper.material}</span>}
                  </div>
                </div>
              </div>
              <div className={`sp-clock${upper.isActive ? ' sp-clock--active' : ''}`}>
                {upper.clock}
                {upper.isActive && <div className="sp-clock-bar" />}
              </div>
            </div>

            <div className="sp-board-wrap" ref={wrapRef}>
              <Chessboard
                boardWidth={boardSize}
                position={POSITION}
                boardOrientation={flipped ? 'black' : 'white'}
                customDarkSquareStyle={{ backgroundColor: '#263241' }}
                customLightSquareStyle={{ backgroundColor: '#8EA1B5' }}
                customSquareStyles={customSquareStyles}
                isDraggablePiece={() => false}
                animationDuration={150}
              />
            </div>

            <div className="sp-player-bar sp-player-bar--bottom">
              <div className="sp-player-left">
                <div className="sp-player-avatar">
                  <span className="material-symbols-outlined">account_circle</span>
                </div>
                <div className="sp-player-info">
                  <div className="sp-player-name-row">
                    <span className={`sp-title-badge sp-title-badge--${lower.title.toLowerCase()}`}>{lower.title}</span>
                    <span className="sp-player-name">{lower.name}</span>
                    <span className="sp-player-elo">({lower.elo})</span>
                  </div>
                  <div className="sp-player-meta">
                    <span className="sp-player-online">
                      <span className="material-symbols-outlined">wifi</span>
                      {lower.isActive ? 'Active Turn' : 'Online'}
                    </span>
                    {lower.material && <span className="sp-player-material">{lower.material}</span>}
                  </div>
                </div>
              </div>
              <div className={`sp-clock${lower.isActive ? ' sp-clock--active' : ''}`}>
                {lower.clock}
                {lower.isActive && <div className="sp-clock-bar" />}
              </div>
            </div>
          </div>

          <div className="sp-col-panel">
            <LiveChat />
          </div>
        </div>
      </main>
    </div>
  )
}
