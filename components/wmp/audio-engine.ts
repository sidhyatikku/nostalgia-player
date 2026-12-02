"use client"

// The player's sound path through Web Audio, so the equalizer changes what you hear and the
// visualizations see the music:
//
//   <audio> → preamp → 10 EQ bands → TruBass (low shelf) → WOW (stereo width) → balance
//           → analyser (visualizations) → volume → speakers
//
// Settings come from the shared equalizer preferences (components/wmp/equalizer.ts) and update
// live. The Deezer preview MP3s are served with CORS headers, which is what lets Web Audio read
// them; the <audio> element is fetched with crossOrigin="anonymous" for that.

import { getContext } from "./sounds"
import { loadPref, subscribePrefs } from "./prefs"

/** WMP's ten graphic-equalizer bands, in Hz. */
export const EQ_BANDS_HZ = [31, 62, 125, 250, 500, 1000, 2000, 4000, 8000, 16000]
/** TruBass corner frequency per speaker size (headphones, normal, large). */
const TRUBASS_HZ = [110, 80, 60]
const MAX_DB = 14

type Graph = {
  ctx: AudioContext
  preamp: GainNode
  bands: BiquadFilterNode[]
  bass: BiquadFilterNode
  ll: GainNode
  lr: GainNode
  rl: GainNode
  rr: GainNode
  balance: StereoPannerNode
  analyser: AnalyserNode
  out: GainNode
}

let graph: Graph | null = null
let element: HTMLMediaElement | null = null
const output = { level: 0.7, muted: false }

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, Number.isFinite(v) ? v : 0))
const dbToGain = (db: number) => Math.pow(10, db / 20)

/** Applies the equalizer / SRS WOW / balance preferences to the graph. */
function applySettings() {
  const g = graph
  if (!g) return
  const pref = (key: string, fallback: string) => loadPref("_global", key, fallback)
  const t = g.ctx.currentTime
  const gains = pref("eqGains", "0,0,0,0,0,0,0,0,0,0").split(",").map((v) => clamp(Number(v), -MAX_DB, MAX_DB))
  g.bands.forEach((band, i) => band.gain.setTargetAtTime(gains[i] ?? 0, t, 0.03))

  const srs = pref("srsWow", "false") === "true"
  const truBass = srs ? (clamp(Number(pref("truBass", "50")), 0, 100) / 100) * 9 : 0
  const wow = srs ? (clamp(Number(pref("wowLevel", "50")), 0, 100) / 100) * 0.9 : 0
  const speaker = clamp(Math.round(Number(pref("speakerSize", "1"))), 0, 2)
  g.bass.frequency.setTargetAtTime(TRUBASS_HZ[speaker], t, 0.03)
  g.bass.gain.setTargetAtTime(truBass, t, 0.05)
  // Mid/side widening: L' = L(1 + w/2) - R(w/2), R' = R(1 + w/2) - L(w/2).
  g.ll.gain.setTargetAtTime(1 + wow / 2, t, 0.05)
  g.rr.gain.setTargetAtTime(1 + wow / 2, t, 0.05)
  g.lr.gain.setTargetAtTime(-wow / 2, t, 0.05)
  g.rl.gain.setTargetAtTime(-wow / 2, t, 0.05)

  // Boosts would clip: pull the level down by most of the largest boost.
  const boost = Math.max(0, ...gains, truBass * 0.8)
  g.preamp.gain.setTargetAtTime(dbToGain(-boost * 0.6), t, 0.05)
  g.balance.pan.setTargetAtTime(clamp(Number(pref("balance", "0")), -100, 100) / 100, t, 0.03)
}

function applyOutput() {
  const g = graph
  if (!g) return
  g.out.gain.setTargetAtTime(output.muted ? 0 : output.level, g.ctx.currentTime, 0.015)
}

/**
 * Routes the player's <audio> element through the graph (once; Web Audio allows one source
 * per element). Call it inside a user gesture so the audio context may start. False when Web
 * Audio isn't available: the element then plays directly, with no EQ and no analysis.
 */
export function attachMediaElement(el: HTMLMediaElement): boolean {
  if (element) return element === el && !!graph
  const ctx = getContext()
  if (!ctx) return false
  let source: MediaElementAudioSourceNode
  try {
    source = ctx.createMediaElementSource(el)
  } catch {
    return false
  }
  element = el

  const preamp = ctx.createGain()
  const bands = EQ_BANDS_HZ.map((hz, i) => {
    const f = ctx.createBiquadFilter()
    // Shelves at the ends, as graphic equalizers do; one-octave peaks between.
    f.type = i === 0 ? "lowshelf" : i === EQ_BANDS_HZ.length - 1 ? "highshelf" : "peaking"
    f.frequency.value = hz
    f.Q.value = 1.41
    f.gain.value = 0
    return f
  })
  const bass = ctx.createBiquadFilter()
  bass.type = "lowshelf"
  bass.gain.value = 0

  // Stereo widener. A mono source is spread to both sides first ("speakers" up-mixing).
  const stereo = ctx.createGain()
  stereo.channelCount = 2
  stereo.channelCountMode = "explicit"
  stereo.channelInterpretation = "speakers"
  const split = ctx.createChannelSplitter(2)
  const merge = ctx.createChannelMerger(2)
  const [ll, lr, rl, rr] = [ctx.createGain(), ctx.createGain(), ctx.createGain(), ctx.createGain()]
  lr.gain.value = rl.gain.value = 0

  const balance = ctx.createStereoPanner()
  const analyser = ctx.createAnalyser()
  analyser.fftSize = 2048
  analyser.smoothingTimeConstant = 0.6
  analyser.minDecibels = -85
  analyser.maxDecibels = -18
  const out = ctx.createGain()

  let node: AudioNode = source
  for (const next of [preamp, ...bands, bass, stereo]) {
    node.connect(next)
    node = next
  }
  stereo.connect(split)
  split.connect(ll, 0) // L → L
  split.connect(rl, 0) // L → R
  split.connect(rr, 1) // R → R
  split.connect(lr, 1) // R → L
  ll.connect(merge, 0, 0)
  lr.connect(merge, 0, 0)
  rr.connect(merge, 0, 1)
  rl.connect(merge, 0, 1)
  merge.connect(balance)
  balance.connect(analyser)
  analyser.connect(out)
  out.connect(ctx.destination)

  graph = { ctx, preamp, bands, bass, ll, lr, rl, rr, balance, analyser, out }
  // Volume and mute now live in the graph (iOS ignores <audio>.volume anyway).
  el.volume = 1
  el.muted = false
  applySettings()
  applyOutput()
  subscribePrefs(applySettings)
  return true
}

/** Player volume (0..1) and mute. False when the graph isn't attached (set them on the element). */
export function setOutputVolume(level: number, muted: boolean): boolean {
  output.level = clamp(level, 0, 1)
  output.muted = muted
  if (!graph) return false
  applyOutput()
  return true
}

/** Wakes the audio context (browsers suspend it until a gesture, iOS after interruptions). */
export function resumeAudio() {
  if (graph && graph.ctx.state !== "running") graph.ctx.resume().catch(() => {})
}

/** The analyser the visualizations read, once the player's audio runs through Web Audio. */
export function getAnalyser(): AnalyserNode | null {
  return graph?.analyser ?? null
}

let freq: Uint8Array<ArrayBuffer> | null = null
let time: Float32Array<ArrayBuffer> | null = null

/**
 * Fills `out` (any length) with the current spectrum, 0..1 per band, bands spaced
 * logarithmically from `minHz` to `maxHz`. False (and `out` untouched) without an analyser.
 */
export function readSpectrum(out: Float32Array, minHz = 40, maxHz = 16000): boolean {
  const a = getAnalyser()
  if (!a) return false
  if (!freq || freq.length !== a.frequencyBinCount) freq = new Uint8Array(a.frequencyBinCount)
  a.getByteFrequencyData(freq)
  const bins = freq.length
  const nyquist = a.context.sampleRate / 2
  const n = out.length
  for (let i = 0; i < n; i++) {
    const f0 = minHz * Math.pow(maxHz / minHz, i / n)
    const f1 = minHz * Math.pow(maxHz / minHz, (i + 1) / n)
    const b0 = Math.min(bins - 1, Math.floor((f0 / nyquist) * bins))
    const b1 = Math.min(bins, Math.max(b0 + 1, Math.ceil((f1 / nyquist) * bins)))
    let peak = 0
    for (let b = b0; b < b1; b++) if (freq[b] > peak) peak = freq[b]
    // Music has less energy up high; tilt a little so the treble bars still move.
    out[i] = Math.min(1, (peak / 255) * (0.92 + 0.3 * (i / n)))
  }
  return true
}

/**
 * Fills `out` (any length) with the current waveform, -1..1, starting at a rising zero
 * crossing so a scope holds still. False (and `out` untouched) without an analyser.
 */
export function readWaveform(out: Float32Array): boolean {
  const a = getAnalyser()
  if (!a) return false
  if (!time || time.length !== a.fftSize) time = new Float32Array(a.fftSize)
  a.getFloatTimeDomainData(time)
  let start = 0
  for (let k = 1; k < time.length / 2; k++)
    if (time[k - 1] < 0 && time[k] >= 0) {
      start = k
      break
    }
  const span = Math.min(time.length - start, 1024)
  for (let i = 0; i < out.length; i++) out[i] = time[start + Math.floor((i / out.length) * span)]
  return true
}
