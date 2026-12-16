import pg from 'pg'

// Koneksi ke Supabase (PostgreSQL). Dibuat saat pertama kali dipakai, bukan saat file dimuat,
// supaya kesalahan konfigurasi muncul sebagai pesan yang jelas.
export function lazyPool() {
  let pool
  return {
    query: (...args) => {
      if (!pool) {
        const url = process.env.DATABASE_URL
        if (!url) throw new Error('DATABASE_URL belum diisi (lihat README, bagian Supabase).')
        pool = new pg.Pool({
          connectionString: url,
          max: 1,                       // satu koneksi per instance fungsi sudah cukup untuk pooler Supabase
          idleTimeoutMillis: 10_000,
          ssl: process.env.DATABASE_SSL === 'false' ? false : { rejectUnauthorized: false },
        })
      }
      return pool.query(...args)
    },
  }
}
