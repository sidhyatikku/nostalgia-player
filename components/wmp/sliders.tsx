"use client"

import { useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent } from "react"
import { localPoint, positionFraction } from "./geometry"
import { Picture } from "./picture"
import type { PositionMap, SkinImage, StaticImage } from "./types"

const clamp01 = (v: number) => Math.max(0, Math.min(1, v))

type CustomSliderProps = {
  x?: number
  y?: number
  z?: number
  /** Film strip of N frames, each exactly the size of the position map. */
  img: StaticImage
  pos: PositionMap
  min?: number
  max: number
  value: number
  /** While dragging. */
  onChange?: (value: number) => void
  /** On release (e.g. seek). */
  onCommit?: (value: number) => void
  enabled?: boolean
  tooltip?: string | ((value: number) => string)
  visible?: boolean
  /** WMP onKeyDown on the focused slider (skins use arrow keys for volume/seek). */
  onKeyDown?: (e: ReactKeyboardEvent) => void
}

/**
 * WMP <customSlider>: a film strip whose frame follows the value, and a grayscale position
 * image that maps the pointer to a value (black = min, white = max). Only the gray pixels
 * of the position image take the mouse.
 */
export function CustomSlider({
  x = 0,
  y = 0,
  z,
  img,
  pos,
  min = 0,
  max,
  value,
  onChange,
  onCommit,
  enabled = true,
  tooltip,
  visible = true,
  onKeyDown,
}: CustomSliderProps) {
  const [drag, setDrag] = useState<number | null>(null)
  const hitRef = useRef<HTMLDivElement>(null)
  if (!visible) return null

  const frames = Math.max(1, Math.round(img.w / pos.w))
  const range = max - min
  const shownValue = drag ?? value
  const frac = range > 0 ? clamp01((shownValue - min) / range) : 0
  const frame = Math.round(frac * (frames - 1))

  const valueAt = (e: ReactPointerEvent, search: number) => {
    const el = hitRef.current
    if (!el) return null
    const p = localPoint(e, el)
    const f = positionFraction(pos, p.x, p.y, search)
    return f === null ? null : min + f * range
  }

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        zIndex: z,
        width: pos.w,
        height: pos.h,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `url(${img.src})`,
          backgroundPosition: `${-frame * pos.w}px 0`,
          backgroundRepeat: "no-repeat",
        }}
      />
      <div
        ref={hitRef}
        role="slider"
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={Math.round(shownValue)}
        aria-label={typeof tooltip === "string" ? tooltip : undefined}
        title={typeof tooltip === "function" ? tooltip(shownValue) : tooltip}
        tabIndex={enabled ? 0 : -1}
        className="wmp-focus"
        onKeyDown={onKeyDown}
        onPointerDown={(e) => {
          if (!enabled || range <= 0) return
          e.stopPropagation()
          const v = valueAt(e, 0)
          if (v === null) return
          e.currentTarget.setPointerCapture(e.pointerId)
          setDrag(v)
          onChange?.(v)
        }}
        onPointerMove={(e) => {
          if (drag === null) return
          const v = valueAt(e, 40)
          if (v === null) return
          setDrag(v)
          onChange?.(v)
        }}
        onPointerUp={() => {
          if (drag === null) return
          onCommit?.(drag)
          setDrag(null)
        }}
        onPointerCancel={() => setDrag(null)}
        style={{
          position: "absolute",
          inset: 0,
          clipPath: `path('${pos.region}')`,
          cursor: enabled ? "pointer" : undefined,
          pointerEvents: enabled ? "auto" : "none",
          touchAction: "none",
        }}
      />
    </div>
  )
}

type SliderProps = {
  x?: number
  y?: number
  z?: number
  w: number
  h: number
  /** Track (WMP foregroundImage), tiled to fill. */
  track?: SkinImage
  thumb: StaticImage
  thumbHover?: StaticImage
  direction?: "horizontal" | "vertical"
  /** Pixels at each end the thumb's centre can't reach. */
  borderSize?: number
  min: number
  max: number
  value: number
  onChange?: (value: number) => void
  onCommit?: (value: number) => void
  enabled?: boolean
  tooltip?: string | ((value: number) => string)
}

/** WMP <slider>: a track and a thumb image; vertical sliders have min at the bottom. */
export function Slider({
  x = 0,
  y = 0,
  z,
  w,
  h,
  track,
  thumb,
  thumbHover,
  direction = "horizontal",
  borderSize = 0,
  min,
  max,
  value,
  onChange,
  onCommit,
  enabled = true,
  tooltip,
}: SliderProps) {
  const [drag, setDrag] = useState<number | null>(null)
  const [hover, setHover] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const vertical = direction === "vertical"
  const len = vertical ? h : w
  const travel = Math.max(1, len - 2 * borderSize)
  const range = max - min
  const shown = drag ?? value
  const frac = range ? clamp01((shown - min) / range) : 0
  const centre = borderSize + (vertical ? 1 - frac : frac) * travel

  const valueAt = (e: ReactPointerEvent) => {
    const el = ref.current
    if (!el) return value
    const p = localPoint(e, el)
    const t = clamp01(((vertical ? p.y : p.x) - borderSize) / travel)
    return min + (vertical ? 1 - t : t) * range
  }
  const thumbImg = (hover || drag !== null) && thumbHover ? thumbHover : thumb

  return (
    <div
      ref={ref}
      role="slider"
      aria-orientation={direction}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={Math.round(shown)}
      title={typeof tooltip === "function" ? tooltip(shown) : tooltip}
      tabIndex={enabled ? 0 : -1}
      className="wmp-focus"
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
      onPointerDown={(e) => {
        if (!enabled) return
        e.stopPropagation()
        e.currentTarget.setPointerCapture(e.pointerId)
        const v = valueAt(e)
        setDrag(v)
        onChange?.(v)
      }}
      onPointerMove={(e) => {
        if (drag === null) return
        const v = valueAt(e)
        setDrag(v)
        onChange?.(v)
      }}
      onPointerUp={() => {
        if (drag === null) return
        onCommit?.(drag)
        setDrag(null)
      }}
      onPointerCancel={() => setDrag(null)}
      style={{
        position: "absolute",
        left: x,
        top: y,
        zIndex: z,
        width: w,
        height: h,
        opacity: enabled ? 1 : 0.6,
        cursor: enabled ? "pointer" : undefined,
        pointerEvents: enabled ? "auto" : "none",
        touchAction: "none",
      }}
    >
      {track && <Picture img={track} tiled width={w} height={h} style={{ position: "absolute", inset: 0 }} />}
      <Picture
        img={thumbImg}
        style={{
          position: "absolute",
          left: vertical ? (w - thumb.w) / 2 : centre - thumb.w / 2,
          top: vertical ? centre - thumb.h / 2 : (h - thumb.h) / 2,
        }}
      />
    </div>
  )
}
