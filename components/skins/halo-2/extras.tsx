"use client"

// Kit gaps, worked around locally (candidates for components/wmp):
//
// - StripSlider: a WMP <customSlider> with `hoverImage`, `onMouseOver` / `onMouseOut`, and
//   film strips stacked either way. The kit's CustomSlider only knows horizontal strips and has
//   no hover image, but Halo 2's balance and SRS strips stack their frames top to bottom
//   (balance_slider.png 78x117 = 13 frames of 78x9), and the volume / seek arcs swap to brighter
//   strips and fade in their VOL / SEEK labels on hover.
// - DragRing: a frame whose art is passThrough (the visualization window's) still drags its window
//   in WMP, because the click lands on the view. This paints nothing and takes the mouse on the
//   frame border only, so the visualization inside keeps its hover events.

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react"
import { localPoint, positionFraction } from "@/components/wmp/geometry"
import type { PositionMap, StaticImage } from "@/components/wmp/types"

const clamp01 = (v: number) => Math.max(0, Math.min(1, v))

type StripSliderProps = {
  x?: number
  y?: number
  z?: number
  /** Film strip, frames the size of `pos`, side by side or stacked. */
  img: StaticImage
  /** WMP hoverImage: same layout as `img`, shown while the pointer is over the slider. */
  hoverImg?: StaticImage
  pos: PositionMap
  min?: number
  max: number
  value: number
  /** Every value change while dragging (WMP value_onchange / onPositionChange). */
  onChange?: (value: number) => void
  /** Mouse up after a drag (WMP onMouseUp). */
  onCommit?: (value: number) => void
  /** WMP onMouseOver / onMouseOut. */
  onHover?: () => void
  onLeave?: () => void
  enabled?: boolean
  visible?: boolean
  tooltip?: string
  onKeyDown?: (e: KeyboardEvent) => void
}

export function StripSlider({
  x = 0,
  y = 0,
  z,
  img,
  hoverImg,
  pos,
  min = 0,
  max,
  value,
  onChange,
  onCommit,
  onHover,
  onLeave,
  enabled = true,
  visible = true,
  tooltip,
  onKeyDown,
}: StripSliderProps) {
  const [drag, setDrag] = useState<number | null>(null)
  const [hover, setHover] = useState(false)
  const hitRef = useRef<HTMLDivElement>(null)
  if (!visible) return null

  const vertical = img.h >= pos.h * 2 && img.w < pos.w * 2
  const frames = Math.max(1, Math.round(vertical ? img.h / pos.h : img.w / pos.w))
  const range = max - min
  const shownValue = drag ?? value
  const frac = range > 0 ? clamp01((shownValue - min) / range) : 0
  const frame = Math.round(frac * (frames - 1))
  const strip = (hover || drag !== null) && hoverImg ? hoverImg : img

  const valueAt = (e: PointerEvent, search: number) => {
    const el = hitRef.current
    if (!el) return null
    const p = localPoint(e, el)
    const f = positionFraction(pos, p.x, p.y, search)
    return f === null ? null : min + f * range
  }

  return (
    <div
      style={{ position: "absolute", left: x, top: y, zIndex: z, width: pos.w, height: pos.h, pointerEvents: "none" }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `url(${strip.src})`,
          backgroundPosition: vertical ? `0 ${-frame * pos.h}px` : `${-frame * pos.w}px 0`,
          backgroundRepeat: "no-repeat",
        }}
      />
      <div
        ref={hitRef}
        role="slider"
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={Math.round(shownValue)}
        aria-label={tooltip}
        title={tooltip}
        tabIndex={enabled ? 0 : -1}
        className="wmp-focus"
        onKeyDown={onKeyDown}
        onPointerEnter={() => {
          setHover(true)
          onHover?.()
        }}
        onPointerLeave={() => {
          setHover(false)
          onLeave?.()
        }}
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

/** Takes the mouse on a w x h rectangle minus an inner hole, so the window drags by its border. */
export function DragRing({
  w,
  h,
  hole,
  z,
}: {
  w: number
  h: number
  hole: { left: number; top: number; right: number; bottom: number }
  z?: number
}) {
  const r = w - hole.right
  const b = h - hole.bottom
  return (
    <div
      aria-hidden
      style={{
        position: "absolute",
        inset: 0,
        width: w,
        height: h,
        zIndex: z,
        clipPath: `path(evenodd, 'M0 0H${w}V${h}H0Z M${hole.left} ${hole.top}V${b}H${r}V${hole.top}Z')`,
        pointerEvents: "auto",
      }}
    />
  )
}
