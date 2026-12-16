import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: './',
  // Saat pengembangan, permintaan /api diteruskan ke server lokal (npm run api)
  server: { proxy: { '/api': 'http://localhost:3000' } },
})
