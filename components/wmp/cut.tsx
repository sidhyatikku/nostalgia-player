"use client"

// Parts of a skin's bitmaps. WMP itself only ever draws whole images, but the windows this app
// adds to a skin (the album window) are built from its art: corners at their size, a strip
// stretched into an edge, a logo lifted from a bigger picture, a side mirrored from the other.
//
// - cutStyle(): the CSS for rectangle `s` of an image drawn into a w × h box (stretched), with
//   an optional mask (same image geometry, e.g. the skin's clipping image) and a mirror.
// - Cut: that rectangle as an absolutely placed box.
// - CutButton: a clickable rectangle, with the same rectangle of a hover image under the mouse.

import { useState, type CSSProperties } from "react"
import type { StaticImage } from "./types"

/** A rectangle of an image: [sx, sy, sw, sh] in the image's pixels. */
export type CutRect = readonly [sx: number, sy: number, sw: number, sh: number]

export type CutOptions = {
  /** An image with the same geometry whose alpha cuts the shape (a skin's clipping / mask image). */
  mask?: StaticImage
  /** Mirror left to right (one side of a symmetric frame drawn from the other). */
  flip?: boolean
}

/** CSS drawing rectangle `s` of `img` into a w × h box (default: its own size), stretched to fit. */
export function cutStyle(img: StaticImage, s: CutRect, w = s[2], h = s[3], { mask, flip }: CutOptions = {}): CSSProperties {
  const [sx, sy, sw, sh] = s
  const kx = w / sw
  const ky = h / sh
  const size = `${img.w * kx}px ${img.h * ky}px`
  const position = `${-sx * kx}px ${-sy * ky}px`
  return {
    width: w,
    height: h,
    backgroundImage: `url(${img.src})`,
    backgroundRepeat: "no-repeat",
    backgroundSize: size,
    backgroundPosition: position,
    // A 1-px strip stretched into an edge: sample it exactly rather than blurring.
    imageRendering: sw === 1 || sh === 1 ? "pixelated" : undefined,
    ...(mask && {
      maskImage: `url(${mask.src})`,
      maskRepeat: "no-repeat",
      maskSize: size,
      maskPosition: position,
      WebkitMaskImage: `url(${mask.src})`,
      WebkitMaskRepeat: "no-repeat",
      WebkitMaskSize: size,
      WebkitMaskPosition: position,
    }),
    transform: flip ? "scaleX(-1)" : undefined,
  }
}

/** Rectangle `s` of `img`, drawn at (x, y) and stretched to w × h. It takes the mouse (so a window drags by it). */
export function Cut({
  img,
  s,
  x,
  y,
  w,
  h,
  z,
  mask,
  flip,
  style,
}: { img: StaticImage; s: CutRect; x: number; y: number; w?: number; h?: number; z?: number; style?: CSSProperties } & CutOptions) {
  return <div style={{ position: "absolute", left: x, top: y, zIndex: z, ...cutStyle(img, s, w, h, { mask, flip }), pointerEvents: "auto", ...style }} />
}

/** A button drawn from rectangle `s` of `img`, and of `hover` (same rectangle) under the mouse; Enter / Space click it. */
export function CutButton({
  img,
  hover,
  s,
  x,
  y,
  z,
  tooltip,
  onClick,
  style,
}: {
  img: StaticImage
  hover?: StaticImage
  s: CutRect
  x: number
  y: number
  z?: number
  tooltip: string
  onClick: () => void
  style?: CSSProperties
}) {
  const [over, setOver] = useState(false)
  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={tooltip}
      title={tooltip}
      className="wmp-focus"
      onPointerEnter={() => setOver(true)}
      onPointerLeave={() => setOver(false)}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault()
          onClick()
        }
      }}
      style={{
        position: "absolute",
        left: x,
        top: y,
        zIndex: z,
        ...cutStyle(over && hover ? hover : img, s),
        cursor: "pointer",
        pointerEvents: "auto",
        ...style,
      }}
    />
  )
}
