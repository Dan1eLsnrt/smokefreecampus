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

## 1. Siapkan Supabase
1. Buat proyek di https://supabase.com (catat password database yang kamu buat).
2. Buka **SQL Editor > New query**, tempel isi `supabase/schema.sql`, klik **Run**. Tabel `scores` muncul di **Table Editor**.
3. Klik **Connect** di bagian atas proyek, pilih **Transaction pooler**, salin URI-nya (port 6543). Ganti `[YOUR-PASSWORD]` dengan password databasemu.
   Jika password mengandung karakter khusus (`@ : / ? #`), ubah dulu ke bentuk URL-encoded.

## 2. Jalankan di komputer sendiri
```
npm install
copy .env.example .env      (Windows)   /   cp .env.example .env   (Mac/Linux)
```
Isi `DATABASE_URL` di `.env` dengan URI dari langkah 1.3. Lalu buka dua terminal:
```
npm run api     # API di http://localhost:3000
npm run dev     # game di http://localhost:5173 (permintaan /api diteruskan ke port 3000)
```
Uji API tanpa database sungguhan: `npm run test:api`.

## 3. Deploy ke Vercel
1. Unggah proyek ke GitHub (file `.env` tidak ikut karena sudah ada di `.gitignore`).
2. Di https://vercel.com: **Add New > Project**, pilih repositori. Framework otomatis terdeteksi sebagai Vite.
3. Buka **Environment Variables**, tambahkan `DATABASE_URL` berisi URI Transaction pooler Supabase. Klik **Deploy**.
4. Setelah selesai, cek `https://NAMA-PROYEK.vercel.app/api/health` (harus menampilkan `{"ok":true}`), lalu mainkan game dan lihat tabel `scores` di Supabase.

Jika papan skor menampilkan "belum tersambung": periksa `DATABASE_URL` di Vercel, lalu **Redeploy** (variabel baru hanya berlaku untuk deploy berikutnya). Pesan kesalahan sebenarnya ada di tab **Logs** proyek Vercel.

## Endpoint
| Metode | Alamat | Fungsi |
|---|---|---|
| GET | /api/health | Cek server |
| POST | /api/scores | Simpan skor (`player, score, outcome, violations, sick, helped, stopped, classes`) |
| GET | /api/scores?limit=10 | Papan skor, maksimal 50 |
| GET | /api/stats | Ringkasan permainan |

## Catatan keamanan
- Tabel `scores` memakai Row Level Security tanpa kebijakan, jadi tidak bisa diakses lewat API publik Supabase. Hanya fungsi Vercel (lewat `DATABASE_URL`) yang bisa menulis dan membaca.
- Jangan pernah menaruh `DATABASE_URL` di kode atau di variabel berawalan `VITE_` (variabel itu ikut terkirim ke browser).
- Skor dihitung di browser, jadi pemain yang paham teknis bisa mengirim skor palsu. Data divalidasi dan pengiriman dibatasi, tetapi untuk keamanan penuh perhitungan skor harus dipindah ke server. Pembatas kecepatan juga per instance fungsi, bukan global.
