export const BD = { C: { n: 'Gedung C', x: 20, y: 100, w: 270, h: 100 }, D: { n: 'Gedung D', x: 350, y: 100, w: 270, h: 100 }, A: { n: 'Gedung A', x: 20, y: 280, w: 270, h: 100 }, B: { n: 'Gedung B', x: 350, y: 280, w: 270, h: 100 } };
export const PEN = { x: 60, y: 405, w: 150, h: 60 }, TAM = { x: 10, y: 388, w: 250, h: 87 }, PAR = { x: 8, y: 8, w: 624, h: 82 }, RD = { x: 0, y: 208, w: 640, h: 64 };
export const inR = (r, x, y) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
export function zoneAt(x, y) {
    for (const k in BD) { const b = BD[k]; if (inR(b, x, y)) { const wc = x >= b.x + b.w - 74 && x <= b.x + b.w - 14 && y >= b.y + 66 && y <= b.y + 92, kl = x >= b.x + 14 && x <= b.x + 74 && y >= b.y + 66 && y <= b.y + 92; return { n: b.n + (wc ? ', kamar mandi' : kl ? ', ruang kelas' : ', koridor'), ok: false } } }
    if (inR(PEN, x, y)) return { n: 'Pendopo (area merokok)', ok: true }; if (inR(TAM, x, y)) return { n: 'Taman', ok: false }; if (inR(PAR, x, y)) return { n: 'Parkiran', ok: false }; if (inR(RD, x, y)) return { n: 'Jalan dua arah', ok: false }; return { n: 'Halaman kampus', ok: false }
}
export const ROLE = { satpam: { c: '#2a3f6b', w: 130, l: 'satpam' }, dosen: { c: '#7a4f2a', w: 100, l: 'dosen' }, mhs: { c: '#2f7d6f', w: 70, l: 'mahasiswa' }, asma: { c: '#c0509a', w: 70, l: 'mahasiswi pengidap asma' }, ob: { c: '#d08a2a', w: 70, l: 'petugas kebersihan' }, perokok: { c: '#6a6a6a', w: 70, l: 'mahasiswa perokok' } };
export const WP = [[320, 240], [150, 240], [500, 240], [320, 60], [120, 60], [520, 60], [300, 205], [300, 275], [320, 150], [320, 330], [40, 230], [560, 250], [150, 440], [200, 425], [320, 390], [30, 395]];
export const SW = [[320, 60], [120, 60], [520, 60], [320, 240], [40, 240], [320, 390]];
export const BS = [[100, 60], [260, 70], [420, 70], [560, 66], [40, 420], [240, 455], [420, 420], [560, 420], [320, 345], [320, 170]], PS = [{ x: 120, y: 72 }, { x: 330, y: 72 }, { x: 540, y: 72 }, { x: 320, y: 196 }, { x: 320, y: 350 }, { x: 120, y: 264 }, { x: 480, y: 395 }, { x: 560, y: 430 }, { x: 275, y: 398 }, { x: 420, y: 445 }], BIN = { x: 195, y: 455 };
export const NL = [['satpam', 320, 60], ['satpam', 40, 225], ['dosen', 150, 240], ['dosen', 500, 240], ['mhs', 120, 440], ['mhs', 320, 330], ['mhs', 450, 150], ['mhs', 240, 130], ['asma', 160, 430], ['asma', 560, 250], ['ob', 320, 150], ['perokok', 560, 330], ['perokok', 120, 150], ['perokok', 450, 60], ['perokok', 200, 340], ['perokok', 560, 120], ['perokok', 40, 330]];

export function warnFor(z) { const n = z.n; return n.includes('kamar mandi') ? 'Kamar mandi: ruang sempit dan tertutup, asap terperangkap dan sulit keluar, tisu serta sampah mudah terbakar.' : n.includes('ruang kelas') ? 'Ruang kelas: asap menyebar lewat AC, detektor asap bisa berbunyi, dan kertas, kursi, serta tirai mudah terbakar.' : n.includes('koridor') ? 'Koridor: jalur keluar masuk gedung, asap cepat sampai ke kelas dan memicu alarm.' : n === 'Parkiran' ? 'Parkiran: rawan kebakaran! Puntung yang tertinggal pasti memicu api, dan bensin, oli, serta kendaraan sangat mudah terbakar.' : n === 'Taman' ? 'Taman: rumput kering dan daun mudah terbakar, puntung juga merusak tanaman.' : n === 'Jalan dua arah' ? 'Jalan kampus: asap dan puntung mengenai pejalan kaki yang lewat.' : n === 'Halaman kampus' ? 'Halaman: area ramai, asap langsung terhirup mahasiswa dan dosen di sekitar.' : 'Pendopo: boleh merokok, tetapi buang puntung ke tempat sampah dan jaga jarak dari orang lain.' }

// Jumlah target misi
export const NPOS = 6   // poster yang harus dipasang (tidak ada poster di pendopo)
export const NTEG = 4   // perokok yang harus ditegur

// Nama NPC acak
const NAMA_L = ['Montela', 'Humika', 'Jhon', 'Carlos', 'Ridho', 'Dimas', 'Yuven', 'Agus', 'David', 'Ilham', 'Restu', 'Raffa', 'Raffi', 'Fernandez', 'Yafi', 'Dansin', 'Ari', 'Axell', 'Josh', 'Surajan', 'Putra', 'Amran', 'Wahyu', 'Zaki']
const NAMA_P = ['Hamdiyah', 'Dewi', 'Rina', 'Nadia', 'Putri', 'Ayu', 'Maya', 'Indah', 'Citra', 'Lestari', 'Fitri', 'Anisa', 'Nur', 'Wulan', 'Tika', 'Dina', 'Salsa', 'Rani', 'Mega', 'Wati', 'Yuni', 'Lia', 'Vina', 'Intan', 'Surti']
const pick = (a) => a[(Math.random() * a.length) | 0]
export function makeName(role, used) {
    let n, t = 0
    do {
        const f = role === 'asma' || (role !== 'satpam' && Math.random() < 0.5)
        const pre = role === 'satpam' ? 'Pak ' : role === 'dosen' || role === 'ob' ? (f ? 'Bu ' : 'Pak ') : ''
        n = pre + pick(f ? NAMA_P : NAMA_L)
    } while (used.has(n) && ++t < 30)
    used.add(n)
    return n
}