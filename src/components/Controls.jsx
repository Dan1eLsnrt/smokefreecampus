import { useRef } from 'react'

// Joystick analog: makin jauh digeser, makin cepat berjalan.
export function Joystick({ gameRef }) {
  const base = useRef(null)
  const knob = useRef(null)
  const pid = useRef(null)

  const move = (e) => {
    const r = base.current.getBoundingClientRect()
    const R = r.width / 2 - 26
    let dx = e.clientX - (r.left + r.width / 2)
    let dy = e.clientY - (r.top + r.height / 2)
    const d = Math.hypot(dx, dy)
    if (d > R) { dx = (dx / d) * R; dy = (dy / d) * R }
    knob.current.style.transform = `translate(${dx}px, ${dy}px)`
    let x = dx / R
    let y = dy / R
    if (Math.hypot(x, y) < 0.15) { x = 0; y = 0 }
    gameRef.current && gameRef.current.setAxis(x, y)
  }
  const end = () => {
    pid.current = null
    knob.current.style.transform = 'translate(0, 0)'
    gameRef.current && gameRef.current.setAxis(0, 0)
  }

  return (
    <div
      ref={base}
      className="joy"
      aria-label="Joystick"
      onPointerDown={(e) => { e.preventDefault(); pid.current = e.pointerId; e.currentTarget.setPointerCapture(e.pointerId); move(e) }}
      onPointerMove={(e) => { if (pid.current === e.pointerId) move(e) }}
      onPointerUp={end}
      onPointerCancel={end}
    >
      <div ref={knob} className="joy-knob" />
    </div>
  )
}

// Tombol aksi: baris di desktop, kluster di HP.
export function Actions({ gameRef }) {
  const call = (fn) => () => gameRef.current && gameRef.current[fn]()
  return (
    <div className="actions">
      <button className="btn btn-smoke" onClick={call('smoke')}><span className="ico">🚬</span> Merokok <kbd>R</kbd></button>
      <button className="btn" onClick={call('water')}><span className="ico">💧</span> Minum <kbd>F</kbd></button>
      <button className="btn btn-primary btn-act" onClick={call('act')}><span className="ico">🔥</span> Aksi <kbd>E</kbd></button>
    </div>
  )
}