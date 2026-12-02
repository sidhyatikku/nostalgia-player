"use client"

// S.T.A.L.K.E.R.'s local pieces:
//   - StripSlider: this skin's preset of the kit CustomSlider (hoverImage strips; stacked strips,
//     balance_slider.png and srs_slider.png, run bottom = min; arrow keys swallowed while enabled).
//   - DialBars: the <effects><bars .../></effects> mini spectrum in the dial (skin-specific).

import { readSpectrum } from "@/components/wmp/audio-engine"
import { useEffect, useRef, type ComponentProps } from "react"
import { CustomSlider } from "@/components/wmp/sliders"
import type { StaticImage } from "@/components/wmp/types"

type StripSliderProps = Omit<ComponentProps<typeof CustomSlider>, "hoverImg" | "layout" | "order"> & {
  /** WMP hoverImage: the same strip, brighter, shown while the pointer is over the slider. */
  hover?: StaticImage
}

/**
 * WMP <customSlider> as this port drew it: frames side by side (left = min), or stacked with the
 * minimum at the bottom when the strip is over 1.5 frames tall. While enabled, arrow keys never
 * scroll the page and reach `onKeyDown`; while disabled they do nothing.
 */
export function StripSlider({ hover, onKeyDown, enabled = true, ...p }: StripSliderProps) {
  const stacked = p.img.h > p.pos.h * 1.5
  return (
    <CustomSlider
      {...p}
      enabled={enabled}
      hoverImg={hover}
      layout={stacked ? "vertical" : "horizontal"}
      order={stacked ? "max-first" : "min-first"}
      onKeyDown={(e) => {
        if (!enabled) return
        if (e.key.startsWith("Arrow")) e.preventDefault()
        onKeyDown?.(e)
      }}
    />
  )
}

type DialBarsProps = {
  x: number
  y: number
  z?: number
  w: number
  h: number
  playing: boolean
}

/**
 * The dial's mini spectrum, stalker_pl.wms:81-85:
 *   <bars displayMode="0" levelWidth="2" horizontalSpacing="2" showPeaks="true"
 *         peakHangTime="10" levelFallbackSpeed="6" levelScale="0.4" transparent="true"
 *         levelColor="#C8DAA3" peakColor="#C8DAA3" backgroundcolor="#161203" />
 * 2 px bars on a 4 px pitch, peak caps that hang for 10 frames, transparent background (the
 * dial art shows through). The levels are the music's spectrum (a synthetic, beat-pulsed one
 * until the audio runs through Web Audio), and fall back to silence when playback stops.
 */
export function DialBars({ x, y, z, w, h, playing }: DialBarsProps) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const playingRef = useRef(playing)
  useEffect(() => {
    playingRef.current = playing
  }, [playing])

  useEffect(() => {
    const c = canvas.current
    const g = c?.getContext("2d")
    if (!c || !g) return
    const n = Math.floor((w + 2) / 4)
    const level = new Float32Array(n)
    const peak = new Float32Array(n)
    const hang = new Float32Array(n)
    const seed = Array.from({ length: n }, () => Math.random())
    const raw = new Float32Array(n)
    let energy = 0
    let last = 0
    let raf = 0
    const start = performance.now()

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      if (now - last < 33) return // WMP effects ran at about 30 fps
      last = now
      const t = (now - start) / 1000
      energy += ((playingRef.current ? 1 : 0) - energy) * 0.08
      const beat = (t * 2.05) % 1
      const kick = Math.pow(Math.max(0, 1 - beat * 3.2), 2)
      g.clearRect(0, 0, w, h)
      g.fillStyle = "#C8DAA3"
      const live = readSpectrum(raw, 50, 12000)
      for (let i = 0; i < n; i++) {
        const f = i / n
        const wobble = 0.5 + 0.3 * Math.sin(t * (2.1 + seed[i] * 3) + seed[i] * 30) + 0.2 * Math.sin(t * 7.3 + i * 1.7)
        // levelScale 0.4: WMP scaled the raw levels down, so the bars rarely reach the top.
        const target = live
          ? raw[i] * 0.85
          : energy * Math.min(1, (0.95 - f * 0.55) * wobble * 0.85 + kick * Math.max(0, 1 - f * 3) * 0.5)
        // levelFallbackSpeed 6: bars jump up and fall back gradually.
        level[i] = target > level[i] ? target : Math.max(target, level[i] - 6 / (h * 6))
        if (level[i] >= peak[i]) {
          peak[i] = level[i]
          hang[i] = 10 // peakHangTime
        } else if (hang[i] > 0) hang[i]--
        else peak[i] = Math.max(0, peak[i] - 1 / h)
        const bh = Math.round(level[i] * h)
        const bx = i * 4
        if (bh > 0) g.fillRect(bx, h - bh, 2, bh)
        const py = Math.round(peak[i] * h)
        if (py > 1 && py - 1 > bh) g.fillRect(bx, h - py, 2, 1)
      }
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [w, h])

  return (
    <canvas
      ref={canvas}
      width={w}
      height={h}
      style={{ position: "absolute", left: x, top: y, zIndex: z, width: w, height: h, pointerEvents: "none" }}
    />
  )
}
