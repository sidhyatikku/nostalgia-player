"use client"

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react"
import { ptToPx } from "./geometry"

/** WMP leaves two spaces between marquee repeats. */
const MARQUEE_GAP = "\u00a0\u00a0\u00a0"
const measureStyle = { position: "absolute", visibility: "hidden", left: 0, top: 0 } as const

type SkinTextProps = {
  x?: number
  y?: number
  z?: number
  w?: number
  h?: number
  value: string
  font?: string
  /** Points, as in WMP (fontSize="8"). */
  sizePt?: number
  bold?: boolean
  color?: string
  hoverColor?: string
  align?: "left" | "center" | "right"
  /** Marquee when the text is wider than the box. */
  scrolling?: boolean
  /** WMP scrollingDelay (ms per step) and scrollingAmount (px per step). */
  scrollDelay?: number
  scrollAmount?: number
  passThrough?: boolean
  visible?: boolean
  tooltip?: string
  onClick?: () => void
  /** Draw a 1px offset copy underneath (the embossed look many skins fake with two TEXTs). */
  shadow?: string
  /** WMP fontStyle="italic". */
  italic?: boolean
  /** WMP onMouseOver / onMouseOut (the text then takes the mouse). */
  onHover?: () => void
  onLeave?: () => void
}

/** WMP scrolls text in steps (scrollingAmount px every scrollingDelay ms), not smoothly. */
function Stepper({ text, cycle, step, delay }: { text: string; cycle: number; step: number; delay: number }) {
  const [offset, setOffset] = useState(0)
  useEffect(() => {
    const id = window.setInterval(() => setOffset((o) => (o + step) % cycle), Math.max(30, delay))
    return () => window.clearInterval(id)
  }, [cycle, step, delay])
  return <span style={{ display: "inline-block", transform: `translateX(${-offset}px)` }}>{text + MARQUEE_GAP + text}</span>
}

/** WMP <text>: single-line text with optional stepping marquee. */
export function SkinText({
  x = 0,
  y = 0,
  z,
  w,
  h,
  value,
  font = "Tahoma",
  sizePt = 10,
  bold,
  color = "#000",
  hoverColor,
  align = "left",
  scrolling,
  scrollDelay = 85,
  scrollAmount = 6,
  passThrough,
  visible = true,
  tooltip,
  onClick,
  shadow,
  italic,
  onHover,
  onLeave,
}: SkinTextProps) {
  const measureText = useRef<HTMLSpanElement>(null)
  const measureCycle = useRef<HTMLSpanElement>(null)
  const [textW, setTextW] = useState(0)
  const [cycle, setCycle] = useState(0)
  const [hover, setHover] = useState(false)

  useLayoutEffect(() => {
    if (measureText.current) setTextW(measureText.current.offsetWidth)
    if (measureCycle.current) setCycle(measureCycle.current.offsetWidth)
  }, [value, font, sizePt, bold, italic])

  const marquee = !!scrolling && !!w && textW > w && cycle > 0

  if (!visible) return null
  const interactive = !passThrough && (!!onClick || !!tooltip || !!hoverColor || !!onHover || !!onLeave)
  const textStyle = {
    fontFamily: `"${font}", Tahoma, Verdana, sans-serif`,
    fontSize: ptToPx(sizePt),
    fontWeight: bold ? 700 : 400,
    fontStyle: italic ? ("italic" as const) : undefined,
    lineHeight: 1.15,
    whiteSpace: "pre" as const,
  }

  return (
    <div
      title={tooltip}
      onClick={onClick}
      onPointerDown={onClick ? (e) => e.stopPropagation() : undefined}
      onPointerEnter={() => {
        setHover(true)
        onHover?.()
      }}
      onPointerLeave={() => {
        setHover(false)
        onLeave?.()
      }}
      style={{
        position: "absolute",
        left: x,
        top: y,
        zIndex: z,
        width: w,
        height: h,
        overflow: "hidden",
        textAlign: marquee ? "left" : align,
        color: hover && hoverColor ? hoverColor : color,
        cursor: onClick ? "pointer" : undefined,
        pointerEvents: interactive ? "auto" : "none",
        textShadow: shadow ? `1px 1px 0 ${shadow}` : undefined,
        ...textStyle,
      }}
    >
      {marquee ? (
        <Stepper key={value} text={value} cycle={cycle} step={scrollAmount} delay={scrollDelay} />
      ) : (
        <span style={{ display: "inline-block" }}>{value}</span>
      )}
      <span ref={measureText} aria-hidden style={measureStyle}>
        {value}
      </span>
      <span ref={measureCycle} aria-hidden style={measureStyle}>
        {value + MARQUEE_GAP}
      </span>
    </div>
  )
}

/* ------------------------------------------------------------------------------------------ */
/* Word-wrapped text                                                                          */
/* ------------------------------------------------------------------------------------------ */

type WrapTextProps = {
  x?: number
  y?: number
  z?: number
  w: number
  h?: number
  value: string
  font?: string
  /** Fonts after `font` (default "Tahoma, Verdana, sans-serif"). */
  fallback?: string
  /** Points, as in WMP (default 8). */
  sizePt?: number
  bold?: boolean
  italic?: boolean
  underline?: boolean
  color?: string
  align?: "left" | "center" | "right"
  /** CSS line-height multiplier (default 1.15). */
  lineHeight?: number
  /** Line pitch in px; overrides `lineHeight`. */
  linePx?: number
  /** Keep "\n" line breaks and runs of spaces, and break words too long for a line. */
  preserveBreaks?: boolean
  style?: CSSProperties
}

/** WMP <text wordWrap="true">: wraps between words inside its box, clipped at the bottom. Never takes the mouse. */
export function WrapText({
  x = 0,
  y = 0,
  z,
  w,
  h,
  value,
  font = "Tahoma",
  fallback = "Tahoma, Verdana, sans-serif",
  sizePt = 8,
  bold,
  italic,
  underline,
  color = "#000",
  align = "left",
  lineHeight = 1.15,
  linePx,
  preserveBreaks,
  style,
}: WrapTextProps) {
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
        fontFamily: `"${font}", ${fallback}`,
        fontSize: ptToPx(sizePt),
        fontWeight: bold ? 700 : 400,
        fontStyle: italic ? "italic" : undefined,
        textDecoration: underline ? "underline" : undefined,
        lineHeight: linePx ? `${linePx}px` : lineHeight,
        whiteSpace: preserveBreaks ? "pre-wrap" : "normal",
        overflowWrap: preserveBreaks ? "break-word" : "normal",
        pointerEvents: "none",
        ...style,
      }}
    >
      {value}
    </div>
  )
}

/* ------------------------------------------------------------------------------------------ */
/* Cropped text                                                                               */
/* ------------------------------------------------------------------------------------------ */

type WmpTextProps = {
  x: number
  y: number
  z?: number
  /** Without a width WMP sizes the box to the text and ignores justification. */
  w?: number
  h?: number
  value: string
  font?: string
  sizePt?: number
  bold?: boolean
  italic?: boolean
  underline?: boolean
  color?: string
  align?: "left" | "center" | "right"
  /** toolTip; without one, a truncated text shows its full value ("" = no tooltip at all). */
  tooltip?: string
  cursor?: CSSProperties["cursor"]
  onClick?: () => void
  /** tabStop + onKeyDown (Space / Enter) for clickable texts. */
  focusable?: boolean
  visible?: boolean
}

/** WMP <text> with a width: one line, cropped with an ellipsis, whose full value becomes the tooltip. */
export function WmpText({
  x,
  y,
  z,
  w,
  h,
  value,
  font = "Tahoma",
  sizePt = 10,
  bold,
  italic,
  underline,
  color = "#000000",
  align = "left",
  tooltip,
  cursor,
  onClick,
  focusable,
  visible = true,
}: WmpTextProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [truncated, setTruncated] = useState(false)
  useLayoutEffect(() => {
    const el = ref.current
    if (el) setTruncated(el.scrollWidth > el.clientWidth + 1)
  }, [value, w, font, sizePt, bold, italic])
  if (!visible) return null
  const title = tooltip ?? (truncated ? value : undefined)
  const interactive = !!onClick || !!title
  return (
    <div
      ref={ref}
      title={title}
      role={onClick ? "button" : undefined}
      tabIndex={onClick && focusable ? 0 : undefined}
      className={onClick ? "wmp-focus" : undefined}
      onClick={onClick}
      onPointerDown={onClick ? (e) => e.stopPropagation() : undefined}
      onKeyDown={
        onClick && focusable
          ? (e) => {
              if (e.key === " " || e.key === "Enter") {
                e.preventDefault()
                onClick()
              }
            }
          : undefined
      }
      style={{
        position: "absolute",
        left: x,
        top: y,
        zIndex: z,
        width: w,
        height: h,
        overflow: "hidden",
        whiteSpace: "pre",
        textOverflow: w ? "ellipsis" : undefined,
        textAlign: w ? align : "left",
        color,
        fontFamily: `"${font}", Tahoma, Verdana, sans-serif`,
        fontSize: ptToPx(sizePt),
        fontWeight: bold ? 700 : 400,
        fontStyle: italic ? "italic" : undefined,
        textDecoration: underline ? "underline" : undefined,
        lineHeight: 1.15,
        cursor,
        pointerEvents: interactive ? "auto" : "none",
      }}
    >
      {value}
    </div>
  )
}

/* ------------------------------------------------------------------------------------------ */
/* Always-scrolling text                                                                      */
/* ------------------------------------------------------------------------------------------ */

/** WMP leaves a gap before the marquee repeats. */
const GAP = "  "

type MarqueeProps = {
  x: number
  y: number
  w: number
  value: string
  font?: string
  sizePt: number
  bold?: boolean
  italic?: boolean
  color?: string
  /** scrollingDelay (ms per step) and scrollingAmount (px per step). */
  delay: number
  amount: number
}

/**
 * WMP <text scrolling="true" justification="center">, which scrolls all the time: it starts
 * centred, then steps left forever. Text shorter than the box leaves through the left edge and
 * comes back in from the right. (SkinText only scrolls text wider than its box.)
 */
export function Marquee({ x, y, w, value, font = "Tahoma", sizePt, bold, italic, color = "#000", delay, amount }: MarqueeProps) {
  const measure = useRef<HTMLSpanElement>(null)
  const [textW, setTextW] = useState(0)
  const [offset, setOffset] = useState(0)

  useLayoutEffect(() => {
    if (measure.current) setTextW(measure.current.offsetWidth)
  }, [value, font, sizePt, bold, italic])

  // Wrap after the text and its gap have scrolled past, or after a full box width for text
  // shorter than the box.
  const cycle = Math.max(textW, w)
  useEffect(() => {
    if (!value || !textW) return
    const id = window.setInterval(() => setOffset((o) => (o + amount) % cycle), Math.max(30, delay))
    return () => window.clearInterval(id)
  }, [value, textW, cycle, amount, delay])

  const start = textW < w ? Math.round((w - textW) / 2) : 0
  const left = ((((start - offset) % cycle) + cycle) % cycle) - cycle
  const text = { position: "absolute", top: 0, whiteSpace: "pre" } as const

  return (
    <div
      aria-label={value}
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: Math.ceil(ptToPx(sizePt) * 1.25),
        overflow: "hidden",
        color,
        fontFamily: `"${font}", Tahoma, Verdana, sans-serif`,
        fontSize: ptToPx(sizePt),
        fontWeight: bold ? 700 : 400,
        fontStyle: italic ? "italic" : undefined,
        lineHeight: 1.15,
        pointerEvents: "none",
      }}
    >
      {textW > 0 && (
        <>
          <span style={{ ...text, left }}>{value}</span>
          <span style={{ ...text, left: left + cycle }}>{value}</span>
          <span style={{ ...text, left: left + 2 * cycle }}>{value}</span>
        </>
      )}
      <span ref={measure} aria-hidden style={{ ...text, visibility: "hidden" }}>
        {value + GAP}
      </span>
    </div>
  )
}
