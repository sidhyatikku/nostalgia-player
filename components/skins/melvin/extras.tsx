"use client"

// Kit gaps, worked around locally (candidates for components/wmp):
//
// - WmpSlider: a WMP <slider> with the parts the kit's Slider lacks: a `foregroundImage`
//   revealed from the min end up to the thumb (slide="false"), `thumbDownImage`, a
//   `clippingImage` shape for drawing and hits, and onmouseover / onmouseout handlers. Melvin's
//   bow-tie straps are sliders whose yellow foreground fills the red strap as the value grows.
// - WrapText: a WMP <text wordWrap="true"> (SkinText is single-line).
// - HoverText: SkinText with onmouseover / onmouseout handlers.
// - writeGains: sets several equalizer bands at once. useEqualizer().setGain() copies the
//   bands it saw at render time, so eight calls in one handler keep only the last band.

import { useRef, useState, type ComponentProps, type KeyboardEvent, type PointerEvent } from "react"
import { CUSTOM_PRESET, EQ_PRESETS } from "@/components/wmp/equalizer"
import { localPoint, ptToPx } from "@/components/wmp/geometry"
import { Picture } from "@/components/wmp/picture"
import { loadPref, savePref } from "@/components/wmp/prefs"
import { SkinText } from "@/components/wmp/skin-text"
import type { SkinImage, StaticImage } from "@/components/wmp/types"

const clamp01 = (v: number) => Math.max(0, Math.min(1, v))

type WmpSliderProps = {
  x?: number
  y?: number
  z?: number
  w: number
  h: number
  /** backgroundImage (drawn once at the top-left; WMP tiles it, but these fill the slider). */
  background?: SkinImage
  /** foregroundImage with slide="false": revealed in place from the left edge to the thumb. */
  foreground?: SkinImage
  thumb: StaticImage
  thumbHover?: StaticImage
  thumbDown?: StaticImage
  /** Pixels at each end the thumb's centre can't reach. */
  borderSize?: number
  /** clippingImage region: only these pixels draw and take the mouse. */
  clip?: string
  min: number
  max: number
  value: number
  /** value_onchange while dragging. */
  onChange?: (value: number) => void
  /** onDragEnd. */
  onCommit?: (value: number) => void
  enabled?: boolean
  tooltip?: string | ((value: number) => string)
  onHover?: () => void
  onLeave?: () => void
}

/** WMP <slider>, horizontal: min on the left, the thumb centred on the value. */
export function WmpSlider({
  x = 0,
  y = 0,
  z,
  w,
  h,
  background,
  foreground,
  thumb,
  thumbHover,
  thumbDown,
  borderSize = 0,
  clip,
  min,
  max,
  value,
  onChange,
  onCommit,
  enabled = true,
  tooltip,
  onHover,
  onLeave,
}: WmpSliderProps) {
  const [drag, setDrag] = useState<number | null>(null)
  const [hover, setHover] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const travel = Math.max(1, w - 2 * borderSize)
  const range = max - min
  const shown = drag ?? value
  const frac = range > 0 ? clamp01((shown - min) / range) : 0
  const centre = borderSize + frac * travel

  const valueAt = (e: PointerEvent) => {
    const el = ref.current
    if (!el) return value
    const p = localPoint(e, el)
    return min + clamp01((p.x - borderSize) / travel) * range
  }
  const thumbImg = (drag !== null && thumbDown) || (hover && thumbHover) || thumb
  const step = range / 20

  return (
    <div
      ref={ref}
      role="slider"
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={Math.round(shown)}
      aria-label={typeof tooltip === "string" ? tooltip : undefined}
      title={typeof tooltip === "function" ? tooltip(shown) : tooltip}
      tabIndex={enabled ? 0 : -1}
      className="wmp-focus"
      onPointerEnter={() => {
        setHover(true)
        if (enabled) onHover?.()
      }}
      onPointerLeave={() => {
        setHover(false)
        if (enabled) onLeave?.()
      }}
      onPointerDown={(e) => {
        if (!enabled || range <= 0) return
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
      onKeyDown={(e: KeyboardEvent) => {
        if (!enabled || range <= 0) return
        const d = e.key === "ArrowRight" || e.key === "ArrowUp" ? step : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -step : 0
        if (!d) return
        e.preventDefault()
        const v = Math.max(min, Math.min(max, value + d))
        onChange?.(v)
        onCommit?.(v)
      }}
      style={{
        position: "absolute",
        left: x,
        top: y,
        zIndex: z,
        width: w,
        height: h,
        clipPath: clip ? `path('${clip}')` : undefined,
        cursor: enabled ? "pointer" : undefined,
        pointerEvents: enabled ? "auto" : "none",
        touchAction: "none",
      }}
    >
      {background && <Picture img={background} style={{ position: "absolute", left: 0, top: 0 }} />}
      {foreground && (
        <div style={{ position: "absolute", left: 0, top: 0, width: Math.round(centre), height: h, overflow: "hidden" }}>
          <Picture img={foreground} />
        </div>
      )}
      <Picture
        img={thumbImg}
        style={{ position: "absolute", left: Math.round(centre - thumb.w / 2), top: Math.round((h - thumb.h) / 2) }}
      />
    </div>
  )
}

type WrapTextProps = {
  x: number
  y: number
  z?: number
  w: number
  h?: number
  value: string
  font?: string
  sizePt: number
  bold?: boolean
  color?: string
  align?: "left" | "center" | "right"
}

/** WMP <text wordWrap="true">: wraps between words inside its box, clipped at the bottom. */
export function WrapText({ x, y, z, w, h, value, font = "Tahoma", sizePt, bold, color = "#000", align = "left" }: WrapTextProps) {
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        zIndex: z,
        width: w,
        height: h,
        overflow: "hidden",
        color,
        textAlign: align,
        fontFamily: `"${font}", Tahoma, Verdana, sans-serif`,
        fontSize: ptToPx(sizePt),
        fontWeight: bold ? 700 : 400,
        lineHeight: 1.15,
        whiteSpace: "normal",
        overflowWrap: "normal",
        pointerEvents: "none",
      }}
    >
      {value}
    </div>
  )
}

/** SkinText that also reports onmouseover / onmouseout. */
export function HoverText({
  onHover,
  onLeave,
  ...text
}: ComponentProps<typeof SkinText> & { onHover?: () => void; onLeave?: () => void }) {
  return (
    <div onPointerEnter={onHover} onPointerLeave={onLeave} style={{ position: "absolute", left: 0, top: 0, zIndex: text.z }}>
      {/* A hover colour makes SkinText take the mouse even when it has no click or tooltip. */}
      <SkinText {...text} z={undefined} hoverColor={text.hoverColor ?? text.color} />
    </div>
  )
}

/** Writes some equalizer bands (others keep their gains); the preset becomes Custom. */
export function writeGains(bands: Record<number, number>) {
  const gains = loadPref("_global", "eqGains", EQ_PRESETS[0].gains.join(",")).split(",").map(Number)
  for (const [band, v] of Object.entries(bands)) gains[Number(band)] = Math.round(v)
  savePref("_global", "eqGains", gains.join(","))
  savePref("_global", "eqPreset", CUSTOM_PRESET)
}
