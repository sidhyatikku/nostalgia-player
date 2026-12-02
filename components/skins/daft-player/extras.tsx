"use client"

// Kit gap, worked around locally (candidate for components/wmp):
//
// - LedBars: WMP's Bars visualization with the per-effect settings skins give in an undocumented
//   <bars> child of <effects> (here levelColor #FF5901, peakColor #F0D70D, levelWidth 3,
//   transparent background, fadeMode 2 / fadeRate 40; Plasma Steel uses it too). The kit's Visualizer only has its own fixed
//   presets and paints an opaque background. Like the kit, it shows the music's spectrum (a
//   synthetic, beat-pulsed one until the audio runs through Web Audio).

import { useEffect, useRef } from "react"
import { readSpectrum } from "@/components/wmp/audio-engine"

type LedBarsProps = {
  w: number
  h: number
  playing: boolean
  levelColor: string
  peakColor: string
  /** Bar width in pixels. */
  levelWidth: number
  /** x of the first bar. */
  offset?: number
  /** horizontalSpacing: pixels between bars. */
  spacing?: number
  /** levelScale: the tallest bar as a fraction of the height. */
  levelScale?: number
  /** Height of the peak caps. */
  peakHeight?: number
}

export function LedBars({
  w,
  h,
  playing,
  levelColor,
  peakColor,
  levelWidth,
  offset = 0,
  spacing = 1,
  levelScale = 1,
  peakHeight = 2,
}: LedBarsProps) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const playingRef = useRef(playing)
  useEffect(() => {
    playingRef.current = playing
  }, [playing])

  useEffect(() => {
    const c = canvas.current
    const g = c?.getContext("2d")
    if (!c || !g) return
    const pitch = levelWidth + spacing
    const n = Math.floor((w - offset) / pitch)
    const level = new Float32Array(n)
    const peak = new Float32Array(n)
    const seed = Float32Array.from({ length: n }, () => Math.random())
    const raw = new Float32Array(n)
    let energy = 0
    let raf = 0
    let last = performance.now()
    const start = last

    const frame = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000)
      last = now
      const t = (now - start) / 1000
      energy += ((playingRef.current ? 1 : 0) - energy) * 0.05
      const beat = (t * 2.05) % 1 // ~123 bpm
      const kick = Math.pow(Math.max(0, 1 - beat * 3.2), 2)
      const offbeat = Math.pow(Math.max(0, 1 - Math.abs(beat - 0.5) * 5), 2)
      g.clearRect(0, 0, w, h) // transparent="true"
      const live = readSpectrum(raw)
      for (let i = 0; i < n; i++) {
        const f = i / n
        const wobble = 0.5 + 0.25 * Math.sin(t * (1.3 + seed[i] * 2.1) + seed[i] * 40) + 0.25 * Math.sin(t * (3.7 + seed[(i * 7) % n] * 3) + i)
        const drums = kick * Math.max(0, 1 - f * 3) * 0.7 + offbeat * Math.max(0, 1 - Math.abs(f - 0.6) * 3) * 0.35
        const target = live ? levelScale * raw[i] : energy * levelScale * Math.min(1, (0.95 - f * 0.55) * wobble + drums)
        // fadeMode 2 / fadeRate 40: levels jump up and fall back gradually.
        level[i] = target > level[i] ? target : Math.max(target, level[i] - dt * 1.6)
        peak[i] = Math.max(level[i], peak[i] - dt * 0.4)
        const x = offset + i * pitch
        const bh = Math.round(level[i] * h)
        g.fillStyle = levelColor
        g.fillRect(x, h - bh, levelWidth, bh)
        if (peak[i] > 0.01) {
          g.fillStyle = peakColor
          g.fillRect(x, h - Math.round(peak[i] * h) - peakHeight, levelWidth, peakHeight)
        }
      }
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [w, h, levelColor, peakColor, levelWidth, offset, spacing, levelScale, peakHeight])

  return <canvas ref={canvas} width={w} height={h} style={{ display: "block", width: w, height: h }} />
}
