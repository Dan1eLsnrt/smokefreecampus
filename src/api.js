// Penghubung ke API papan skor (fungsi Vercel + Supabase). Jika API belum jalan, game tetap bisa dimainkan.
// Kosong = alamat yang sama dengan situs (di Vercel). Saat pengembangan, /api diteruskan oleh vite.config.js.
const BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')

async function request(path, options) {
  const ctl = new AbortController()
  const timer = setTimeout(() => ctl.abort(), 4000)
  try {
    const res = await fetch(BASE + path, {
      ...options,
      headers: { 'Content-Type': 'application/json' },
      signal: ctl.signal,
    })
    if (!res.ok) throw new Error('HTTP ' + res.status)
    return await res.json()
  } catch {
    return null // gagal terhubung: kembalikan null, tampilan yang menangani
  } finally {
    clearTimeout(timer)
  }
}

export const submitScore = (data) => request('/api/scores', { method: 'POST', body: JSON.stringify(data) })
export const fetchLeaderboard = (limit = 10) => request('/api/scores?limit=' + limit)
export const fetchStats = () => request('/api/stats')
