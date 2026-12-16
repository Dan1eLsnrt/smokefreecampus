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

let memoryToken
function deviceToken() {
  try { memoryToken = localStorage.getItem('sfc-token') || memoryToken } catch { /* abaikan */ }
  if (!memoryToken) {
    memoryToken = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('')
    try { localStorage.setItem('sfc-token', memoryToken) } catch { /* abaikan */ }
  }
  return memoryToken
}

export async function isNameTaken(name) {
  try {
    const res = await fetch(BASE + '/api/players', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, token: deviceToken() }),
      signal: AbortSignal.timeout?.(4000),
    })
    return res.status === 409
  } catch {
    return false
  }
}

export const submitScore = (data) => request('/api/scores', { method: 'POST', body: JSON.stringify({ ...data, token: deviceToken() }) })
export const fetchLeaderboard = (limit = 10) => request('/api/scores?limit=' + limit)
export const fetchStats = () => request('/api/stats')
