"use client"

import { useEffect, useLayoutEffect, useRef, useState } from "react"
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
}

/** WMP scrolls text in steps (scrollingAmount px every scrollingDelay ms), not smoothly. */
function Marquee({ text, cycle, step, delay }: { text: string; cycle: number; step: number; delay: number }) {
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
}: SkinTextProps) {
  const measureText = useRef<HTMLSpanElement>(null)
  const measureCycle = useRef<HTMLSpanElement>(null)
  const [textW, setTextW] = useState(0)
  const [cycle, setCycle] = useState(0)
  const [hover, setHover] = useState(false)

  useLayoutEffect(() => {
    if (measureText.current) setTextW(measureText.current.offsetWidth)
    if (measureCycle.current) setCycle(measureCycle.current.offsetWidth)
  }, [value, font, sizePt, bold])

  const marquee = !!scrolling && !!w && textW > w && cycle > 0

  if (!visible) return null
  const interactive = !passThrough && (!!onClick || !!tooltip || !!hoverColor)
  const textStyle = {
    fontFamily: `"${font}", Tahoma, Verdana, sans-serif`,
    fontSize: ptToPx(sizePt),
    fontWeight: bold ? 700 : 400,
    lineHeight: 1.15,
    whiteSpace: "pre" as const,
  }

  return (
    <div
      title={tooltip}
      onClick={onClick}
      onPointerDown={onClick ? (e) => e.stopPropagation() : undefined}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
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
        <Marquee key={value} text={value} cycle={cycle} step={scrollAmount} delay={scrollDelay} />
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
