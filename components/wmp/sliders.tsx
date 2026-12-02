"use client"

// WMP <customSlider> (CustomSlider) and <slider> / <progressbar> (WmpSlider, plus the original
// kit Slider, which is now WmpSlider with its old defaults). Both are supersets of the local
// variants the skin ports grew; docs/kit-migration.md maps every variant onto their props.

import {
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react"
import { localPoint, positionFraction } from "./geometry"
import { Picture } from "./picture"
import { isAnim, type PositionMap, type SkinImage, type StaticImage } from "./types"

const clamp01 = (v: number) => Math.max(0, Math.min(1, v))

/* ------------------------------------------------------------------------------------------ */
/* customSlider                                                                               */
/* ------------------------------------------------------------------------------------------ */

type CustomSliderProps = {
  x?: number
  y?: number
  z?: number
  /** Film strip of N frames, each exactly the size of the position map. */
  img: StaticImage
  /** WMP hoverImage: same layout as `img`, shown while the pointer is over the slider (or dragging). */
  hoverImg?: StaticImage
  /** WMP downImage: same layout, shown while dragging. */
  downImg?: StaticImage
  /** WMP disabledImage: same layout, shown while disabled. */
  disabledImg?: StaticImage
  pos: PositionMap
  /**
   * How the strip's frames are laid out. "auto" (default): stacked top to bottom when the strip
   * is at least two frames tall and less than two frames wide, else side by side.
   */
  layout?: "auto" | "horizontal" | "vertical"
  /** Which end of the strip holds the minimum's frame (default "min-first"). */
  order?: "min-first" | "max-first"
  min?: number
  /** May be below `min` (an inverted range, as TDK's volume arc). */
  max: number
  value: number
  /** Which value picks the frame: the one under the pointer while dragging (default), or always `value`. */
  frameFollows?: "drag" | "value"
  /** While dragging (WMP value_onchange / onPositionChange). */
  onChange?: (value: number) => void
  /** On release after a drag (e.g. seek; WMP onDragEnd). */
  onCommit?: (value: number) => void
  /** Every pointer release on the slider, dragged or not (WMP onMouseUp), after onCommit. */
  onMouseUp?: () => void
  /** WMP onMouseOver / onMouseOut. */
  onHover?: () => void
  onLeave?: () => void
  enabled?: boolean
  tooltip?: string | ((value: number, dragging: boolean) => string)
  visible?: boolean
  /** WMP onKeyDown on the focused slider (skins use arrow keys for volume/seek). Not gated by `enabled`. */
  onKeyDown?: (e: ReactKeyboardEvent) => void
  /** WMP cursor (default "pointer" while enabled). */
  cursor?: string
  /** WMP tabStop (default true). false keeps the slider out of the Tab order. */
  tabStop?: boolean
  /** The element's alphaBlend (0..1) and the fade running towards it, for sliders a script fades. */
  opacity?: number
  fadeMs?: number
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
  hoverImg,
  downImg,
  disabledImg,
  pos,
  layout = "auto",
  order = "min-first",
  min = 0,
  max,
  value,
  frameFollows = "drag",
  onChange,
  onCommit,
  onMouseUp,
  onHover,
  onLeave,
  enabled = true,
  tooltip,
  visible = true,
  onKeyDown,
  cursor,
  tabStop = true,
  opacity,
  fadeMs,
}: CustomSliderProps) {
  const [drag, setDrag] = useState<number | null>(null)
  const [hover, setHover] = useState(false)
  const hitRef = useRef<HTMLDivElement>(null)
  if (!visible) return null

  const vertical = layout === "vertical" || (layout === "auto" && img.h >= pos.h * 2 && img.w < pos.w * 2)
  const frames = Math.max(1, Math.round(vertical ? img.h / pos.h : img.w / pos.w))
  const range = max - min
  const shownValue = frameFollows === "value" ? value : (drag ?? value)
  const frac = range !== 0 ? clamp01((shownValue - min) / range) : 0
  const step = Math.round(frac * (frames - 1))
  const frame = order === "max-first" ? frames - 1 - step : step
  const dragging = drag !== null
  const strip = !enabled
    ? (disabledImg ?? img)
    : (dragging && downImg) || ((hover || dragging) && hoverImg) || img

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
        opacity,
        transition: fadeMs ? `opacity ${fadeMs}ms linear` : undefined,
        pointerEvents: "none",
      }}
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
        aria-label={typeof tooltip === "string" ? tooltip : undefined}
        aria-disabled={!enabled || undefined}
        title={typeof tooltip === "function" ? tooltip(shownValue, dragging) : tooltip}
        tabIndex={enabled && tabStop ? 0 : -1}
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
          if (!enabled || range === 0) return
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
          if (drag !== null) {
            onCommit?.(drag)
            setDrag(null)
          }
          onMouseUp?.()
        }}
        onPointerCancel={() => setDrag(null)}
        style={{
          position: "absolute",
          inset: 0,
          clipPath: `path('${pos.region}')`,
          cursor: enabled ? (cursor ?? "pointer") : undefined,
          pointerEvents: enabled ? "auto" : "none",
          touchAction: "none",
        }}
      />
    </div>
  )
}

/* ------------------------------------------------------------------------------------------ */
/* slider                                                                                     */
/* ------------------------------------------------------------------------------------------ */

/**
 * Draws `img` along `length` pixels the way WMP tiles slider images: the first and last
 * `border` pixels are caps, the part between them repeats (one row across the slider).
 */
export function CapStrip({
  img,
  length,
  border,
  vertical,
}: {
  img: StaticImage
  length: number
  border: number
  vertical?: boolean
}) {
  const imgLen = vertical ? img.h : img.w
  const seg = imgLen - 2 * border
  const pieces: { at: number; size: number; from: number }[] = []
  if (seg <= 0 || length <= 2 * border) {
    for (let at = 0; at < length; at += imgLen) pieces.push({ at, size: Math.min(imgLen, length - at), from: 0 })
  } else {
    pieces.push({ at: 0, size: border, from: 0 })
    for (let at = border; at < length - border; at += seg)
      pieces.push({ at, size: Math.min(seg, length - border - at), from: border })
    pieces.push({ at: length - border, size: border, from: imgLen - border })
  }
  return (
    <>
      {pieces
        .filter((p) => p.size > 0)
        .map((p) => (
          <div
            key={p.at}
            style={{
              position: "absolute",
              left: vertical ? 0 : p.at,
              top: vertical ? p.at : 0,
              width: vertical ? img.w : p.size,
              height: vertical ? p.size : img.h,
              backgroundImage: `url(${img.src})`,
              backgroundPosition: vertical ? `0 ${-p.from}px` : `${-p.from}px 0`,
              backgroundRepeat: "no-repeat",
            }}
          />
        ))}
    </>
  )
}

/** Each value if it lies in min..max, else the last accepted one (initially min): WMP's slider value rule. */
export function useAcceptedValues(values: number[], min: number, max: number) {
  const ok = (v: number) => v >= min && v <= max
  const key = values.join(",")
  const [prev, setPrev] = useState(key)
  const [accepted, setAccepted] = useState(() => values.map((v) => (ok(v) ? v : min)))
  if (key !== prev) {
    setPrev(key)
    setAccepted((a) => values.map((v, i) => (ok(v) ? v : (a[i] ?? min))))
  }
  return accepted
}

/** One slider's useAcceptedValues. */
export const useAcceptedValue = (value: number, min: number, max: number) => useAcceptedValues([value], min, max)[0]

/**
 * How positions snap to pixels. Ports disagreed, and the difference shows (a volume of 50 on an
 * odd travel lands on a half pixel), so each keeps its own:
 * - "min": the thumb centre's distance from the min end is rounded, then half the thumb (rounded)
 *   is taken off; the cross axis is rounded.
 * - "start": the same, but the distance from the left / top edge is rounded (differs from "min"
 *   on vertical sliders only).
 * - "edge": the thumb's left / top edge is rounded (centre - size / 2).
 * - "none": nothing is rounded.
 */
export type SliderSnap = "min" | "start" | "edge" | "none"
/** Where the revealed foreground's edge snaps: the distance from the min end, the max end or the left / top edge is rounded, or nothing. */
export type FillSnap = "min" | "max" | "start" | "none"

export type WmpSliderProps = {
  x?: number
  y?: number
  z?: number
  /** Defaults to the background's, else the foreground's, else the thumb's size (as in WMP). */
  w?: number
  h?: number
  /** Vertical sliders have their min at the bottom. */
  direction?: "horizontal" | "vertical"
  background?: SkinImage
  backgroundHover?: SkinImage
  /** WMP disabledImage: replaces the background while disabled. */
  disabledImage?: SkinImage
  foreground?: SkinImage
  foregroundHover?: SkinImage
  /** WMP slide (default true): the foreground is pulled along by the thumb; false reveals it in place. */
  slide?: boolean
  /**
   * WMP tiled. true (default): images repeat over the slider (CSS repeat, both axes). "caps": WMP's
   * own tiling, where borderSize pixels at each end are caps and the middle repeats along the
   * slider; with `slide` the foreground is then a capped strip over exactly the filled part.
   * false: each image is drawn once at its own size.
   */
  tiled?: boolean | "caps"
  /** useForegroundProgress: the foreground covers this fraction (0..1) from the min end instead of following the thumb. */
  progress?: number
  thumb?: StaticImage
  thumbHover?: StaticImage
  /** WMP thumbDownImage, shown while dragging. */
  thumbDown?: StaticImage
  /** WMP thumbDisabledImage. */
  thumbDisabled?: StaticImage
  /** Pixels at each end the thumb's centre can't reach (and the caps of `tiled="caps"` images). */
  borderSize?: number
  min?: number
  max?: number
  value: number
  /** WMP ignores values outside min..max (the slider keeps its last accepted value, initially min). */
  rejectOutOfRange?: boolean
  /** While dragging (WMP value_onchange / onPositionChange), and on arrow keys. */
  onChange?: (value: number) => void
  /** On release after a drag (WMP onDragEnd), and on arrow keys with keys="commit". */
  onCommit?: (value: number) => void
  /** Every pointer release on the slider, dragged or not (WMP onMouseUp), after onCommit. */
  onMouseUp?: () => void
  /** WMP onMouseOver / onMouseOut (only while interactive). */
  onHover?: () => void
  onLeave?: () => void
  enabled?: boolean
  visible?: boolean
  tooltip?: string | ((value: number, dragging: boolean) => string)
  /** aria-label (default: a string tooltip). */
  label?: string
  /** WMP cursor while interactive (default "pointer"). */
  cursor?: string
  /** WMP tabStop (default true). */
  tabStop?: boolean
  /**
   * Built-in arrow keys. "commit" (default): ± `step`, clamped, preventDefault, onChange then
   * onCommit. "change": ± `step`, onChange only, no preventDefault. "none": only `onKeyDown`.
   * Both built-ins do nothing while not interactive or when max <= min.
   */
  keys?: "commit" | "change" | "none"
  /** Arrow-key step (default a twentieth of the range). */
  step?: number
  /** Runs before the built-in keys (which it can stop with preventDefault). Not gated by `enabled`. */
  onKeyDown?: (e: ReactKeyboardEvent) => void
  /** Thumb pixel snapping (default "min"). */
  snap?: SliderSnap
  /** Revealed-foreground pixel snapping (default: "none" for snap "none", "min" for "min", else "start"). */
  fillSnap?: FillSnap
  /** Which value the foreground follows while dragging: the dragged one (default) or the bound `value`. */
  fillFollows?: "drag" | "value"
  /** Whose size centres the thumb: the image shown (default) or the plain `thumb`. */
  thumbSize?: "shown" | "base"
  /** Draw the foreground while disabled (default true; WMP itself draws none). */
  foregroundWhenDisabled?: boolean
  /**
   * The mouse on a disabled slider. "none" (default): it passes through. "bubble": the slider
   * takes it (shows its tooltip) and lets the press reach the window. "block": the slider
   * swallows every press, enabled or not.
   */
  disabledPointer?: "none" | "bubble" | "block"
  /** Drag even when max <= min (every value is then min). */
  dragEmptyRange?: boolean
  /** The thumb image takes the mouse where it sticks out of the slider (default true). */
  thumbTakesMouse?: boolean
  /** The original kit Slider's 60 % opacity while disabled (WMP doesn't dim). */
  dimDisabled?: boolean
  /** clippingImage region (SVG path): only these pixels draw and take the mouse. */
  clip?: string
  style?: CSSProperties
}

/** One slider image laid over [0, length] along the slider. */
function Strip({
  img,
  tiled,
  w,
  h,
  length,
  border,
  vertical,
  style,
}: {
  img: SkinImage
  tiled: boolean | "caps"
  w: number
  h: number
  length: number
  border: number
  vertical: boolean
  style?: CSSProperties
}) {
  if (tiled === "caps" && !isAnim(img)) {
    return (
      <div style={{ position: "absolute", ...style }}>
        <CapStrip img={img} length={length} border={border} vertical={vertical} />
      </div>
    )
  }
  if (tiled === true && !isAnim(img)) {
    return (
      <div
        style={{
          position: "absolute",
          width: w,
          height: h,
          backgroundImage: `url(${img.src})`,
          backgroundRepeat: "repeat",
          ...style,
        }}
      />
    )
  }
  return <Picture img={img} style={{ position: "absolute", ...style }} />
}

/**
 * WMP <slider> / <progressbar>: a background, a foreground covering the min end up to the thumb
 * centre (pulled along or revealed in place), and a thumb centred on the value. A slider without
 * a thumb image doesn't take the mouse ("no thumbImage means the slider is non-interactive").
 */
export function WmpSlider({
  x = 0,
  y = 0,
  z,
  w,
  h,
  direction = "horizontal",
  background,
  backgroundHover,
  disabledImage,
  foreground,
  foregroundHover,
  slide = true,
  tiled = true,
  progress,
  thumb,
  thumbHover,
  thumbDown,
  thumbDisabled,
  borderSize = 0,
  min = 0,
  max = 100,
  value: rawValue,
  rejectOutOfRange,
  onChange,
  onCommit,
  onMouseUp,
  onHover,
  onLeave,
  enabled = true,
  visible = true,
  tooltip,
  label,
  cursor = "pointer",
  tabStop = true,
  keys = "commit",
  step,
  onKeyDown,
  snap = "min",
  fillSnap,
  fillFollows = "drag",
  thumbSize = "shown",
  foregroundWhenDisabled = true,
  disabledPointer = "none",
  dragEmptyRange,
  thumbTakesMouse = true,
  dimDisabled,
  clip,
  style,
}: WmpSliderProps) {
  const [drag, setDrag] = useState<number | null>(null)
  const [hover, setHover] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const accepted = useAcceptedValue(rawValue, min, max)
  if (!visible) return null

  const value = rejectOutOfRange ? accepted : rawValue
  const vertical = direction === "vertical"
  const W = w ?? background?.w ?? foreground?.w ?? thumb?.w ?? 0
  const H = h ?? background?.h ?? foreground?.h ?? thumb?.h ?? 0
  const len = vertical ? H : W
  const travel = Math.max(1, len - 2 * borderSize)
  const range = max - min
  const shown = drag ?? value
  const dragging = drag !== null
  const frac = range !== 0 ? clamp01((shown - min) / range) : 0
  const interactive = enabled && !!thumb
  const hot = enabled && (hover || dragging)

  /** Thumb centre from the min end, and from the left / top edge (unrounded). */
  const fromMin = borderSize + frac * travel
  const fromStart = borderSize + (vertical ? 1 - frac : frac) * travel
  // The foreground's own position (it may follow the bound value rather than the drag).
  const fillFrac = fillFollows === "value" && range !== 0 ? clamp01((value - min) / range) : frac
  const fillFromMin = borderSize + fillFrac * travel
  const fillFromStart = borderSize + (vertical ? 1 - fillFrac : fillFrac) * travel

  // Images for the current state.
  const bg = !enabled && disabledImage ? disabledImage : (hot && backgroundHover) || background
  const fg = (hot && foregroundHover) || foreground
  const thumbImg = (!enabled ? (thumbDisabled ?? thumb) : (dragging && thumbDown) || (hot && thumbHover) || thumb) ?? null
  const sized = thumbSize === "base" ? thumb : thumbImg

  // Thumb position.
  let thumbLeft = 0
  let thumbTop = 0
  if (sized) {
    const tw = sized.w
    const th = sized.h
    if (snap === "none") {
      thumbLeft = vertical ? (W - tw) / 2 : fromStart - tw / 2
      thumbTop = vertical ? fromStart - th / 2 : (H - th) / 2
    } else if (snap === "edge") {
      thumbLeft = vertical ? Math.round((W - tw) / 2) : Math.round(fromStart - tw / 2)
      thumbTop = vertical ? Math.round(fromStart - th / 2) : Math.round((H - th) / 2)
    } else {
      const along = snap === "min" ? (vertical ? H - Math.round(fromMin) : Math.round(fromMin)) : Math.round(fromStart)
      thumbLeft = vertical ? Math.round((W - tw) / 2) : along - Math.round(tw / 2)
      thumbTop = vertical ? along - Math.round(th / 2) : Math.round((H - th) / 2)
    }
  }

  // The revealed foreground: [0, edge] (horizontal) or [edge, len] (vertical), in px from the left / top.
  let edge: number
  if (progress !== undefined) {
    const p = Math.round(clamp01(progress) * len)
    edge = vertical ? len - p : p
  } else {
    const mode = fillSnap ?? (snap === "none" ? "none" : snap === "min" ? "min" : "start")
    if (mode === "none") edge = fillFromStart
    else if (mode === "start") edge = Math.round(fillFromStart)
    else if (mode === "min") edge = vertical ? len - Math.round(fillFromMin) : Math.round(fillFromMin)
    // "max": the distance from the max end (right / top) is rounded.
    else edge = vertical ? Math.round(fillFromStart) : len - Math.round(len - fillFromStart)
  }
  const reveal: CSSProperties = {
    position: "absolute",
    left: 0,
    top: 0,
    width: W,
    height: H,
    clipPath: vertical ? `inset(${edge}px 0 0 0)` : `inset(0 ${len - edge}px 0 0)`,
  }
  // Images drawn once (not tiled, or animated) rather than repeated.
  const oneOff = !!fg && (tiled === false || isAnim(fg))
  let fgContent: CSSProperties
  let fgLength = len
  if (!slide || progress !== undefined) {
    // Revealed in place: anchored at the min end (a one-off vertical image sits on the bottom).
    fgContent = vertical && oneOff ? { left: 0, top: H - (fg?.h ?? H) } : { left: 0, top: 0 }
  } else if (tiled === "caps") {
    // WMP caps: a capped strip over exactly the filled part.
    fgLength = vertical ? len - edge : edge
    fgContent = vertical ? { left: 0, top: edge } : { left: 0, top: 0 }
  } else {
    // Pulled along: the image's max end sits at the thumb.
    fgContent = vertical ? { left: 0, top: edge } : { left: edge - W, top: 0 }
  }

  const keyStep = step ?? range / 20
  const blockAll = disabledPointer === "block"

  return (
    <div
      ref={ref}
      role="slider"
      aria-orientation={direction}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={Math.round(shown)}
      aria-label={label ?? (typeof tooltip === "string" ? tooltip : undefined)}
      aria-disabled={!enabled || undefined}
      title={typeof tooltip === "function" ? tooltip(shown, dragging) : tooltip}
      tabIndex={interactive && tabStop ? 0 : -1}
      className="wmp-focus"
      onPointerEnter={() => {
        setHover(true)
        if (interactive) onHover?.()
      }}
      onPointerLeave={() => {
        setHover(false)
        if (interactive) onLeave?.()
      }}
      onPointerDown={(e) => {
        if (blockAll) e.stopPropagation()
        if (!interactive || (range <= 0 && !dragEmptyRange)) return
        e.stopPropagation()
        e.currentTarget.setPointerCapture(e.pointerId)
        const el = ref.current
        const p = el ? localPoint(e, el) : null
        const v = p ? min + clamp01(((vertical ? H - p.y : p.x) - borderSize) / travel) * range : shown
        setDrag(v)
        onChange?.(v)
      }}
      onPointerMove={(e) => {
        if (drag === null) return
        const el = ref.current
        if (!el) return
        const p = localPoint(e, el)
        const v = min + clamp01(((vertical ? H - p.y : p.x) - borderSize) / travel) * range
        setDrag(v)
        onChange?.(v)
      }}
      onPointerUp={() => {
        if (drag !== null) {
          onCommit?.(drag)
          setDrag(null)
        }
        onMouseUp?.()
      }}
      onPointerCancel={() => setDrag(null)}
      onKeyDown={(e) => {
        onKeyDown?.(e)
        if (e.defaultPrevented || keys === "none" || !interactive || range <= 0) return
        const up = e.key === "ArrowRight" || e.key === "ArrowUp"
        const down = e.key === "ArrowLeft" || e.key === "ArrowDown"
        if (!up && !down) return
        if (keys === "change") {
          onChange?.(up ? Math.min(max, value + keyStep) : Math.max(min, value - keyStep))
          return
        }
        e.preventDefault()
        const v = Math.max(min, Math.min(max, value + (up ? keyStep : -keyStep)))
        onChange?.(v)
        onCommit?.(v)
      }}
      style={{
        position: "absolute",
        left: x,
        top: y,
        zIndex: z,
        width: W,
        height: H,
        opacity: dimDisabled && !enabled ? 0.6 : undefined,
        clipPath: clip ? `path('${clip}')` : undefined,
        cursor: interactive ? cursor : undefined,
        pointerEvents: interactive || disabledPointer !== "none" ? "auto" : "none",
        touchAction: "none",
        ...style,
      }}
    >
      {bg && (
        <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, overflow: tiled === "caps" ? "hidden" : undefined }}>
          <Strip img={bg} tiled={tiled} w={W} h={H} length={len} border={borderSize} vertical={vertical} style={{ left: 0, top: 0 }} />
        </div>
      )}
      {fg && (enabled || foregroundWhenDisabled) && (
        <div style={reveal}>
          <Strip img={fg} tiled={tiled} w={W} h={H} length={fgLength} border={borderSize} vertical={vertical} style={fgContent} />
        </div>
      )}
      {thumbImg && (
        <Picture
          img={thumbImg}
          style={{ position: "absolute", left: thumbLeft, top: thumbTop, pointerEvents: thumbTakesMouse ? undefined : "none" }}
        />
      )}
    </div>
  )
}

type SliderProps = Omit<WmpSliderProps, "min" | "max" | "thumb"> & {
  /** Track (WMP foregroundImage), tiled to fill. */
  track?: SkinImage
  thumb: StaticImage
  min: number
  max: number
}

/**
 * The original kit slider: a tiled track and a thumb; vertical sliders have min at the bottom.
 * It is WmpSlider with the old defaults: unrounded positions centred by the plain thumb's size,
 * no arrow keys, and 60 % opacity while disabled. Every WmpSlider prop also works here.
 */
export function Slider({ track, ...props }: SliderProps) {
  return (
    <WmpSlider
      background={track}
      tiled
      snap="none"
      thumbSize="base"
      keys="none"
      dragEmptyRange
      dimDisabled
      {...props}
    />
  )
}
