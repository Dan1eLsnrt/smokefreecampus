import { BD, PEN, TAM, PAR, RD, ROLE, WP, SW, BS, PS, BIN, NL, NPOS, NTEG, makeName, zoneAt, warnFor } from './data.js'

export function createGame(canvas, cb, opt = {}) {
    const audio = opt.audio, player = opt.player || 'Mahasiswa'; const A = n => { if (audio) audio.sfx(n) };
    const g = canvas.getContext('2d');
    // Di HP tidak ada keyboard, jadi petunjuk memakai nama tombol di layar.
    const touch = window.matchMedia('(pointer: coarse)').matches;
    const KE = touch ? 'tombol Aksi' : 'E', KF = touch ? 'tombol Minum' : 'F';


    let st, npcs, parts, keys = {}; const joy = { x: 0, y: 0 }; let zoom = 1; let paused = false;
    const sh = a => a.slice().sort(() => Math.random() - .5);
    function init() {
        st = { x: 36, y: 240, cr: 20, cig: 0, wit: 0, cd: 0, v: 0, disc: 100, sick: 0, cur: 0, seq: sh(['A', 'B', 'C', 'D']).slice(0, 3), busy: false, over: false, t: 7, butts: sh(BS).slice(0, 5).map(b => ({ x: b[0], y: b[1], got: 0 })), posters: sh(PS).slice(0, NPOS).map(p => ({ ...p, on: 0 })), tg: 0, held: 0, bin: 0, pos: 0, msg: '', mf: 0, fires: [], helped: 0 };
        const used = new Set(); npcs = NL.map(n => ({ name: makeName(n[0], used), r: n[0], x: n[1], y: n[2], tx: n[1], ty: n[2], p: 60 + Math.random() * 120 | 0, h: 100, vuln: n[0] === 'asma' || n[0] === 'ob', alert: 0, say: 0, cd: 0 })); parts = []
    }
    const door = k => ({ x: BD[k].x + BD[k].w / 2, y: BD[k].y + BD[k].h - 6 });
    const show = m => { st.busy = true; cb.onModal(m) }, hide = () => { st.busy = false; cb.onModal(null) };
    function smoke() { if (st.busy || st.cig > 0) return; if (st.cr < 5) { return } st.cig = 300; st.wit = 0; st.by = null; A('puff') }
    function water() { if (st.busy || st.cd > 0) return; st.cr = Math.max(0, st.cr - 25); st.cd = 360; A('sip') }
    const inPen = (x, y) => x >= PEN.x - 10 && x <= PEN.x + PEN.w + 10 && y >= PEN.y - 14 && y <= PEN.y + PEN.h + 10;
    function npcLeave(n) {
        const z = zoneAt(n.x, n.y); if (n.dead || z.ok || inPen(n.x, n.y) || (st.fr || 0) < 1500) return;
        const c = z.n === 'Parkiran' ? .7 : z.n === 'Taman' ? .4 : z.n.startsWith('Gedung') ? .35 : .1;
        if (st.fires.filter(f => !f.out).length >= 2 || Math.random() > c) return;
        st.fires.push({ x: n.x, y: n.y, t: 0, hp: 5, out: 0, by: n.name, max: 900 }); A('fire'); toast('Api di ' + z.n + ' dari puntung ' + n.name + '! Segera padamkan.')
    }
    function endCig(z) {
        if (z.ok || inPen(st.x, st.y)) { toast('Rokok habis. Buang puntung di tempat sampah pendopo.'); return }
        const n = z.n, c = n === 'Parkiran' ? 1 : n === 'Taman' ? .45 : n.startsWith('Gedung') ? .4 : .12;
        if (Math.random() < c) { st.fires.push({ x: st.x, y: st.y, t: 0, hp: 5, out: 0 }); toast('Puntungmu memicu api! Dekati api lalu tekan ' + KE + ' berulang kali.'); A('fire') }
    }
    function fireTick() { for (const f of st.fires) { if (f.out) continue; if (inPen(f.x, f.y)) { f.out = 1; continue } f.t++; if (f.t % 50 === 1) A('crackle'); if (f.t > 420 && f.t % 30 === 0) A('beep'); for (const n of npcs) if (!n.dead && Math.hypot(n.x - f.x, n.y - f.y) < 40) n.h = Math.max(10, n.h - .05 * (n.vuln ? 2 : 1)); if (f.t >= (f.max || 600)) { st.byName = f.by; end(f.by ? 'apinpc' : 'api'); return } } }
    function viol(z) {
        const wm = warnFor(z); st.v++; st.disc = Math.max(0, st.disc - 20); st.cig = 0; A('warn');
        const fx = z.n === 'Parkiran' && !inPen(st.x, st.y) ? ['🔥 Rokokmu terjatuh dan memicu api di parkiran! Segera padamkan dengan ' + (touch ? KE : 'tombol E') + '.'] : [];
        if (fx.length) { st.fires.push({ x: st.x, y: st.y, t: 0, hp: 5, out: 0 }); A('fire') }
        const by = st.by ? ' oleh **' + st.by.name + '** (' + ROLE[st.by.r].l + ')' : ' (alarm detektor asap berbunyi)';
        if (st.v === 1) show({ title: 'Peringatan Lisan untuk ' + player, tone: 'bad', paras: ['Kamu kedapatan merokok di **' + z.n + '**' + by + '. Rokokmu disita dan kamu mendapat peringatan lisan.', '⚠ ' + wm, 'Pelanggaran berulang akan dikenai sanksi yang lebih berat.', ...fx], button: { label: 'Mengerti', onClick: hide } });
        else if (st.v === 2) show({ title: 'Surat Peringatan Tertulis (SP)', tone: 'bad', paras: ['Ini pelanggaran kedua di **' + z.n + '**' + by + '. ' + player + ' menerima surat peringatan tertulis dan poin disiplin dipotong.', '⚠ ' + wm, '**Satu pelanggaran lagi, kamu akan diskors (cuti paksa).**', ...fx], button: { label: 'Mengerti', onClick: hide } });
        else show({ title: 'Pelanggaran ketiga', tone: 'bad', paras: ['Kamu kembali kedapatan merokok di area terlarang' + by + '.'], button: { label: 'Lanjut', onClick: () => end('skors') } })
    }
    function enter(k) {
        A('bell'); st.cur++; st.cr = Math.min(100, st.cr + 20); st.t++; st.y = door(k).y + 35;
        show({ title: 'Kuliah di ' + BD[k].n + ' selesai', tone: 'good', paras: ['Kamu mengikuti kuliah (' + st.cur + '/3). Pukul ' + String(st.t).padStart(2, '0') + ':00. Keinginan merokok naik lagi. Ingat: merokok hanya di pendopo.'], button: { label: 'Lanjut', onClick: () => { hide(); chk() } } })
    }
    function update() {
        const z = zoneAt(st.x, st.y), sp = 2.4 * (st.cig > 0 ? .6 : 1) * (st.cr >= 100 ? .75 : 1);
        let dx = (keys.right || keys.d ? 1 : 0) - (keys.left || keys.a ? 1 : 0), dy = (keys.down || keys.s ? 1 : 0) - (keys.up || keys.w ? 1 : 0); if (dx && dy) { dx *= .7; dy *= .7 }
        if (joy.x || joy.y) { dx = joy.x; dy = joy.y }
        st.x = Math.min(628, Math.max(12, st.x + dx * sp)); st.y = Math.min(470, Math.max(16, st.y + dy * sp));
        st.fr = (st.fr || 0) + 1; st.cr = Math.min(100, st.cr + .022); if (st.cd > 0) st.cd--;

        parts.forEach(p => { p.x += p.vx; p.y += p.vy; p.l-- }); parts = parts.filter(p => p.l > 0);
        const R = 60; let exposed = new Set();
        if (st.cig > 0) {
            st.cig--; st.cr = Math.max(0, st.cr - .2); if (st.cig === 0) endCig(z); if (st.cig % 4 === 0) parts.push({ x: st.x + Math.random() * 10 - 5, y: st.y - 10, l: 70, vx: Math.random() - .5, vy: -.4 - Math.random() * .4 });
            for (const n of npcs) {
                if (n.dead) continue; const d = Math.hypot(n.x - st.x, n.y - st.y); if (d < R) {
                    exposed.add(n); n.h -= .2 * (n.vuln ? 2.4 : 1) * (1 - d / R * .5) * (z.ok ? .4 : 1);
                    if (n.h < 55 && !n.sick) { n.sick = 1; st.sick++; n.say = 150; A('cough'); toast(n.name + ' sakit terkena asap. Segera tolong!') }
                    if (n.h <= 0) { n.dead = 1; st.killed = n; return die(n) }
                }
            }
            if (!z.ok && !st.wit && z.n.startsWith('Gedung') && st.cig <= 200) { st.wit = 1; st.by = null; A('alarm'); return viol(z) }
            if (!z.ok && !st.wit && st.cig % 12 === 0) { const w = npcs.find(n => !n.dead && n.r !== 'perokok' && n.h >= 35 && Math.hypot(n.x - st.x, n.y - st.y) < ROLE[n.r].w); if (w) { w.alert = 100; st.wit = 1; st.by = w; return viol(z) } }
        }
        for (const n of npcs) {
            if (n.dead) continue; if (n.cd > 0) n.cd--; if (!exposed.has(n)) n.h = Math.min(100, n.h + .02); if (n.alert > 0) n.alert--; if (n.say > 0) n.say--; if (n.h < 35) continue;
            if (n.p > 0) { n.p--; if (n.p === 0) { if (n.r === 'perokok') npcLeave(n); const l = n.r === 'satpam' ? SW : WP, w = l[Math.random() * l.length | 0]; n.tx = w[0]; n.ty = w[1] } }
            else { const d = Math.hypot(n.tx - n.x, n.ty - n.y); if (d < 3) n.p = 120 + Math.random() * 180 | 0; else { n.x += (n.tx - n.x) / d * .7; n.y += (n.ty - n.y) / d * .7 } }
        }
        const k = st.seq[st.cur]; if (k) { const dr = door(k); if (Math.hypot(dr.x - st.x, dr.y - st.y) < 26) enter(k) } fireTick(); pickups()
    }
    const toast = m => { st.msg = m; st.mf = 200 };
    const allDone = () => st.cur >= 3 && st.tg >= NTEG && st.bin >= 5 && st.pos >= NPOS;
    const chk = () => { if (!st.busy && !st.over && allDone()) end('selesai') };
    function pickups() {
        for (const b of st.butts) if (!b.got && Math.hypot(b.x - st.x, b.y - st.y) < 16) { b.got = 1; st.held++; A('pickup'); toast('Puntung dipungut. Buang di tempat sampah pendopo.') }
        if (st.held > 0 && Math.hypot(BIN.x - st.x, BIN.y - st.y) < 26) { st.bin += st.held; st.held = 0; A('bin'); toast('Puntung dibuang (' + st.bin + '/5)'); chk() }
    }
    function nearIt() {
        for (const f of st.fires) if (!f.out && Math.hypot(f.x - st.x, f.y - st.y) < 32) return { x: f.x, y: f.y, l: 'padamkan api', f };
        for (const n of npcs) if (!n.dead && n.h < 55 && Math.hypot(n.x - st.x, n.y - st.y) < 34) return { x: n.x, y: n.y, l: 'tolong ' + n.name, n, help: true }; for (const p of st.posters) if (!p.on && Math.hypot(p.x - st.x, p.y - st.y) < 28) return { x: p.x, y: p.y, l: 'pasang poster', p };
        for (const n of npcs) if (n.r === 'perokok' && !n.dead && n.p > 0 && n.cd <= 0 && Math.hypot(n.x - st.x, n.y - st.y) < 32) return { x: n.x, y: n.y, l: 'tegur ' + n.name, n }
    }
    function act() {
        if (st.busy || st.over) return; const it = nearIt(); if (!it) return;
        if (it.f) { it.f.hp--; if (it.f.hp <= 0) { it.f.out = 1; A('splash'); if (it.f.by) { st.disc = Math.min(100, st.disc + 5); st.stopped = (st.stopped || 0) + 1; toast('Api padam. Kamu mencegah kebakaran dari puntung ' + it.f.by + '! (+5 disiplin)') } else { st.disc = Math.max(0, st.disc - 10); toast('Api padam. Jangan buang puntung sembarangan! (-10 disiplin)') } } else { A('spray'); toast('Memadamkan api... tekan ' + KE + ' lagi (' + it.f.hp + ')') } return }
        if (it.help) {
            const n = it.n, fa = n.h < 35;
            const O = sh([['Bawa ke tempat berudara segar dan beri minum.', 1, 'Tepat. Udara segar dan air membantu ' + n.name + ' pulih.'], [fa ? 'Panggil petugas klinik kampus.' : 'Minta ' + n.name + ' duduk dan beristirahat.', 1, fa ? 'Tepat. Orang yang pingsan perlu ditangani petugas medis.' : 'Tepat. Istirahat membuat napasnya kembali normal.'], ['Pura-pura tidak melihat.', 0, 'Orang yang sesak karena asap perlu ditolong segera, bukan dibiarkan.']]);
            show({
                title: n.name + ' sakit karena asap', paras: ['**' + n.name + '** (' + ROLE[n.r].l + ') ' + (fa ? 'pingsan' : 'batuk dan sesak napas') + ' setelah terkena asap rokok. Apa yang kamu lakukan?'], options: O.map(o => ({
                    label: o[0], onSelect: () => {
                        if (o[1]) { n.h = 75; n.sick = 0; n.say = 0; st.helped++; st.disc = Math.min(100, st.disc + 5) } else st.disc = Math.max(0, st.disc - 10);
                        A(o[1] ? 'good' : 'bad'); show({ title: o[1] ? 'Kamu menolong ' + n.name : 'Kurang tepat', tone: o[1] ? 'good' : 'bad', paras: [o[2]], button: { label: 'Lanjut', onClick: () => { hide(); chk() } } })
                    }
                }))
            }); return
        }
        if (it.p) { it.p.on = 1; st.pos++; A('poster'); toast('Poster larangan merokok terpasang (' + st.pos + '/' + NPOS + ')'); chk(); return }
        const n = it.n, z = zoneAt(n.x, n.y); n.cd = 900;
        const O = sh(z.ok ? [['Membiarkan dan menjaga jarak.', 1, 'Tepat. Pendopo adalah area merokok, tidak ada yang perlu ditegur.'], ['Menegurnya agar berhenti.', 0, 'Pendopo memang disediakan untuk merokok.'], ['Mengajaknya berdebat soal rokok.', 0, 'Perdebatan tidak perlu di area yang memang diperbolehkan.']] : [['Menegur dengan sopan dan mengajaknya ke pendopo.', 1, 'Tepat. Kamu menegakkan aturan dengan cara yang baik.'], ['Pura-pura tidak melihat.', 0, 'Pembiaran membuat pelanggaran terasa wajar.'], ['Membentak dan mempermalukannya.', 0, 'Cara kasar memicu konflik, bukan kepatuhan.']]);
        show({
            title: 'Perokok di ' + z.n, paras: ['**' + n.name + '** sedang merokok di sini. Apa yang kamu lakukan?'], options: O.map(o => ({
                label: o[0], onSelect: () => {
                    if (o[1] && !z.ok) { st.tg++; n.tx = 150; n.ty = 440; n.p = 0 } if (!o[1]) st.disc = Math.max(0, st.disc - 5);
                    A(o[1] ? 'good' : 'bad'); show({ title: o[1] ? 'Keputusan tepat' : 'Kurang tepat', tone: o[1] ? 'good' : 'bad', paras: [o[2]], button: { label: 'Lanjut', onClick: () => { hide(); chk() } } })
                }
            }))
        })
    }
    function drawItems() {
        st.fires.forEach(f => { if (f.out) return; g.font = (18 + f.t / 40 | 0) + 'px Nunito, sans-serif'; g.fillText('🔥', f.x - 10, f.y + 8); g.fillStyle = '#d9534f'; g.fillRect(f.x - 14, f.y + 14, 28 * (1 - f.t / (f.max || 600)), 3) }); st.butts.forEach(b => { if (b.got) return; g.fillStyle = '#f3e9d8'; g.fillRect(b.x - 4, b.y - 1, 8, 3); g.fillStyle = '#ff8a3d'; g.fillRect(b.x + 4, b.y - 1, 2, 3) });
        st.posters.forEach(p => { if (p.on) { g.fillStyle = '#fff'; g.fillRect(p.x - 9, p.y - 9, 18, 18); g.font = '12px Nunito, sans-serif'; g.fillText('🚭', p.x - 7, p.y + 5) } else { g.fillStyle = '#ffd23f'; g.fillRect(p.x - 8, p.y - 8, 16, 16); g.fillStyle = '#1c2530'; g.font = 'bold 11px Nunito, sans-serif'; g.fillText('P', p.x - 4, p.y + 4) } });
        g.fillStyle = '#3a4450'; g.fillRect(BIN.x - 7, BIN.y - 8, 14, 16); g.fillStyle = '#1c2530'; g.font = '9px Nunito, sans-serif'; g.fillText('Sampah', BIN.x - 16, BIN.y + 20);
        npcs.forEach(n => { if (n.r === 'perokok' && n.p > 0 && !n.dead) { g.fillStyle = 'rgba(160,160,160,.6)'; g.beginPath(); g.arc(n.x + 9, n.y - 16 - (Date.now() / 70 % 9), 4, 0, 7); g.fill() } })
    }
    function over() { const it = nearIt(); if (it && !st.busy) { g.fillStyle = '#fff'; g.font = 'bold 10px Nunito, sans-serif'; const tw = g.measureText((touch ? 'Aksi: ' : 'E: ') + it.l).width + 10; g.fillRect(it.x - tw / 2, it.y - 38, tw, 15); g.fillStyle = '#1c2530'; g.fillText((touch ? 'Aksi: ' : 'E: ') + it.l, it.x - tw / 2 + 5, it.y - 27) } }
    function toastDraw() { if (st.mf > 0) { st.mf--; g.fillStyle = 'rgba(0,0,0,.72)'; g.fillRect(100, 452, 440, 22); g.fillStyle = '#fff'; g.font = '12px Nunito, sans-serif'; g.fillText(st.msg, 110, 467) } }
    function die(n) { A('death'); show({ title: 'Korban jatuh', tone: 'bad', paras: ['Asap rokokmu terhirup **' + n.name + '** (' + ROLE[n.r].l + ') di sekitarmu hingga ia tidak selamat (adegan simulasi).'], button: { label: 'Lanjut', onClick: () => end('do') } }) }
    function end(t) {
        st.over = true; A(t === 'selesai' ? 'win' : 'lose'); const sc = Math.max(0, st.cur * 30 + st.disc - st.sick * 10 + st.tg * 25 + st.pos * 10 + st.bin * 8 + st.helped * 15 + (st.stopped || 0) * 20);
        const I = {
            selesai: ['Hari kuliah selesai', (st.v === 0 && st.sick === 0 ? 'Mahasiswa Teladan' : st.v <= 1 ? 'Cukup Taat Aturan' : 'Perlu Evaluasi'), 'Kamu menyelesaikan semua misi hari ini.'],
            apinpc: ['Kebakaran di kampus', 'Misi gagal', 'Api dari puntung ' + (st.byName || 'seorang perokok') + ' tidak segera dipadamkan dan membakar area kampus. Menegur perokok sebelum ia pergi bisa mencegahnya.'], api: ['Dikeluarkan: kebakaran di kampus', 'Sanksi terberat', 'Puntung yang tidak dipadamkan memicu kebakaran. Bahayanya bagi warga kampus membuatmu dikeluarkan dan perkaranya diproses sesuai aturan.'], skors: ['Skorsing: cuti paksa satu semester', 'Sanksi berat', 'Pelanggaran berulang membuatmu diskors dan tidak boleh mengikuti perkuliahan selama satu semester.'],
            do: ['Dikeluarkan dari kampus (Drop Out)', 'Sanksi terberat', 'Asap rokokmu menyebabkan korban jiwa, sehingga kamu dikeluarkan dari kampus dan perkaranya diproses sesuai aturan.']
        }[t];
        if (cb.onEnd) cb.onEnd({ outcome: t, score: sc, violations: st.v, sick: st.sick, helped: st.helped, stopped: st.stopped || 0, classes: st.cur }); show({ end: true, title: I[0], tone: t === 'selesai' ? 'good' : 'bad', paras: ['**' + player + '**: **' + I[1] + '**', I[2], 'Pelanggaran: ' + st.v + ' · Orang yang sakit akibat asap: ' + st.sick + ' · Orang yang kamu tolong: ' + st.helped + ' · Kebakaran dicegah: ' + (st.stopped || 0) + ' · Skor: ' + sc, 'Di lingkungan kampus, asap rokok mengganggu mahasiswa, dosen, dan staf, sedangkan puntung bisa memicu kebakaran di gedung, parkiran, maupun taman. Merokok hanya di area yang ditetapkan, yaitu pendopo.'], small: 'Semua kejadian di game ini simulasi. Sanksi nyata mengikuti aturan resmi kampus.', button: { label: 'Main lagi', onClick: () => { init(); hide() } } })
    }
    function label(t, x, y, c) { g.font = 'bold 8px Nunito, sans-serif'; g.textAlign = 'center'; g.lineWidth = 2.5; g.strokeStyle = 'rgba(0,0,0,.75)'; g.strokeText(t, x, y); g.fillStyle = c; g.fillText(t, x, y); g.textAlign = 'left' }
    function tree(x, y) { g.fillStyle = '#2f6b3a'; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); g.fillStyle = '#5a3d22'; g.fillRect(x - 2, y + 8, 4, 6) }
    function bld(k, col) {
        const b = BD[k]; g.fillStyle = col; g.fillRect(b.x, b.y, b.w, b.h); g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(b.x, b.y, b.w, 20); g.fillStyle = '#fff'; g.font = 'bold 12px Nunito, sans-serif'; g.fillText(b.n + '  🚭', b.x + 8, b.y + 15);
        for (let i = 0; i < 5; i++) { g.fillStyle = '#cfe3f5'; g.fillRect(b.x + 14 + i * 48, b.y + 34, 32, 22) } g.fillStyle = '#f3e9d8'; g.fillRect(b.x + 14, b.y + 66, 60, 26); g.fillStyle = '#bcd7ee'; g.fillRect(b.x + b.w - 74, b.y + 66, 60, 26);
        g.fillStyle = '#1c2530'; g.font = '10px Nunito, sans-serif'; g.fillText('Kelas', b.x + 30, b.y + 83); g.fillText('Kamar mandi', b.x + b.w - 70, b.y + 83); g.fillStyle = '#5a3d22'; g.fillRect(b.x + b.w / 2 - 10, b.y + b.h - 22, 20, 22)
    }
    function person(x, y, c, dead) { if (dead) { g.fillStyle = '#777'; g.fillRect(x - 9, y - 3, 18, 7); g.fillStyle = '#e0c9b0'; g.fillRect(x + 7, y - 4, 6, 7); return } g.fillStyle = c; g.fillRect(x - 7, y - 7, 14, 14); g.fillStyle = '#f2c9a0'; g.fillRect(x - 4, y - 14, 8, 8) }
    function draw() {
        g.fillStyle = '#8fbf7f'; g.fillRect(0, 0, 640, 480);
        g.fillStyle = '#b9b9b9'; g.fillRect(PAR.x, PAR.y, PAR.w, PAR.h); g.strokeStyle = '#fff'; g.lineWidth = 2; for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(30 + i * 50, 16); g.lineTo(30 + i * 50, 60); g.stroke() }
        [[45, '#c0392b'], [145, '#2e6db4'], [345, '#e2b53a'], [445, '#444'], [545, '#2f7d6f']].forEach(c => { g.fillStyle = c[1]; g.fillRect(c[0] - 12, 28, 24, 16) }); g.fillStyle = '#1c2530'; g.font = 'bold 12px Nunito, sans-serif'; g.fillText('Parkiran  🚭', 14, 80);
        bld('C', '#d98f7f'); bld('D', '#d9a77f');
        g.fillStyle = '#555'; g.fillRect(RD.x, RD.y, RD.w, RD.h); g.strokeStyle = '#e8d34a'; g.setLineDash([14, 10]); g.beginPath(); g.moveTo(0, 240); g.lineTo(640, 240); g.stroke(); g.setLineDash([]);
        g.fillStyle = '#fff'; g.font = '10px Nunito, sans-serif'; g.fillText('Jalan dua arah', 270, 263);

        bld('A', '#d98f7f'); bld('B', '#d9a77f');
        g.fillStyle = '#7fb56f'; g.fillRect(TAM.x, TAM.y, TAM.w, TAM.h); tree(25, 400); tree(240, 400); tree(30, 460); tree(245, 462);
        g.fillStyle = '#e8a0b8';[[45, 440], [225, 445], [50, 415], [230, 418]].forEach(f => { g.beginPath(); g.arc(f[0], f[1], 3, 0, 7); g.fill() });
        g.fillStyle = '#e6dcc0'; g.fillRect(PEN.x, PEN.y, PEN.w, PEN.h); g.fillStyle = '#8a5a2b'; g.fillRect(PEN.x - 6, PEN.y - 6, PEN.w + 12, 16); g.fillStyle = '#fff'; g.font = 'bold 11px Nunito, sans-serif'; g.fillText('Pendopo 🚬', PEN.x + 34, PEN.y + 6);
        g.fillStyle = '#1c2530'; g.font = 'bold 10px Nunito, sans-serif'; g.fillText('Taman 🚭', TAM.x + 4, TAM.y + TAM.h - 4);
        g.fillStyle = '#8b8b8b'; g.fillRect(0, 200, 16, 14); g.fillRect(0, 266, 16, 14); g.fillStyle = '#fff'; g.font = 'bold 10px Nunito, sans-serif'; g.fillText('Gerbang depan', 20, 262); tree(330, 420); tree(600, 420);
        const k = st.seq[st.cur]; if (k) { const d = door(k), p = Math.sin(Date.now() / 200) * 3; g.strokeStyle = '#ffd23f'; g.lineWidth = 3; g.beginPath(); g.arc(d.x, d.y, 16 + p, 0, 7); g.stroke(); g.fillStyle = '#ffd23f'; g.font = 'bold 11px Nunito, sans-serif'; g.lineWidth = 3; g.strokeStyle = '#1c2530'; g.strokeText('Tujuan', d.x - 18, d.y - 22); g.fillText('Tujuan', d.x - 18, d.y - 22) }
        drawItems(); parts.forEach(p => { g.fillStyle = 'rgba(235,235,235,' + p.l / 110 + ')'; g.beginPath(); g.arc(p.x, p.y, 6 + (70 - p.l) / 9, 0, 7); g.fill() });
        npcs.forEach(n => {
            person(n.x, n.y, ROLE[n.r].c, n.dead); if (n.dead) return; label(n.name, n.x, n.y + 22, n.r === 'perokok' ? '#ffb4a8' : n.r === 'satpam' ? '#a8c4ff' : '#ffffff');
            if (n.vuln) { g.fillStyle = '#4aa3df'; g.fillRect(n.x - 2, n.y - 18, 4, 4) }
            if (n.h < 100) { g.fillStyle = '#333'; g.fillRect(n.x - 10, n.y + 10, 20, 3); g.fillStyle = n.h > 55 ? '#4cc39b' : n.h > 30 ? '#e2b53a' : '#d9534f'; g.fillRect(n.x - 10, n.y + 10, 20 * n.h / 100, 3) }
            g.font = '13px Nunito, sans-serif'; if (n.alert > 0) g.fillText('❗', n.x - 6, n.y - 18); else if (n.h < 35) g.fillText('😵', n.x - 8, n.y - 16); else if (n.h < 55) g.fillText('😷', n.x - 8, n.y - 16)
        });
        person(st.x, st.y, '#2b4c8c'); label(player, st.x, st.y - 19, '#7dffcb'); if (st.cig > 0) { g.fillStyle = '#fff'; g.fillRect(st.x + 6, st.y - 6, 6, 2); g.fillStyle = '#ff6a3d'; g.fillRect(st.x + 12, st.y - 6, 2, 2) }
    }
    let lastHud = '';
    function hud() {
        const z = zoneAt(st.x, st.y);
        const h = { nextClass: st.seq[st.cur] ? BD[st.seq[st.cur]].n : null, kelas: st.cur, tg: st.tg, bin: st.bin, pos: st.pos, held: st.held, v: st.v, disc: st.disc, zone: { n: z.n, ok: z.ok }, warn: st.cig > 0 ? warnFor(z) : null, warnOk: z.ok, cr: Math.round(st.cr), sick: npcs.filter(n => !n.dead && n.h < 55).length, helped: st.helped || 0, fire: st.fires.filter(f => !f.out).length };
        const j = JSON.stringify(h); if (j !== lastHud) { lastHud = j; cb.onHud(h) }
    }
    function showIntro() { show({ title: 'Halo, ' + player + '!', paras: ['Kamu masuk lewat gerbang depan. Misi hari ini: ikuti **3 kelas** (lingkaran kuning), **tegur ' + NTEG + ' perokok** dengan sopan (' + KE + '), **kumpulkan 5 puntung** lalu buang di tempat sampah pendopo, dan **pasang ' + NPOS + ' poster** larangan merokok di titik P (' + KE + '). Keinginan merokok naik terus. Di area bebas rokok (gedung, taman, jalan, parkiran, halaman), merokok akan ketahuan jika ada satpam, dosen, atau mahasiswa yang melihat. Sanksi: **peringatan lisan, surat peringatan, lalu skorsing**. Jika asapmu membuat seseorang meninggal, kamu **dikeluarkan**.', 'Hanya **pendopo** (depan Gedung A) yang boleh untuk merokok, itu pun tetap jaga jarak dari orang lain. Alternatif sehat: minum air atau permen (' + KF + '). Puntung yang jatuh bisa memicu api: padamkan dengan ' + KE + '. Orang yang sakit karena asapmu bisa ditolong dengan ' + KE + '. Perokok yang pergi meninggalkan puntung bisa memicu api, jadi tegur mereka lebih dulu.'], button: { label: 'Mulai', onClick: hide } }) }
    let raf = 0;
    function resize() { const dpr = Math.min(window.devicePixelRatio || 1, 2.5), w = Math.round(canvas.clientWidth * dpr); if (w > 0 && canvas.width !== w) { canvas.width = w; canvas.height = Math.round(w * .75) } }
    function cam() { if (zoom <= 1) return; const vw = 640 / zoom, vh = 480 / zoom, cx = Math.min(640 - vw, Math.max(0, st.x - vw / 2)), cy = Math.min(480 - vh, Math.max(0, st.y - vh / 2)); g.scale(zoom, zoom); g.translate(-cx, -cy) }
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null; if (ro) ro.observe(canvas); resize();
    function loop() { if (!st.busy && !st.over && !paused) update(); const sc = canvas.width / 640; g.setTransform(sc, 0, 0, sc, 0, 0); g.save(); cam(); draw(); over(); g.restore(); toastDraw(); hud(); raf = requestAnimationFrame(loop) }
    const MAP = { arrowleft: 'left', arrowright: 'right', arrowup: 'up', arrowdown: 'down' };
    const onDown = e => { if (e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toLowerCase(); if (MAP[k] || k === ' ') e.preventDefault(); if (MAP[k]) keys[MAP[k]] = 1; else if (k === 'r') smoke(); else if (k === 'f') water(); else if (k === 'e') act(); else keys[k] = 1 };
    const onUp = e => { const k = e.key.toLowerCase(); keys[MAP[k] || k] = 0 };
    addEventListener('keydown', onDown); addEventListener('keyup', onUp);
    init(); showIntro(); loop();
    return { smoke, water, act, setKey: (k, v) => { keys[k] = v }, setAxis: (x, y) => { joy.x = x; joy.y = y }, setZoom: (z) => { zoom = z }, setPaused: (v) => { paused = v }, restart: () => { init(); hide() }, destroy: () => { cancelAnimationFrame(raf); if (ro) ro.disconnect(); removeEventListener('keydown', onDown); removeEventListener('keyup', onUp) } }

}