"use client"

// LCD time readouts built the WMP way: each digit is a strip of 0-9 seen through a small window
// (a clipping subview or button) and moved by `left = -digit * width`, as the template scripts'
// drawSeekDigits() did.

import type { StaticImage } from "./types"

/**
 * drawSeekDigits(seconds), statement for statement: [tens of minutes, minutes, tens of seconds,
 * seconds]. Fractions are cut off; minutes past 99 make the first digit exceed 9, as in WMP.
 * (Ports that clamped negative times first pass Math.max(0, Math.floor(s)).)
 */
export function seekDigits(seconds: number): [number, number, number, number] {
  seconds = seconds - (seconds % 1)
  const d4 = seconds % 10
  seconds = seconds - (seconds % 10)
  const d3 = (seconds % 60) / 10
  seconds = seconds - (seconds % 60)
  seconds = seconds / 60
  const d2 = seconds % 10
  seconds = seconds - (seconds % 10)
  return [seconds / 10, d2, d3, d4]
}

/**
 * One digit window onto a strip: shows `img` shifted left by digit x step (no digit: the strip's
 * start). Clickable when `onClick` is given (the readouts toggle elapsed / remaining time).
 */
export function DigitCell({
  x,
  y = 0,
  z,
  w,
  h,
  img,
  digit,
  step = w,
  tooltip,
  onClick,
  role,
  label,
  hidden,
}: {
  x: number
  y?: number
  z?: number
  /** The window's size. */
  w: number
  h: number
  img: StaticImage
  digit?: number
  /** Distance between digits along the strip (default the window width). */
  step?: number
  tooltip?: string
  onClick?: () => void
  role?: string
  /** aria-label. */
  label?: string
  /** aria-hidden (a readout announced by one of its cells). */
  hidden?: boolean
}) {
  return (
    <div
      role={role}
      aria-label={label}
      aria-hidden={hidden || undefined}
      title={tooltip}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={onClick}
      style={{
        position: "absolute",
        left: x,
        top: y,
        zIndex: z,
        width: w,
        height: h,
        overflow: "hidden",
        backgroundImage: `url(${img.src})`,
        backgroundPosition: `${digit === undefined ? 0 : -digit * step}px 0`,
        backgroundRepeat: "no-repeat",
        pointerEvents: "auto",
      }}
    />
  )
}
