// Menjalankan API di komputer sendiri: npm run api  (alamat http://localhost:3000)
import 'dotenv/config'
import { createApp } from './app.js'
import { lazyPool } from './pool.js'

const app = createApp(lazyPool(), { corsOrigin: process.env.CORS_ORIGIN || '*' })
const port = process.env.PORT || 3000
app.listen(port, () => console.log(`API berjalan di http://localhost:${port}`))
