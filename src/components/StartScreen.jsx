import { useState } from 'react'
import Logo from './Logo.jsx'
import Leaderboard from './Leaderboard.jsx'
import { isNameTaken } from '../api.js'

export default function StartScreen({ onStart }) {
    const [name, setName] = useState(() => {
        try { return localStorage.getItem('sfc-name') || '' } catch { return '' }
    })
    const [error, setError] = useState('')
    const [busy, setBusy] = useState(false)

    const submit = async (e) => {
        e.preventDefault()
        const n = name.replace(/\s+/g, ' ').trim().slice(0, 16)
        if (!n || busy) return
        setBusy(true)
        const taken = await isNameTaken(n)
        setBusy(false)
        if (taken) return setError(`Nama "${n}" sudah dipakai. Pilih nama lain.`)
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
                    onChange={(e) => { setName(e.target.value); setError('') }}
                />
                {error && <p className="name-error" role="alert">{error}</p>}
                <button className="btn btn-primary wide" disabled={!name.trim() || busy}>{busy ? 'Memeriksa nama…' : 'Mulai Main'}</button>

                <ul className="start-points">
                    <li>Ikuti kelas</li>
                    <li>Tegur perokok</li>
                    <li>Pasang poster</li>
                    <li>Padamkan api</li>
                </ul>
                <small>Semua kejadian hanya simulasi.</small>
            </form>
            <div className="start-board card"><Leaderboard limit={10} /></div>
        </div>
    )
}