# SmokeFree Campus Challenge

Game simulasi kawasan bebas rokok di lingkungan Fasilkom-TI USU.
Frontend: React + Vite. Papan skor: fungsi serverless Vercel (Express) + database Supabase (PostgreSQL).

## Struktur
- `src/`            : game dan tampilan (React)
- `api/index.js`    : pintu masuk fungsi Vercel (semua alamat `/api/*`)
- `server/app.js`   : rute API (simpan skor, papan skor, statistik)
- `server/pool.js`  : koneksi ke Supabase
- `server/local.js` : menjalankan API di komputer sendiri
- `supabase/schema.sql` : tabel `scores`
- `vercel.json`     : mengarahkan `/api/*` ke fungsi
