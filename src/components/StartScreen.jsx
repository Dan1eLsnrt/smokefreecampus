import { useState } from 'react'
import Logo from './Logo.jsx'
import Leaderboard from './Leaderboard.jsx'

export default function StartScreen({ onStart }) {
    const [name, setName] = useState(() => {
        try { return localStorage.getItem('sfc-name') || '' } catch { return '' }
    })

    const submit = (e) => {
        e.preventDefault()
        const n = name.trim().slice(0, 16)
        if (!n) return
        try { localStorage.setItem('sfc-name', n) } catch { /* abaikan */ }
        onStart(n)
    }

    return (
        <div className="start">
            <form className="start-card card" onSubmit={submit}>
                <Logo size={96} />
                <h1>SmokeFree Campus Challenge</h1>
                <p className="start-sub">Game simulasi kawasan bebas rokok di lingkungan Fasilkom-TI USU.</p>

                <label htmlFor="nama">Siapa namamu?</label>
                <input
                    id="nama"
                    autoFocus
                    maxLength={16}
                    autoComplete="off"
                    placeholder="Masukkan namamu"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                />
                <button className="btn btn-primary wide" disabled={!name.trim()}>Mulai Main</button>

                <ul className="start-points">
                    <li> Ikuti kelas</li>
                    <li> Tegur perokok</li>
                    <li> Pasang poster</li>
                    <li> Padamkan api</li>
                </ul>
                <small>Semua kejadian hanya simulasi.</small>
            </form>
            <div className="start-board card"><Leaderboard limit={5} /></div>
        </div>
    )
}