import express from 'express'
import cors from 'cors'

const OUTCOMES = ['selesai', 'skors', 'do', 'api', 'apinpc']
const isInt = (v, min, max) => Number.isInteger(v) && v >= min && v <= max

export function createApp(pool, { corsOrigin = '*' } = {}) {
  const app = express()
  app.set('trust proxy', 1)

  app.use(cors({ origin: corsOrigin === '*' ? true : corsOrigin.split(',').map((s) => s.trim()) }))
  app.use(express.json({ limit: '10kb' }))

  // Maksimal 30 permintaan simpan per menit untuk tiap alamat IP
  const hits = new Map()
  const limiter = (req, res, next) => {
    const now = Date.now()
    const h = hits.get(req.ip)
    if (!h || now > h.reset) {
      hits.set(req.ip, { count: 1, reset: now + 60_000 })
      return next()
    }
    if (++h.count > 30) return res.status(429).json({ error: 'Terlalu banyak permintaan, coba lagi sebentar.' })
    next()
  }

  app.get('/api/health', (req, res) => res.json({ ok: true }))

  const cleanName = (v) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f]/g, '').replace(/\s+/g, ' ').trim() : '')
  const validToken = (v) => typeof v === 'string' && /^[a-f0-9]{32}$/.test(v)

  // Nama jadi milik perangkat yang pertama memakainya
  async function claimName(name, token) {
    const key = name.toLowerCase()
    await pool.query('INSERT INTO players (name_key, token) VALUES ($1, $2) ON CONFLICT (name_key) DO NOTHING', [key, token])
    const r = await pool.query('SELECT token FROM players WHERE name_key = $1', [key])
    return r.rows[0].token === token
  }
  const TAKEN = { error: 'Nama sudah dipakai pemain lain. Pilih nama lain.' }

  app.post('/api/players', limiter, async (req, res, next) => {
    try {
      const name = cleanName(req.body?.name)
      if (name.length < 1 || name.length > 16 || !validToken(req.body?.token)) {
        return res.status(400).json({ error: 'Nama atau token tidak valid.' })
      }
      if (!(await claimName(name, req.body.token))) return res.status(409).json(TAKEN)
      res.json({ ok: true })
    } catch (e) { next(e) }
  })

  app.post('/api/scores', limiter, async (req, res, next) => {
    try {
      const b = req.body || {}
      const player = cleanName(b.player)
      if (player.length < 1 || player.length > 16) {
        return res.status(400).json({ error: 'Nama pemain harus 1 sampai 16 karakter.' })
      }
      if (!OUTCOMES.includes(b.outcome)) {
        return res.status(400).json({ error: 'Hasil permainan tidak dikenal.' })
      }
      const fields = { score: [0, 5000], violations: [0, 50], sick: [0, 50], helped: [0, 50], stopped: [0, 50], classes: [0, 3] }
      for (const [k, [min, max]] of Object.entries(fields)) {
        if (!isInt(b[k] ?? 0, min, max)) return res.status(400).json({ error: `Nilai ${k} tidak valid.` })
      }
      if (!validToken(b.token)) return res.status(400).json({ error: 'Token tidak valid.' })
      if (!(await claimName(player, b.token))) return res.status(409).json(TAKEN)

      const ins = await pool.query(
        `INSERT INTO scores (player, score, outcome, violations, sick, helped, stopped, classes)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id`,
        [player, b.score, b.outcome, b.violations ?? 0, b.sick ?? 0, b.helped ?? 0, b.stopped ?? 0, b.classes ?? 0]
      )
      // Peringkat dihitung dari skor terbaik tiap nama
      const best = await pool.query('SELECT MAX(score) AS s FROM scores WHERE LOWER(player) = $1', [player.toLowerCase()])
      const r = await pool.query(
        'SELECT COUNT(*) AS n FROM (SELECT LOWER(player) AS nama, MAX(score) AS skor FROM scores GROUP BY LOWER(player)) AS t WHERE skor > $1',
        [Number(best.rows[0].s)]
      )
      res.status(201).json({ id: ins.rows[0].id, rank: Number(r.rows[0].n) + 1 })
    } catch (e) { next(e) }
  })

  // 10 teratas, satu nama satu skor terbaik
  app.get('/api/scores', async (req, res, next) => {
    try {
      const limit = Math.min(10, Math.max(1, parseInt(req.query.limit, 10) || 10))
      const r = await pool.query(
        `SELECT * FROM (
           SELECT DISTINCT ON (LOWER(player)) id, player, score, outcome, violations, helped, stopped, created_at
           FROM scores ORDER BY LOWER(player), score DESC, created_at ASC
         ) AS terbaik
         ORDER BY score DESC, created_at ASC LIMIT $1`,
        [limit]
      )
      res.json(r.rows)
    } catch (e) { next(e) }
  })

  app.get('/api/stats', async (req, res, next) => {
    try {
      const t = await pool.query(
        `SELECT COUNT(*) AS games, COALESCE(AVG(score), 0) AS avg_score, COALESCE(MAX(score), 0) AS best_score,
                COALESCE(SUM(CASE WHEN outcome = 'selesai' THEN 1 ELSE 0 END), 0) AS finished FROM scores`
      )
      const o = await pool.query('SELECT outcome, COUNT(*) AS n FROM scores GROUP BY outcome')
      const row = t.rows[0]
      res.json({
        games: Number(row.games),
        avgScore: Math.round(Number(row.avg_score)),
        bestScore: Number(row.best_score),
        finished: Number(row.finished),
        outcomes: Object.fromEntries(o.rows.map((x) => [x.outcome, Number(x.n)])),
      })
    } catch (e) { next(e) }
  })

  app.use((req, res) => res.status(404).json({ error: 'Rute tidak ditemukan.' }))
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    console.error(err)
    res.status(500).json({ error: 'Terjadi kesalahan pada server.' })
  })

  return app
}