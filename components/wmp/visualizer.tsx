"use client"

// Stand-ins for WMP's built-in visualizations, driven by the music: the player's spectrum and
// waveform from Web Audio (audio-engine.ts). Before the audio is routed (no gesture yet) or
// without Web Audio, a synthetic spectrum/waveform (beat-pulsed, smoothed noise) stands in.

import { useEffect, useRef } from "react"
import { readSpectrum, readWaveform } from "./audio-engine"
import { savePref, usePref } from "./prefs"
import { track } from "@/lib/analytics"
import { isLite } from "@/lib/device"

export const VIS_PRESETS = [
  { effect: "Bars and Waves", preset: "Bars" },
  { effect: "Bars and Waves", preset: "Ocean Mist" },
  { effect: "Bars and Waves", preset: "Fire Storm" },
  { effect: "Bars and Waves", preset: "Scope" },
  { effect: "Spikes", preset: "Spike" },
  { effect: "Spikes", preset: "Amoeba" },
] as const

/** The current visualization, shared by every skin (WMP kept it in mediaCenter). */
export function useVisPreset() {
  const [raw, set] = usePref("_global", "effectPreset", "0")
  const index = ((Number(raw) % VIS_PRESETS.length) + VIS_PRESETS.length) % VIS_PRESETS.length
  return {
    index,
    current: VIS_PRESETS[index],
    next: () => {
      const i = (index + 1) % VIS_PRESETS.length
      track("vis_preset", { preset: `${VIS_PRESETS[i].effect}: ${VIS_PRESETS[i].preset}` })
      set(String(i))
    },
    previous: () => {
      const i = (index - 1 + VIS_PRESETS.length) % VIS_PRESETS.length
      track("vis_preset", { preset: `${VIS_PRESETS[i].effect}: ${VIS_PRESETS[i].preset}` })
      set(String(i))
    },
    /** mediacenter.effectPreset = i (stored as given; reads wrap it into range). */
    set: (i: number) => set(String(i)),
  }
}

/** mediacenter.effectPreset = i, outside a component (the store behind useVisPreset). */
export const setVisPreset = (index: number) => savePref("_global", "effectPreset", String(index))

const BANDS = 64
const SAMPLES = 256

/** Synthetic audio frame (the fallback). `energy` ramps 0..1 with play state. */
function synth(t: number, energy: number, spectrum: Float32Array, wave: Float32Array, seed: Float32Array) {
  const beat = (t * 2.05) % 1 // ~123 bpm
  const kick = Math.pow(Math.max(0, 1 - beat * 3.2), 2)
  const offbeat = Math.pow(Math.max(0, 1 - Math.abs(beat - 0.5) * 5), 2)
  for (let i = 0; i < BANDS; i++) {
    const f = i / BANDS
    const tilt = 0.95 - f * 0.65
    const wobble =
      0.5 +
      0.25 * Math.sin(t * (1.3 + seed[i] * 2.1) + seed[i] * 40) +
      0.25 * Math.sin(t * (3.7 + seed[(i * 7) % BANDS] * 3) + i)
    const drums = kick * Math.max(0, 1 - f * 4) * 0.7 + offbeat * Math.max(0, 1 - Math.abs(f - 0.6) * 3) * 0.35
    const target = energy * Math.min(1, tilt * wobble + drums)
    spectrum[i] += (target - spectrum[i]) * (target > spectrum[i] ? 0.55 : 0.18)
  }
  for (let i = 0; i < SAMPLES; i++) {
    const x = i / SAMPLES
    wave[i] =
      energy *
      (0.45 * Math.sin(x * Math.PI * 6 + t * 9) * (0.6 + kick * 0.6) +
        0.25 * Math.sin(x * Math.PI * 23 + t * 17) +
        0.15 * Math.sin(x * Math.PI * 61 - t * 31) * (0.5 + offbeat))
  }
}

type VisualizerProps = {
  w: number
  h: number
  preset: number
  playing: boolean
  background?: string
}

export function Visualizer({ w, h, preset, playing, background = "#000" }: VisualizerProps) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const playingRef = useRef(playing)
  useEffect(() => {
    playingRef.current = playing
  }, [playing])

  useEffect(() => {
    const c = canvas.current
    const g = c?.getContext("2d")
    if (!c || !g) return
    const spectrum = new Float32Array(BANDS)
    const peaks = new Float32Array(BANDS)
    const wave = new Float32Array(SAMPLES)
    const raw = new Float32Array(BANDS)
    const seed = new Float32Array(BANDS).map(() => Math.random())
    let energy = 0
    let raf = 0
    const start = performance.now()
    // Lite mode (phones, tablets) draws at about 30 frames a second instead of the screen's rate.
    const every = isLite() ? 30 : 0
    let last = -Infinity
    g.fillStyle = background
    g.fillRect(0, 0, w, h)

    const frame = (now: number) => {
      if (now - last < every) {
        raf = requestAnimationFrame(frame)
        return
      }
      last = now
      const t = (now - start) / 1000
      energy += ((playingRef.current ? 1 : 0) - energy) * 0.06
      if (readSpectrum(raw) && readWaveform(wave)) {
        // The real thing: levels jump up and fall back a little slower.
        for (let i = 0; i < BANDS; i++) spectrum[i] += (raw[i] - spectrum[i]) * (raw[i] > spectrum[i] ? 0.6 : 0.22)
      } else synth(t, energy, spectrum, wave, seed)
      const name = VIS_PRESETS[preset]?.preset

      if (name === "Bars") {
        g.fillStyle = background
        g.fillRect(0, 0, w, h)
        const n = 40
        const bw = w / n
        const grad = g.createLinearGradient(0, h, 0, 0)
        grad.addColorStop(0, "#08306b")
        grad.addColorStop(0.6, "#2b8cd6")
        grad.addColorStop(1, "#bfe8ff")
        for (let i = 0; i < n; i++) {
          const v = spectrum[Math.floor((i / n) * BANDS * 0.8)]
          peaks[i] = Math.max(peaks[i] - 0.008, v)
          g.fillStyle = grad
          g.fillRect(i * bw + 1, h - v * h * 0.92, bw - 2, v * h * 0.92)
          g.fillStyle = "#e8f6ff"
          g.fillRect(i * bw + 1, h - peaks[i] * h * 0.92 - 3, bw - 2, 2)
        }
      } else if (name === "Ocean Mist" || name === "Fire Storm") {
        const fire = name === "Fire Storm"
        if (fire) g.drawImage(c, 0, -2)
        g.fillStyle = fire ? "rgba(0,0,0,0.10)" : "rgba(0,0,0,0.16)"
        g.fillRect(0, 0, w, h)
        g.beginPath()
        g.moveTo(0, h)
        for (let i = 0; i <= BANDS * 0.8; i++) {
          g.lineTo((i / (BANDS * 0.8)) * w, h - spectrum[Math.min(BANDS - 1, i)] * h * 0.85)
        }
        g.lineTo(w, h)
        g.closePath()
        const grad = g.createLinearGradient(0, h, 0, 0)
        if (fire) {
          grad.addColorStop(0, "#ffef9a")
          grad.addColorStop(0.5, "#ff7a1a")
          grad.addColorStop(1, "#7a0d00")
        } else {
          grad.addColorStop(0, "#9fd8ff")
          grad.addColorStop(0.6, "#2a6fd1")
          grad.addColorStop(1, "#061a4a")
        }
        g.fillStyle = grad
        g.fill()
      } else if (name === "Scope") {
        g.fillStyle = "rgba(0,0,0,0.35)"
        g.fillRect(0, 0, w, h)
        g.strokeStyle = "#7cff6b"
        g.lineWidth = 1.5
        g.beginPath()
        for (let i = 0; i < SAMPLES; i++) {
          const x = (i / (SAMPLES - 1)) * w
          const y = h / 2 + wave[i] * h * 0.42
          if (i) g.lineTo(x, y)
          else g.moveTo(x, y)
        }
        g.stroke()
      } else {
        // Spikes: one spoke per sample radiating from the centre.
        const amoeba = name === "Amoeba"
        g.fillStyle = amoeba ? "rgba(0,0,0,0.25)" : background
        g.fillRect(0, 0, w, h)
        const cx = w / 2
        const cy = h / 2
        const r0 = Math.min(w, h) * 0.08
        const r1 = Math.min(w, h) * 0.46
        const hue = (t * 40) % 360
        g.strokeStyle = `hsl(${hue},90%,65%)`
        g.fillStyle = `hsl(${(hue + 40) % 360},95%,70%)`
        g.lineWidth = 1
        g.beginPath()
        for (let i = 0; i < SAMPLES; i += 2) {
          const a = (i / SAMPLES) * Math.PI * 2 + t * 0.3
          const len = r0 + Math.abs(wave[i]) * (r1 - r0) * 1.6 + spectrum[(i >> 2) % BANDS] * r0
          const x = cx + Math.cos(a) * len
          const y = cy + Math.sin(a) * len
          if (amoeba) g.fillRect(x - 1, y - 1, 2.5, 2.5)
          else {
            g.moveTo(cx + Math.cos(a) * r0 * 0.5, cy + Math.sin(a) * r0 * 0.5)
            g.lineTo(x, y)
          }
        }
        if (!amoeba) g.stroke()
      }
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [w, h, preset, background])

  return <canvas ref={canvas} width={w} height={h} style={{ display: "block", width: w, height: h }} />
}
