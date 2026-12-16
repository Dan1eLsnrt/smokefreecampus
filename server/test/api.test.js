// Uji API memakai database PostgreSQL tiruan di memori (pg-mem), tanpa perlu menginstal PostgreSQL.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import { newDb } from 'pg-mem'
import { createApp } from '../app.js'

const db = newDb()
const { Pool } = db.adapters.createPg()
const pool = new Pool()
// pg-mem belum mendukung perintah RLS (khusus PostgreSQL/Supabase), jadi baris itu dilewati saat uji
const schema = fs.readFileSync(new URL('../../supabase/schema.sql', import.meta.url), 'utf8')
await pool.query(schema.replace(/ALTER TABLE[^;]*ROW LEVEL SECURITY;/i, ''))

const server = createApp(pool).listen(0)
const base = `http://localhost:${server.address().port}`
const post = (body) => fetch(base + '/api/scores', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })

try {
  assert.equal((await (await fetch(base + '/api/health')).json()).ok, true)

  let r = await post({ player: 'Daniel', score: 250, outcome: 'selesai', violations: 0, sick: 0, helped: 1, stopped: 2, classes: 3 })
  assert.equal(r.status, 201); assert.equal((await r.json()).rank, 1)

  r = await post({ player: 'Sari', score: 300, outcome: 'selesai', classes: 3 })
  assert.equal((await r.json()).rank, 1)           // skor lebih tinggi, peringkat 1

  r = await post({ player: 'Budi', score: 90, outcome: 'skors', violations: 3, classes: 1 })
  assert.equal((await r.json()).rank, 3)

  // Data tidak valid harus ditolak
  assert.equal((await post({ player: '', score: 10, outcome: 'selesai' })).status, 400)
  assert.equal((await post({ player: 'X', score: 10, outcome: 'curang' })).status, 400)
  assert.equal((await post({ player: 'X', score: -5, outcome: 'selesai' })).status, 400)
  assert.equal((await post({ player: 'X', score: 99999, outcome: 'selesai' })).status, 400)
  assert.equal((await post({ player: 'A'.repeat(17), score: 10, outcome: 'selesai' })).status, 400)

  const board = await (await fetch(base + '/api/scores?limit=2')).json()
  assert.equal(board.length, 2)
  assert.deepEqual(board.map((x) => x.player), ['Sari', 'Daniel'])

  const stats = await (await fetch(base + '/api/stats')).json()
  assert.equal(stats.games, 3); assert.equal(stats.bestScore, 300); assert.equal(stats.finished, 2)
  assert.equal(stats.outcomes.skors, 1)

  assert.equal((await fetch(base + '/api/tidak-ada')).status, 404)
  console.log('Semua uji API lulus.')
} catch (e) {
  console.error('Uji gagal:', e.message); process.exitCode = 1
} finally {
  server.close(); await pool.end()
}
