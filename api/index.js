// Fungsi serverless Vercel. Semua alamat /api/* diarahkan ke sini oleh vercel.json.
import { createApp } from '../server/app.js'
import { lazyPool } from '../server/pool.js'

export default createApp(lazyPool(), { corsOrigin: process.env.CORS_ORIGIN || '*' })
