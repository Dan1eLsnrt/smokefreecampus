import { useEffect, useRef, useState } from 'react'
import { createGame } from './game/engine.js'
import { createAudio } from './audio.js'
import Logo from './components/Logo.jsx'
import StartScreen from './components/StartScreen.jsx'
import { ZoneBar, WarnBanner, MiniHud, Missions, Status, Guide } from './components/Hud.jsx'
import Modal from './components/Modal.jsx'
import Leaderboard from './components/Leaderboard.jsx'
import { submitScore } from './api.js'
import { Joystick, Actions } from './components/Controls.jsx'

function GameScreen({ player, audio, onExit }) {
  const canvasRef = useRef(null)
  const gameRef = useRef(null)
  const [hud, setHud] = useState(null)
  const [modal, setModal] = useState(null)
  const [music, setMusic] = useState(true)
  const [sfx, setSfx] = useState(true)
  const [board, setBoard] = useState(false)

  useEffect(() => {
    const game = createGame(
      canvasRef.current,
      {
        onHud: setHud,
        onModal: setModal,
        // Saat permainan berakhir: kirim skor ke backend, lalu tampilkan peringkatnya di jendela hasil.
        onEnd: async (result) => {
          const res = await submitScore({ player, ...result })
          const note = res
            ? `Skor tersimpan di papan skor: peringkat #${res.rank}.`
            : 'Skor belum tersimpan karena API belum tersambung.'
          setModal((m) => (m && m.end ? { ...m, paras: [...m.paras, note] } : m))
        },
      },
      { player, audio }
    )
    gameRef.current = game

    // Di HP kamera mengikuti pemain (zoom) supaya peta terlihat jelas.
    const mobile = window.matchMedia('(max-width: 899px), (pointer: coarse)')
    const landscape = window.matchMedia('(orientation: landscape) and (max-height: 520px)')
    const applyZoom = () => game.setZoom(mobile.matches ? (landscape.matches ? 1.35 : 1.7) : 1)
    applyZoom()
    mobile.addEventListener('change', applyZoom)
    landscape.addEventListener('change', applyZoom)

    return () => {
      mobile.removeEventListener('change', applyZoom)
      landscape.removeEventListener('change', applyZoom)
      game.destroy()
    }
  }, [player, audio])

  const openBoard = (v) => { setBoard(v); if (gameRef.current) gameRef.current.setPaused(v) }
  const toggleMusic = () => { const v = !music; setMusic(v); audio.setMusic(v) }
  const toggleSfx = () => { const v = !sfx; setSfx(v); audio.setSfx(v) }

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <Logo size={36} />
          <div>
            <strong>SmokeFree Campus</strong>
            <small>Fasilkom-TI USU</small>
          </div>
        </div>
        <div className="top-actions">
          <span className="chip">👤 {player}</span>
          <button className="iconbtn" title="Papan skor" onClick={() => openBoard(true)}>🏆</button>
          <button className="iconbtn" aria-pressed={music} title="Musik" onClick={toggleMusic}>🎵</button>
          <button className="iconbtn" aria-pressed={sfx} title="Efek suara" onClick={toggleSfx}>🔊</button>
          <button className="iconbtn" title="Ganti nama / keluar" onClick={onExit}>⏏</button>
        </div>
      </header>

      <main className="layout">
        <section className="game-col">
          <div className="area-zone"><ZoneBar hud={hud} /></div>
          <div className="area-mini"><MiniHud hud={hud} /></div>
          <div className="area-stage">
            <div className="stage card">
              <canvas ref={canvasRef} width={640} height={480} />
              <WarnBanner hud={hud} />
              <Modal modal={modal} audio={audio} />
              {board && (
                <div className="overlay" onClick={() => openBoard(false)}>
                  <div className="box" onClick={(e) => e.stopPropagation()}>
                    <Leaderboard limit={10} />
                    <button className="btn btn-primary wide" autoFocus onClick={() => openBoard(false)}>Tutup</button>
                  </div>
                </div>
              )}
            </div>
          </div>
          <div className="area-joy"><Joystick gameRef={gameRef} /></div>
          <div className="area-act"><Actions gameRef={gameRef} /></div>
        </section>

        <aside className="side">
          <Missions hud={hud} />
          <Status hud={hud} player={player} />
          <Guide />
        </aside>
      </main>
    </div>
  )
}

export default function App() {
  const audioRef = useRef(null)
  if (!audioRef.current) audioRef.current = createAudio()
  const audio = audioRef.current
  const [player, setPlayer] = useState(null)

  if (!player) {
    return (
      <StartScreen
        onStart={(name) => {
          audio.start()      // musik mulai setelah klik pertama (aturan browser)
          audio.sfx('good')
          setPlayer(name)
        }}
      />
    )
  }
  return <GameScreen player={player} audio={audio} onExit={() => setPlayer(null)} />
}