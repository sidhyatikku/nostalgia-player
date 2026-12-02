"use client"

import type { CSSProperties, ReactNode } from "react"
import { Picture } from "./picture"
import type { SkinImage } from "./types"

export type LayerProps = {
  x?: number
  y?: number
  z?: number
  w?: number
  h?: number
  /** WMP backgroundImage. */
  img?: SkinImage | null
  tiled?: boolean
  visible?: boolean
  /** 0..1 (WMP alphaBlend is 0..255). */
  opacity?: number
  /** Animate opacity changes over this many ms (WMP alphaBlendTo). */
  fadeMs?: number
  /** Animate position changes over this many ms (WMP moveTo, linear). */
  moveMs?: number
  /** WMP passThrough: the background ignores the mouse. */
  passThrough?: boolean
  /** Transparent background pixels let clicks through (window shape). */
  shaped?: boolean
  onEndFade?: () => void
  onEndMove?: () => void
  /** Animated background finished (non-looping GIF). */
  onImageEnd?: () => void
  title?: string
  children?: ReactNode
  style?: CSSProperties
}

/**
 * A WMP subview: an absolutely positioned box with an optional background image.
 * The box itself never takes the mouse; its background does (unless passThrough), and
 * interactive children opt in on their own. That mirrors WMP, where only painted pixels
 * and controls are hit-testable.
 */
export function Layer({
  x = 0,
  y = 0,
  z,
  w,
  h,
  img,
  tiled,
  visible = true,
  opacity,
  fadeMs,
  moveMs,
  passThrough,
  shaped,
  onEndFade,
  onEndMove,
  onImageEnd,
  title,
  children,
  style,
}: LayerProps) {
  const transitions = [
    fadeMs ? `opacity ${fadeMs}ms linear` : null,
    moveMs ? `left ${moveMs}ms linear, top ${moveMs}ms linear` : null,
  ]
    .filter(Boolean)
    .join(", ")
  return (
    <div
      title={title}
      onTransitionEnd={(e) => {
        if (e.target !== e.currentTarget) return
        if (e.propertyName === "opacity") onEndFade?.()
        if (e.propertyName === "top" || e.propertyName === "left") onEndMove?.()
      }}
      style={{
        position: "absolute",
        left: x,
        top: y,
        zIndex: z,
        width: w ?? img?.w,
        height: h ?? img?.h,
        display: visible ? undefined : "none",
        opacity,
        transition: transitions || undefined,
        pointerEvents: "none",
        ...style,
      }}
    >
      {img && (
        <Picture
          img={img}
          tiled={tiled}
          width={tiled ? w : undefined}
          height={tiled ? h : undefined}
          shaped={shaped}
          onEnd={onImageEnd}
          style={{ position: "absolute", left: 0, top: 0, pointerEvents: passThrough ? "none" : "auto" }}
        />
      )}
      {children}
    </div>
  )
}
