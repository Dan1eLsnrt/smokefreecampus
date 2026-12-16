import { NPOS, NTEG } from '../game/data.js'

const pct = (v, m) => Math.min(100, Math.round((v / m) * 100))

export function ZoneBar({ hud }) {
  if (!hud) return <div className="zonebar" />
  const ok = hud.zone.ok
  return (
    <div className={'zonebar ' + (ok ? 'ok' : 'no')}>
      <span className="zone-dot" />
      <div className="zone-text">
        <small>{ok ? 'Boleh merokok' : 'Area bebas rokok'}</small>
        <strong>{hud.zone.n}</strong>
      </div>
      <span className="zone-tag">Berikutnya: {hud.nextClass || 'selesai'}</span>
    </div>
  )
}

// Peringatan per lokasi: melayang di atas peta supaya tata letak tidak bergeser.
export function WarnBanner({ hud }) {
  if (!hud || !hud.warn) return null
  return (
    <div className={'alert ' + (hud.warnOk ? 'ok' : 'no')}>
      <span aria-hidden="true">⚠️</span> {hud.warn}
    </div>
  )
}

// Ringkasan misi untuk layar HP.
export function MiniHud({ hud }) {
  const h = hud || { kelas: 0, tg: 0, bin: 0, pos: 0, cr: 0, disc: 100, v: 0, sick: 0, fire: 0 }
  const chip = (icon, v, m) => (
    <span className={'mchip' + (v >= m ? ' done' : '')}>{icon} {v}/{m}</span>
  )
  return (
    <div className="mini">
      <div className="chips">
        {chip('🎓', h.kelas, 3)}
        {chip('💬', h.tg, NTEG)}
        {chip('🗑️', h.bin, 5)}
        {chip('🪧', h.pos, NPOS)}
        {h.fire > 0 && <span className="mchip warn">🔥 {h.fire}</span>}
        {h.sick > 0 && <span className="mchip warn">😷 {h.sick}</span>}
        <span className="mchip next">{h.nextClass ? '→ ' + h.nextClass : 'Selesai'}</span>
      </div>
      <div className="mmeters">
        <div><span>Ingin merokok {h.cr}%</span><div className="meter"><i className={h.cr >= 85 ? 'danger' : ''} style={{ width: h.cr + '%' }} /></div></div>
        <div><span>Disiplin {h.disc}</span><div className="meter"><i className={h.disc <= 40 ? 'danger' : ''} style={{ width: h.disc + '%' }} /></div></div>
        <div className="viol">Pelanggaran {h.v}/3</div>
      </div>
    </div>
  )
}

function Mission({ title, sub, value, max }) {
  const done = value >= max
  return (
    <li className={'mission' + (done ? ' done' : '')}>
      <span className="check">{done ? '✓' : value + '/' + max}</span>
      <div className="mission-body">
        <div className="mission-title">{title}</div>
        <div className="mission-sub">{sub}</div>
      </div>
      <span className="mission-bar"><i style={{ width: pct(value, max) + '%' }} /></span>
    </li>
  )
}

export function Missions({ hud }) {
  const h = hud || { kelas: 0, tg: 0, bin: 0, pos: 0, held: 0 }
  return (
    <section className="card missions-card">
      <h3>Misi hari ini</h3>
      <ul className="missions">
        <Mission title="Ikuti 3 kelas" sub={h.nextClass ? 'Berikutnya: ' + h.nextClass : 'Semua kelas selesai'} value={h.kelas} max={3} />
        <Mission title={`Tegur ${NTEG} perokok`} sub="Sopan, ajak ke pendopo" value={h.tg} max={NTEG} />
        <Mission title="Kumpulkan 5 puntung" sub={h.held ? 'Membawa ' + h.held + ', buang di sampah' : 'Buang di sampah pendopo'} value={h.bin} max={5} />
        <Mission title={`Pasang ${NPOS} poster`} sub="Di titik P, bukan di pendopo" value={h.pos} max={NPOS} />
      </ul>
    </section>
  )
}

function Gauge({ label, value, danger }) {
  return (
    <div className="gauge">
      <div className="gauge-head"><span>{label}</span><b>{value}%</b></div>
      <div className="meter big"><i className={danger ? 'danger' : ''} style={{ width: value + '%' }} /></div>
    </div>
  )
}

export function Status({ hud, player }) {
  const h = hud || { cr: 0, disc: 100, v: 0, sick: 0, helped: 0, fire: 0 }
  return (
    <section className="card">
      <h3>Status {player || 'kamu'}</h3>
      <Gauge label="Keinginan merokok" value={h.cr} danger={h.cr >= 85} />
      <Gauge label="Poin disiplin" value={h.disc} danger={h.disc <= 40} />
      <div className="stats">
        <div className={'stat' + (h.v > 0 ? ' bad' : '')}><b>{h.v}/3</b><span>Pelanggaran</span></div>
        <div className={'stat' + (h.fire > 0 ? ' bad' : '')}><b>{h.fire || 0}</b><span>Api menyala</span></div>
        <div className={'stat' + (h.sick > 0 ? ' bad' : '')}><b>{h.sick || 0}</b><span>Sakit asap</span></div>
      </div>
    </section>
  )
}

export function Guide() {
  return (
    <section className="card guide">
      <h3>Panduan peta</h3>
      <ul className="legend">
        <li><i className="sw no" /> Area terlarang</li>
        <li><i className="sw ok" /> Pendopo (boleh)</li>
        <li><i className="sw goal" /> Tujuan kelas</li>
        <li><i className="sw poster">P</i> Titik poster</li>
      </ul>
      <p className="keys">Gerak <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> · Aksi <kbd>E</kbd> · Rokok <kbd>R</kbd> · Minum <kbd>F</kbd></p>
    </section>
  )
}
