import { useEffect, useState } from 'react'
import { fetchLeaderboard, fetchStats } from '../api.js'

const OUTCOME = {
  selesai: { icon: '🎓', label: 'Selesai' },
  skors: { icon: '⛔', label: 'Diskors' },
  do: { icon: '🚫', label: 'Dikeluarkan' },
  api: { icon: '🔥', label: 'Kebakaran' },
  apinpc: { icon: '🔥', label: 'Kebakaran' },
}

export default function Leaderboard({ limit = 10, title = 'Papan skor' }) {
  const [rows, setRows] = useState(undefined) // undefined = memuat, null = gagal
  const [stats, setStats] = useState(null)

  useEffect(() => {
    let alive = true
    fetchLeaderboard(limit).then((r) => alive && setRows(r))
    fetchStats().then((s) => alive && setStats(s))
    return () => { alive = false }
  }, [limit])

  return (
    <section className="board">
      <h3>🏆 {title}</h3>
      {rows === undefined && <p className="board-note">Memuat…</p>}
      {rows === null && (
        <p className="board-note">
          Papan skor belum tersambung. Jalankan API (<code>npm run api</code>) atau pastikan situs sudah di-deploy di Vercel dengan <code>DATABASE_URL</code> terisi.
        </p>
      )}
      {rows && rows.length === 0 && <p className="board-note">Belum ada skor. Jadilah yang pertama!</p>}
      {rows && rows.length > 0 && (
        <ol className="board-list">
          {rows.map((r, i) => {
            const o = OUTCOME[r.outcome] || OUTCOME.selesai
            return (
              <li key={r.id}>
                <span className="board-rank">{i + 1}</span>
                <span className="board-name">{r.player}</span>
                <span className="board-out" title={o.label}>{o.icon}</span>
                <b className="board-score">{r.score}</b>
              </li>
            )
          })}
        </ol>
      )}
      {stats && stats.games > 0 && (
        <p className="board-foot">
          {stats.games} permainan · rata-rata {stats.avgScore} · {stats.finished} berhasil menyelesaikan semua misi
        </p>
      )}
    </section>
  )
}
