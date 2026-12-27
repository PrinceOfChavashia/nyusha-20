const soundEnabled = ref(true)
let ctx: AudioContext | null = null

function getCtx(): AudioContext | null {
  if (import.meta.server || !soundEnabled.value) return null
  if (!ctx) {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext
    if (AudioCtx) ctx = new AudioCtx()
  }
  if (ctx && ctx.state === 'suspended') {
    ctx.resume().catch(() => {})
  }
  return ctx
}

export function useSound() {
  const toggleSound = () => {
    soundEnabled.value = !soundEnabled.value
    if (soundEnabled.value) playPop()
  }

  const playPop = (freq = 520) => {
    const c = getCtx()
    if (!c) return
    const osc = c.createOscillator()
    const g = c.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(freq, c.currentTime)
    osc.frequency.exponentialRampToValueAtTime(freq * 1.45, c.currentTime + 0.08)
    g.gain.setValueAtTime(0.08, c.currentTime)
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.11)
    osc.connect(g).connect(c.destination)
    osc.start()
    osc.stop(c.currentTime + 0.12)
  }

  const playError = () => {
    const c = getCtx()
    if (!c) return
    const osc = c.createOscillator()
    const g = c.createGain()
    osc.type = 'sawtooth'
    osc.frequency.setValueAtTime(190, c.currentTime)
    osc.frequency.linearRampToValueAtTime(120, c.currentTime + 0.18)
    g.gain.setValueAtTime(0.06, c.currentTime)
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.2)
    osc.connect(g).connect(c.destination)
    osc.start()
    osc.stop(c.currentTime + 0.21)
  }

  const playWin = () => {
    const c = getCtx()
    if (!c) return
    const notes = [523.25, 659.25, 783.99, 1046.5]
    notes.forEach((n, i) => {
      const osc = c.createOscillator()
      const g = c.createGain()
      osc.type = 'triangle'
      const t = c.currentTime + i * 0.075
      osc.frequency.setValueAtTime(n, t)
      g.gain.setValueAtTime(0.07, t)
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.22)
      osc.connect(g).connect(c.destination)
      osc.start(t)
      osc.stop(t + 0.24)
    })
  }

  const playPurr = () => {
    const c = getCtx()
    if (!c) return
    const osc = c.createOscillator()
    const lfo = c.createOscillator()
    const lfoGain = c.createGain()
    const g = c.createGain()
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(52, c.currentTime)
    lfo.frequency.setValueAtTime(24, c.currentTime)
    lfoGain.gain.setValueAtTime(14, c.currentTime)
    lfo.connect(lfoGain).connect(osc.frequency)
    g.gain.setValueAtTime(0.001, c.currentTime)
    g.gain.linearRampToValueAtTime(0.09, c.currentTime + 0.08)
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.42)
    osc.connect(g).connect(c.destination)
    osc.start()
    lfo.start()
    osc.stop(c.currentTime + 0.44)
    lfo.stop(c.currentTime + 0.44)
  }

  const playNote = (freq: number) => {
    const c = getCtx()
    if (!c) return
    const now = c.currentTime
    // Warm piano-like tone: fundamental triangle + soft octave sine
    const osc1 = c.createOscillator()
    const osc2 = c.createOscillator()
    const g = c.createGain()
    osc1.type = 'triangle'
    osc2.type = 'sine'
    osc1.frequency.setValueAtTime(freq, now)
    osc2.frequency.setValueAtTime(freq * 2, now)
    const g2 = c.createGain()
    g2.gain.setValueAtTime(0.22, now)

    g.gain.setValueAtTime(0.001, now)
    g.gain.linearRampToValueAtTime(0.14, now + 0.012)
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.55)

    osc1.connect(g)
    osc2.connect(g2).connect(g)
    g.connect(c.destination)
    osc1.start(now)
    osc2.start(now)
    osc1.stop(now + 0.58)
    osc2.stop(now + 0.58)
  }

  const playClick = () => {
    playPop(340)
  }

  return { soundEnabled, toggleSound, playPop, playError, playWin, playPurr, playNote, playClick }
}
