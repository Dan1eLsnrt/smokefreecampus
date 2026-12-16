// Musik latar dan efek suara dibuat langsung dengan Web Audio API (tanpa file audio).
export function createAudio() {
  let ctx = null, master, musicGain, sfxGain, noiseBuf
  let timer = null, nextTime = 0, step = 0
  let musicOn = true, sfxOn = true

  const ensure = () => {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext
      if (!AC) return null
      ctx = new AC()
      master = ctx.createGain(); master.gain.value = 0.9; master.connect(ctx.destination)
      musicGain = ctx.createGain(); musicGain.gain.value = musicOn ? 0.13 : 0; musicGain.connect(master)
      sfxGain = ctx.createGain(); sfxGain.gain.value = sfxOn ? 0.6 : 0; sfxGain.connect(master)
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
      const d = noiseBuf.getChannelData(0)
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
    }
    if (ctx.state === 'suspended') ctx.resume()
    return ctx
  }

  const tone = (f, t, d, type = 'square', vol = 0.2, to, dest) => {
    const o = ctx.createOscillator(), g = ctx.createGain()
    o.type = type
    o.frequency.setValueAtTime(f, t)
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + d)
    g.gain.setValueAtTime(vol, t)
    g.gain.exponentialRampToValueAtTime(0.001, t + d)
    o.connect(g); g.connect(dest || sfxGain)
    o.start(t); o.stop(t + d + 0.03)
  }
  const noise = (t, d, vol, f0, f1, kind = 'lowpass', dest) => {
    const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain()
    s.buffer = noiseBuf
    fl.type = kind
    fl.frequency.setValueAtTime(f0, t)
    if (f1) fl.frequency.exponentialRampToValueAtTime(f1, t + d)
    g.gain.setValueAtTime(vol, t)
    g.gain.exponentialRampToValueAtTime(0.001, t + d)
    s.connect(fl); fl.connect(g); g.connect(dest || sfxGain)
    s.start(t); s.stop(t + d + 0.03)
  }

  const SFX = {
    click: (t) => tone(660, t, 0.05, 'square', 0.1),
    puff: (t) => { noise(t, 0.55, 0.35, 1800, 300); tone(140, t, 0.2, 'sine', 0.1) },
    sip: (t) => { tone(500, t, 0.08, 'sine', 0.2, 800); tone(700, t + 0.09, 0.08, 'sine', 0.2, 1000) },
    warn: (t) => { tone(220, t, 0.25, 'sawtooth', 0.25, 110); tone(220, t + 0.28, 0.35, 'sawtooth', 0.25, 90) },
    alarm: (t) => { for (let i = 0; i < 6; i++) tone(i % 2 ? 660 : 880, t + i * 0.16, 0.14, 'square', 0.2) },
    good: (t) => [523, 659, 784].forEach((f, i) => tone(f, t + i * 0.08, 0.18, 'triangle', 0.3)),
    bad: (t) => tone(300, t, 0.3, 'sawtooth', 0.22, 120),
    cough: (t) => { tone(160, t, 0.08, 'square', 0.18, 90); tone(150, t + 0.12, 0.08, 'square', 0.18, 80); noise(t, 0.2, 0.2, 900, 300) },
    pickup: (t) => { tone(880, t, 0.07, 'square', 0.16); tone(1175, t + 0.07, 0.09, 'square', 0.16) },
    bin: (t) => { tone(200, t, 0.12, 'triangle', 0.35, 100); noise(t, 0.12, 0.2, 800, 200) },
    poster: (t) => { tone(150, t, 0.1, 'square', 0.28, 70); tone(988, t + 0.1, 0.1, 'square', 0.16); tone(1319, t + 0.18, 0.14, 'square', 0.16) },
    bell: (t) => [988, 1319].forEach((f, i) => tone(f, t + i * 0.14, 0.5, 'sine', 0.3)),
    fire: (t) => noise(t, 0.7, 0.4, 3000, 400, 'bandpass'),
    crackle: (t) => { for (let i = 0; i < 3; i++) noise(t + i * 0.08, 0.05, 0.25, 4000, 1500, 'highpass') },
    beep: (t) => tone(1000, t, 0.08, 'square', 0.18),
    spray: (t) => noise(t, 0.15, 0.3, 3500, 1500, 'highpass'),
    splash: (t) => noise(t, 0.6, 0.45, 5000, 600, 'highpass'),
    death: (t) => tone(330, t, 1.2, 'sawtooth', 0.28, 55),
    win: (t) => { [523, 659, 784, 1047].forEach((f, i) => tone(f, t + i * 0.12, 0.3, 'square', 0.2)); tone(1047, t + 0.5, 0.6, 'triangle', 0.28) },
    lose: (t) => [392, 370, 349, 330].forEach((f, i) => tone(f, t + i * 0.2, 0.35, 'sawtooth', 0.2)),
  }

  // Musik latar: bass + melodi pentatonik + hi-hat, 32 langkah berulang.
  const MEL = [0, -1, 2, -1, 3, 2, -1, 1, 0, -1, 2, -1, 4, 3, -1, 2, 1, -1, 3, -1, 4, 3, -1, 2, 3, 2, 1, -1, 0, -1, -1, -1]
  const NOTES = [523.25, 587.33, 659.25, 783.99, 880]
  const ROOTS = [130.81, 110, 87.31, 98]
  const DUR = 60 / 112 / 2
  const playStep = (i, t) => {
    if (i % 2 === 0) tone(ROOTS[(i >> 3) % 4], t, DUR * 1.8, 'triangle', 0.55, undefined, musicGain)
    if (MEL[i] >= 0) tone(NOTES[MEL[i]], t, DUR * 0.9, 'square', 0.16, undefined, musicGain)
    if (i % 2 === 1) noise(t, 0.04, 0.12, 7000, undefined, 'highpass', musicGain)
  }
  const schedule = () => {
    while (nextTime < ctx.currentTime + 0.25) {
      playStep(step, nextTime)
      nextTime += DUR
      step = (step + 1) % 32
    }
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => {
      if (!ctx) return
      if (document.hidden) ctx.suspend()
      else ctx.resume()
    })
  }

  return {
    start() {
      if (!ensure() || timer) return
      nextTime = ctx.currentTime + 0.1
      timer = setInterval(schedule, 80)
    },
    sfx(name) {
      if (!sfxOn || !ensure()) return
      const f = SFX[name]
      if (f) f(ctx.currentTime)
    },
    setMusic(on) {
      musicOn = on
      if (musicGain) musicGain.gain.setTargetAtTime(on ? 0.13 : 0, ctx.currentTime, 0.05)
    },
    setSfx(on) {
      sfxOn = on
      if (sfxGain) sfxGain.gain.setTargetAtTime(on ? 0.6 : 0, ctx.currentTime, 0.05)
    },
  }
}